// Offline walking routes over a compact OpenStreetMap foot network.
// Data is fetched at build time by scripts/fetch-walkgraph.mjs.
import walkgraphRaw from "./walkgraph.txt?raw";
import { project, type XY } from "./guide";

export type WalkRoute = {
  points: XY[];
  distance: number;
  minutes: number;
  steps: string[];
  direct: boolean;
  streetNames: string[];
};

type RawGraph = {
  v: number;
  bbox: { south: number; west: number; north: number; east: number };
  names: string[];
  nodes: [number, number][]; // [lat, lon]
  ways: number[][]; // [nameIndex, onewayFlag, nodeIndex, nodeIndex, ...]
};

type Graph = {
  bbox: { south: number; west: number; north: number; east: number };
  names: string[];
  n: number;
  xy: Float64Array; // [x0, y0, x1, y1, ...] in map units
  offset: Int32Array; // CSR offsets, length n + 1
  to: Int32Array;
  edgeName: Int32Array;
  weight: Float32Array; // metres
  inMain: Uint8Array; // nodes in the largest connected component
};

const METRES_PER_UNIT = 0.375;
const WALK_METRES_PER_MINUTE = 80;
const MAX_SNAP_METRES = 250;

let graphPromise: Promise<Graph | null> | null = null;
let graphCache: Graph | null = null;

async function unpack(raw: string): Promise<RawGraph> {
  const binary = Uint8Array.from(atob(raw.trim()), (c) => c.charCodeAt(0));
  const stream = new Blob([binary])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return (await new Response(stream).json()) as RawGraph;
}

function buildGraph(raw: RawGraph): Graph {
  const n = raw.nodes.length;
  const xy = new Float64Array(n * 2);
  for (let i = 0; i < n; i++) {
    const [lat, lon] = raw.nodes[i];
    const [x, y] = project(lon, lat);
    xy[i * 2] = x;
    xy[i * 2 + 1] = y;
  }
  const m = raw.ways.length;
  const nameOf = new Int32Array(m);
  for (let w = 0; w < m; w++) nameOf[w] = raw.ways[w][0];
  const degree = new Int32Array(n);
  // CSR needs degrees first.
  for (let w = 0; w < m; w++) {
    const way = raw.ways[w];
    for (let i = 2; i < way.length - 1; i++) {
      const a = way[i];
      const b = way[i + 1];
      if (a === b) continue;
      degree[a]++;
      degree[b]++;
    }
  }
  const offset = new Int32Array(n + 1);
  for (let i = 0; i < n; i++) offset[i + 1] = offset[i] + degree[i];
  const total = offset[n];
  const to = new Int32Array(total);
  const edgeName = new Int32Array(total);
  const weight = new Float32Array(total);
  const cursor = offset.slice(0, n);
  const dist = (a: number, b: number) =>
    Math.hypot(xy[a * 2] - xy[b * 2], xy[a * 2 + 1] - xy[b * 2 + 1]) *
    METRES_PER_UNIT;
  for (let w = 0; w < m; w++) {
    const way = raw.ways[w];
    for (let i = 2; i < way.length - 1; i++) {
      const a = way[i];
      const b = way[i + 1];
      if (a === b) continue;
      const d = dist(a, b);
      let p = cursor[a]++;
      to[p] = b;
      edgeName[p] = nameOf[w];
      weight[p] = d;
      p = cursor[b]++;
      to[p] = a;
      edgeName[p] = nameOf[w];
      weight[p] = d;
    }
  }
  // Isolated fragments (station interiors, service yards) are not useful for
  // point-to-point walking. Keep only the largest connected component.
  const comp = new Int32Array(n).fill(-1);
  const sizes: number[] = [];
  const stack: number[] = [];
  for (let s = 0; s < n; s++) {
    if (comp[s] !== -1) continue;
    const id = sizes.length;
    let size = 0;
    comp[s] = id;
    stack.push(s);
    while (stack.length) {
      const u = stack.pop()!;
      size++;
      for (let e = offset[u]; e < offset[u + 1]; e++) {
        const v = to[e];
        if (comp[v] === -1) {
          comp[v] = id;
          stack.push(v);
        }
      }
    }
    sizes.push(size);
  }
  let mainId = 0;
  for (let i = 1; i < sizes.length; i++) if (sizes[i] > sizes[mainId]) mainId = i;
  const inMain = new Uint8Array(n);
  for (let i = 0; i < n; i++) inMain[i] = comp[i] === mainId ? 1 : 0;
  return { bbox: raw.bbox, names: raw.names, n, xy, offset, to, edgeName, weight, inMain };
}

export async function ensureGraph(): Promise<boolean> {
  if (graphCache) return true;
  if (!graphPromise) {
    graphPromise = (async () => {
      try {
        const raw = await unpack(walkgraphRaw);
        const built = buildGraph(raw);
        graphCache = built;
        return built;
      } catch {
        return null;
      }
    })();
  }
  const g = await graphPromise;
  return !!g;
}

function bboxXY(g: Graph) {
  const [xMin, yMax] = project(g.bbox.west, g.bbox.south);
  const [xMax, yMin] = project(g.bbox.east, g.bbox.north);
  return { xMin, xMax, yMin, yMax };
}

function inside(p: XY, g: Graph) {
  const b = bboxXY(g);
  return p[0] >= b.xMin && p[0] <= b.xMax && p[1] >= b.yMin && p[1] <= b.yMax;
}

function snap(p: XY, g: Graph): { node: number; distance: number } | null {
  let best = -1;
  let bestD2 = Infinity;
  const { xy, inMain } = g;
  for (let i = 0; i < g.n; i++) {
    if (!inMain[i]) continue;
    const dx = xy[i * 2] - p[0];
    const dy = xy[i * 2 + 1] - p[1];
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = i;
    }
  }
  if (best < 0) return null;
  const metres = Math.sqrt(bestD2) * METRES_PER_UNIT;
  if (metres > MAX_SNAP_METRES) return null;
  return { node: best, distance: metres };
}

class MinHeap {
  private items: number[] = [];
  push(value: number, priority: number) {
    const items = this.items;
    items.push(value, priority);
    let i = items.length / 2 - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (items[parent * 2 + 1] <= items[i * 2 + 1]) break;
      const v = items[i * 2], p = items[i * 2 + 1];
      items[i * 2] = items[parent * 2];
      items[i * 2 + 1] = items[parent * 2 + 1];
      items[parent * 2] = v;
      items[parent * 2 + 1] = p;
      i = parent;
    }
  }
  pop(): [number, number] | null {
    const items = this.items;
    if (!items.length) return null;
    const value = items[0], priority = items[1];
    const lastV = items[items.length - 2], lastP = items[items.length - 1];
    items.length -= 2;
    if (items.length) {
      items[0] = lastV;
      items[1] = lastP;
      let i = 0;
      const n = items.length / 2;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let smallest = i;
        let sp = items[smallest * 2 + 1];
        if (l < n && items[l * 2 + 1] < sp) {
          smallest = l;
          sp = items[smallest * 2 + 1];
        }
        if (r < n && items[r * 2 + 1] < sp) smallest = r;
        if (smallest === i) break;
        const v = items[i * 2], p = items[i * 2 + 1];
        items[i * 2] = items[smallest * 2];
        items[i * 2 + 1] = items[smallest * 2 + 1];
        items[smallest * 2] = v;
        items[smallest * 2 + 1] = p;
        i = smallest;
      }
    }
    return [value, priority];
  }
  get size() {
    return this.items.length / 2;
  }
}

function astar(g: Graph, from: number, to: number): { nodes: number[]; names: number[] } | null {
  if (from === to) return { nodes: [from], names: [] };
  const { xy, offset, to: edges, edgeName, weight, n } = g;
  const gScore = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const prevName = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const goalX = xy[to * 2], goalY = xy[to * 2 + 1];
  const h = (i: number) =>
    Math.hypot(xy[i * 2] - goalX, xy[i * 2 + 1] - goalY) * METRES_PER_UNIT;
  const open = new MinHeap();
  gScore[from] = 0;
  open.push(from, h(from));
  while (open.size) {
    const top = open.pop();
    if (!top) break;
    const u = top[0];
    if (closed[u]) continue;
    closed[u] = 1;
    if (u === to) break;
    const base = gScore[u];
    for (let e = offset[u]; e < offset[u + 1]; e++) {
      const v = edges[e];
      if (closed[v]) continue;
      const tentative = base + weight[e];
      if (tentative < gScore[v]) {
        gScore[v] = tentative;
        prev[v] = u;
        prevName[v] = edgeName[e];
        open.push(v, tentative + h(v));
      }
    }
  }
  if (prev[to] === -1) return null;
  const nodes: number[] = [];
  const names: number[] = [];
  let cur = to;
  while (cur !== from) {
    nodes.push(cur);
    names.push(prevName[cur]);
    cur = prev[cur];
    if (cur === -1) return null;
  }
  nodes.push(from);
  nodes.reverse();
  names.reverse();
  return { nodes, names };
}

const lineM = (p: XY, q: XY) => Math.hypot(q[0] - p[0], q[1] - p[1]) * METRES_PER_UNIT;

function fallback(from: XY, to: XY, fromName?: string, toName?: string): WalkRoute {
  const metres = lineM(from, to);
  return {
    points: [from, to],
    distance: Math.round(metres),
    minutes: metres > 0 ? Math.max(1, Math.ceil(metres / WALK_METRES_PER_MINUTE)) : 0,
    steps: [`Straight-line guide from ${fromName || "your start"} to ${toName || "your destination"}`],
    direct: true,
    streetNames: [],
  };
}

function turnVerb(
  g: Graph,
  a: number,
  b: number,
  c: number,
): "Turn left" | "Turn right" | "Continue" {
  const ax = g.xy[b * 2] - g.xy[a * 2];
  const ay = g.xy[b * 2 + 1] - g.xy[a * 2 + 1];
  const bx = g.xy[c * 2] - g.xy[b * 2];
  const by = g.xy[c * 2 + 1] - g.xy[b * 2 + 1];
  const cross = ax * by - ay * bx;
  const dot = ax * bx + ay * by;
  const angle = Math.atan2(cross, dot); // y grows south, so positive is a right turn
  if (Math.abs(angle) < (25 * Math.PI) / 180) return "Continue";
  return angle > 0 ? "Turn right" : "Turn left";
}

function describe(
  g: Graph,
  pathNodes: number[],
  edgeNames: number[],
  fromName?: string,
  toName?: string,
): string[] {
  const label = (idx: number) => (idx >= 0 && g.names[idx] ? g.names[idx] : "the path");
  type Segment = { name: number; start: number; end: number; length: number };
  const segments: Segment[] = [];
  let i = 0;
  while (i < edgeNames.length) {
    let j = i;
    let length = 0;
    while (j < edgeNames.length && edgeNames[j] === edgeNames[i]) {
      length += lineM(
        [g.xy[pathNodes[j] * 2], g.xy[pathNodes[j] * 2 + 1]],
        [g.xy[pathNodes[j + 1] * 2], g.xy[pathNodes[j + 1] * 2 + 1]],
      );
      j++;
    }
    segments.push({ name: edgeNames[i], start: i, end: j, length });
    i = j;
  }
  // Collapse very short unnamed connector segments into the surrounding name
  // for the written directions (the drawn geometry keeps every point).
  const merged: Segment[] = [];
  for (let k = 0; k < segments.length; k++) {
    const s = segments[k];
    if (s.name < 0 && s.length < 60 && segments.length > 1) {
      if (merged.length) {
        merged[merged.length - 1].end = s.end;
        merged[merged.length - 1].length += s.length;
        continue;
      }
      const next = segments[k + 1];
      if (next) {
        next.start = s.start;
        next.length += s.length;
        continue;
      }
    }
    const prev = merged[merged.length - 1];
    if (prev && prev.name === s.name) {
      prev.end = s.end;
      prev.length += s.length;
    } else merged.push({ ...s });
  }
  const steps: string[] = [`Start at ${fromName || "your start"}`];
  let chosen: Segment[] = merged;
  if (merged.length > 6) {
    // Keep the first street and the five longest later segments, in route order.
    const first = merged[0];
    const rest = merged.slice(1);
    const keep = new Set<Segment>([first]);
    [...rest]
      .sort((a, b) => b.length - a.length)
      .slice(0, 5)
      .forEach((s) => keep.add(s));
    chosen = merged.filter((s) => keep.has(s));
  }
  let prevSegment: Segment | null = null;
  for (const s of chosen) {
    if (!prevSegment) {
      steps.push(`Walk along ${label(s.name)}`);
    } else {
      const adjacent = prevSegment.end === s.start;
      const verb = adjacent
        ? turnVerb(g, pathNodes[s.start - 1] ?? pathNodes[s.start], pathNodes[s.start], pathNodes[s.start + 1] ?? pathNodes[s.start])
        : "Continue";
      steps.push(`${verb} onto ${label(s.name)}`);
    }
    prevSegment = s;
  }
  steps.push(`Arrive at ${toName || "your destination"}`);
  if (steps.length > 8) {
    return [steps[0], ...steps.slice(1, -1).slice(0, 6), steps[steps.length - 1]];
  }
  return steps;
}

export async function walkRoute(
  from: XY,
  to: XY,
  fromName?: string,
  toName?: string,
): Promise<WalkRoute> {
  if (!graphCache) await ensureGraph();
  const g = graphCache;
  if (!g) return fallback(from, to, fromName, toName);
  if (!inside(from, g) || !inside(to, g)) return fallback(from, to, fromName, toName);
  const a = snap(from, g);
  const b = snap(to, g);
  if (!a || !b) return fallback(from, to, fromName, toName);
  if (a.node === b.node) {
    const metres = lineM(from, to);
    return {
      points: [from, to],
      distance: Math.round(metres),
      minutes: metres > 0 ? 1 : 0,
      steps: [`Start at ${fromName || "your start"}`, `Arrive at ${toName || "your destination"}`],
      direct: false,
      streetNames: [],
    };
  }
  const result = astar(g, a.node, b.node);
  if (!result) return fallback(from, to, fromName, toName);
  const nodePts: XY[] = result.nodes.map((i) => [g.xy[i * 2], g.xy[i * 2 + 1]]);
  let metres = 0;
  for (let k = 1; k < nodePts.length; k++) metres += lineM(nodePts[k - 1], nodePts[k]);
  // Add the short walk from each exact place to its snapped street node.
  metres += lineM(from, nodePts[0]) + lineM(nodePts[nodePts.length - 1], to);
  const points: XY[] = [from, ...nodePts, to];
  const streetNames: string[] = [];
  for (const n of result.names) {
    const name = n >= 0 ? g.names[n] : "";
    if (name && streetNames[streetNames.length - 1] !== name) streetNames.push(name);
  }
  return {
    points,
    distance: Math.round(metres),
    minutes: Math.max(1, Math.ceil(metres / WALK_METRES_PER_MINUTE)),
    steps: describe(g, result.nodes, result.names, fromName, toName),
    direct: false,
    streetNames,
  };
}
