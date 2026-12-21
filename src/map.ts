import city from "./city.txt?raw";
import detail from "./detail.txt?raw";
import roadsRaw from "./roads.json";
import {
  type XY,
  type View,
  type Place,
  places,
  eventPlaces,
  districts,
  areas,
  streets,
  point,
  project,
  routes,
  preset,
} from "./guide";
import { art } from "./art";
import { events } from "./events";
import {
  transitLines,
  transitStops,
  sbahnLines,
  sbahnStations,
  regionalLines,
  ferries,
  lifts,
  steamerWharves,
  elbeLine,
  roadAnchors,
  roadColors,
  type TransportKey,
} from "./transport";

type Tile = { x: number; y: number; w: number; l: Record<string, Path2D> };
type Ctx = CanvasRenderingContext2D;
type Box = [number, number, number, number];
export type RouteOverlay = {
  kind: "walk" | "itinerary";
  points: XY[];
  parts?: { points: XY[]; direct: boolean }[];
  direct: boolean;
  stopPoints?: { name: string; pos: XY }[];
  title?: string;
};
export type HighlightLayer = { id: string; name: string; names: string[] } | null;
export type Settings = {
  night: boolean;
  motion: boolean;
  layers: boolean[];
  modes: boolean[];
  filter: number;
  saved: Place[];
  selected: Place | null;
  location: XY | null;
  transport: Record<TransportKey, boolean>;
  foodLayer: boolean;
  eventsOn: boolean;
  eventMonth: number | null;
  route: RouteOverlay | null;
  highlight: HighlightLayer;
};
const day = {
  land: "#f2eada",
  urban: "#e9dfcb",
  wood: "#b5cba3",
  grass: "#ccdab4",
  water: "#9cc7d6",
  bank: "#78aab9",
  build: "#e0d2be",
  edge: "#cdbfa9",
  street: "#fffcf2",
  casing: "#d7cbb4",
  main: "#f3d491",
  rail: "#aa9984",
  ink: "#292821",
  halo: "#fff8e9",
  name: "#7a705e",
  river: "#346781",
};
const dark = {
  land: "#121f32",
  urban: "#192c42",
  wood: "#193735",
  grass: "#1b383f",
  water: "#164562",
  bank: "#257094",
  build: "#263a51",
  edge: "#344761",
  street: "#405271",
  casing: "#101a2d",
  main: "#866b52",
  rail: "#9e8771",
  ink: "#ffe2ad",
  halo: "#101d30",
  name: "#abc0d5",
  river: "#9ad8e9",
};
const data: Tile[] = [];
async function unpack(raw: string) {
  const binary = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
  const stream = new Blob([binary])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  const json: Record<string, Record<string, number[][]>> = await new Response(
    stream,
  ).json();
  const result: Tile[] = [];
  for (const [key, layers] of Object.entries(json)) {
    const [x, y, w] = key.split(",").map(Number),
      l: Tile["l"] = {};
    for (const [name, paths] of Object.entries(layers)) {
      const p = new Path2D();
      for (const a of paths) {
        p.moveTo(x + a[0], y + a[1]);
        for (let i = 2; i < a.length; i += 2) p.lineTo(x + a[i], y + a[i + 1]);
      }
      l[name] = p;
    }
    result.push({ x, y, w, l });
  }
  data.push(...result);
}
const ready = unpack(city),
  rich = ready
    .catch(() => undefined)
    .then(() => new Promise((r) => setTimeout(r, 40)))
    .then(() => unpack(detail))
    .catch(() => false);
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const limit = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
const distance = (a: number[], b: number[]) =>
  Math.hypot(b[0] - a[0], b[1] - a[1]);
const lines = routes.map((r) => {
  let total = 0;
  const lengths = r.path.map((p, i) =>
    i ? (total += distance(p, r.path[i - 1])) : 0,
  );
  function at(f: number): XY {
    const v = f * total,
      i = Math.max(
        1,
        lengths.findIndex((d) => d >= v),
      ),
      a = r.path[i - 1],
      b = r.path[i],
      t = (v - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  }
  return { ...r, at, total };
});
// OSM statistical neighbourhoods, grouped under their familiar local names.
const zones = districts.map((d) => {
  const shape = new Path2D();
  for (const polygon of areas[d.name][2]) {
    polygon.forEach(([x, y], i) =>
      i ? shape.lineTo(x, y) : shape.moveTo(x, y),
    );
    shape.closePath();
  }
  return shape;
});
const docks = [
  point(0.74035, 0.05397),
  point(0.74285, 0.05373),
  point(0.74434, 0.05369),
  point(0.8102, 0.0528),
  point(0.8677, 0.0093),
];
const bridges = [
  [
    [0.73872, 0.05413],
    [0.74084, 0.05724],
  ],
  [
    [0.73104, 0.060565],
    [0.73424, 0.06154],
  ],
  [
    [0.753, 0.0594],
    [0.7597, 0.0536],
  ],
  [
    [0.8093, 0.0527],
    [0.8122, 0.0541],
  ],
].map((l) => l.map(([a, b]) => point(a, b)));
const labelFont = '"Source Serif 4 Variable",Georgia,serif',
  sans = '"DM Sans Variable",Arial,sans-serif';

// ---------------------------------------------------------------------------
// Transport, road and event data prepared once in local map units.
// ---------------------------------------------------------------------------
const transportLines = transitLines.map((l) => ({
  ...l,
  path: l.points.map(([lon, lat]) => project(lon, lat)),
}));
const lineColorByRef: Record<string, string> = Object.fromEntries(
  transportLines.map((l) => [l.ref, l.color]),
);
const transitStopData = transitStops.map((s) => ({
  ...s,
  pos: project(s.lon, s.lat),
}));
const sbahnLineData = sbahnLines.map((l) => ({
  ...l,
  path: l.points.map(([lon, lat]) => project(lon, lat)),
}));
const sbahnStationData = sbahnStations.map((s) => ({
  ...s,
  pos: project(s.lon, s.lat),
}));
const regionalData = regionalLines.map((l) =>
  l.map(([lon, lat]) => project(lon, lat)),
);
const ferryData = ferries.map((f) => ({
  ...f,
  a: project(f.a.lon, f.a.lat),
  b: project(f.b.lon, f.b.lat),
}));
const liftData = lifts.map((l) => ({
  ...l,
  a: project(l.a.lon, l.a.lat),
  b: project(l.b.lon, l.b.lat),
}));
const wharfData = steamerWharves.map((w) => ({
  ...w,
  pos: project(w.lon, w.lat),
}));
const elbePath = elbeLine.map(([lon, lat]) => project(lon, lat));
const elbeCyclePath = bankPath(elbePath, 1, 235);
const elbeWalkPath = bankPath(elbePath, -1, 235);
const roadData = Object.entries(roadsRaw as Record<string, number[][][]>).map(
  ([ref, segs]) => {
    const projected = segs.map((seg) => seg.map(([lon, lat]) => project(lon, lat)));
    const anchorLonLat = roadAnchors[ref];
    const anchor = anchorLonLat
      ? project(anchorLonLat.lon, anchorLonLat.lat)
      : ([0, 0] as XY);
    let label: XY = [0, 0];
    let best = Infinity;
    for (const seg of projected) {
      for (let i = 1; i < seg.length; i++) {
        const mx = (seg[i - 1][0] + seg[i][0]) / 2;
        const my = (seg[i - 1][1] + seg[i][1]) / 2;
        const d = Math.hypot(mx - anchor[0], my - anchor[1]);
        if (d < best) {
          best = d;
          label = [mx, my];
        }
      }
    }
    return { ref, color: roadColors[ref] || "#c58d3c", segs: projected, label };
  },
);
const eventMetaById = new Map(events.map((e) => [e.id, e]));
const eventShortNames: Record<string, string> = {
  striezelmarkt: "Striezelmarkt",
  augustusmarkt: "Augustusmarkt",
  "mittelalter-weihnacht": "Mittelalter-Weihnacht",
  "advent-neumarkt": "Advent am Neumarkt",
  winterlichter: "Winterlichter",
  "romantischer-markt": "Markt am Schloss",
  "elbhangfest-weihnacht": "Elbhangfest-Markt",
  "zwinger-adventskonzerte": "Zwinger-Konzerte",
  "semperoper-weihnachten": "Semperoper",
  semperopernball: "SemperOpernball",
  "elbvenezianischer-carneval": "Carneval",
  "filmfest-dresden": "Filmfest",
  musikfestspiele: "Musikfestspiele",
  dixieland: "Dixieland",
  museumsnacht: "Museumsnacht",
  "bunter-sommer-neustadt": "Bunter Sommer",
  elbhangfest: "Elbhangfest",
  filmnaechte: "Filmnächte",
  schloessernacht: "Schlössernacht",
  "canaletto-stadtfest": "Stadtfest CANALETTO",
};
function path(ctx: Ctx, pts: number[][]) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}
function dot(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  color: string,
  stroke: string,
  width = 1.5,
) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}
function bikeGlyph(c: Ctx, x: number, y: number, color: string) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(x - 6, y + 1, 3.6, 0, Math.PI * 2);
  c.moveTo(x + 9.6, y + 1);
  c.arc(x + 6, y + 1, 3.6, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(x - 6, y + 1);
  c.lineTo(x - 2, y - 4);
  c.lineTo(x + 4, y - 4);
  c.lineTo(x + 6, y + 1);
  c.moveTo(x - 6, y + 1);
  c.lineTo(x + 1, y + 1);
  c.lineTo(x - 2, y - 4);
  c.moveTo(x + 4, y - 4);
  c.lineTo(x + 3, y - 7);
  c.lineTo(x + 6, y - 7);
  c.stroke();
  c.restore();
}
function walkGlyph(c: Ctx, x: number, y: number, color: string) {
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 1.8;
  c.beginPath();
  c.arc(x, y - 7, 2, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(x, y - 4);
  c.lineTo(x - 1, y + 1);
  c.lineTo(x - 4.5, y + 6);
  c.moveTo(x - 1, y + 1);
  c.lineTo(x + 3.5, y + 6);
  c.moveTo(x - 4.5, y - 1);
  c.lineTo(x + 3, y - 2);
  c.stroke();
  c.restore();
}
function bankPath(pts: XY[], side: 1 | -1, offset: number): XY[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len,
      ny = dx / len;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    return [p[0] + nx * offset * side, p[1] + ny * offset * side];
  });
}
export class Atlas {
  c: Ctx;
  overlay: Ctx;
  w = 0;
  h = 0;
  cx = 0;
  cy = 0;
  ratio = 1;
  wide = false;
  view = preset(0);
  hover: Place | null = null;
  hits: { b: Box; p: Place }[] = [];
  boxes: Box[] = [];
  opts: Settings;
  private tiles = new Map<string, HTMLCanvasElement>();
  private frame = 0;
  private flyFrame = 0;
  private motionFrame = 0;
  private fadeFrame = 0;
  private time = 0;
  private disposed = false;
  private opacity = [1, 1, 1];
  private riverAlpha = 1;
  constructor(
    canvas: HTMLCanvasElement,
    moving: HTMLCanvasElement,
    settings: Settings,
    notify: (s: string) => void,
  ) {
    this.c = canvas.getContext("2d")!;
    this.overlay = moving.getContext("2d")!;
    this.opts = settings;
    this.resize();
    ready
      .then(() => this.refresh())
      .catch(() => notify("Simplified guide · base data unavailable"));
    rich.then((ok) => {
      if (ok === false) notify("Simplified offline map");
      this.refresh();
    });
    document.fonts.ready.then(() => this.refresh());
    for (const p of places)
      art(p.icon)
        .decode()
        .then(() => this.refresh())
        .catch(() => {});
    this.moveTrams();
  }
  resize = () => {
    const w = (this.w = innerWidth),
      h = (this.h = innerHeight);
    this.ratio = Math.min(devicePixelRatio || 1, 2);
    for (const ctx of [this.c, this.overlay]) {
      ctx.canvas.width = w * this.ratio;
      ctx.canvas.height = h * this.ratio;
      ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    }
    const inset = this.panelInset();
    this.cx = w < 760 ? w / 2 : (w + inset) / 2;
    this.cy = w < 760 ? h * 0.51 : h * 0.49;
    this.refresh();
  };
  panelInset = () => {
    if (this.w < 760) return 0;
    return this.wide
      ? Math.min(505, this.w * 0.44 + 24)
      : Math.min(365, this.w * 0.34);
  };
  setWide = (wide: boolean) => {
    if (this.wide === wide) return;
    this.wide = wide;
    this.resize();
  };
  fitPoints = (points: XY[], maxZ = 0.36, animate = true) => {
    if (!points.length) return;
    let x1 = Infinity,
      y1 = Infinity,
      x2 = -Infinity,
      y2 = -Infinity;
    for (const [x, y] of points) {
      x1 = Math.min(x1, x);
      y1 = Math.min(y1, y);
      x2 = Math.max(x2, x);
      y2 = Math.max(y2, y);
    }
    const narrow = this.w < 760;
    const padL = narrow ? 26 : this.panelInset() + 34;
    const padR = narrow ? 26 : 70;
    const padT = narrow ? 130 : 120;
    const padB = narrow ? 150 : 120;
    const availW = Math.max(180, this.w - padL - padR);
    const availH = Math.max(180, this.h - padT - padB);
    const dx = Math.max(160, x2 - x1);
    const dy = Math.max(160, y2 - y1);
    const z = limit(Math.min(maxZ, availW / (dx * 1.16), availH / (dy * 1.16)), 0.011, 1.4);
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const areaCx = padL + availW / 2;
    const areaCy = padT + availH / 2;
    const target = {
      x: midX - (areaCx - this.cx) / z,
      y: midY - (areaCy - this.cy) / z,
      z,
    };
    if (animate) this.fly(target);
    else {
      this.stop();
      this.view = this.constrain(target);
      this.refresh();
    }
  };
  get z() {
    return (
      this.view.z *
      Math.min(
        1.3,
        Math.max(
          0.57,
          Math.min(
            (this.w < 760 ? this.w * 1.35 : 2 * (this.w - this.cx)) / 980,
            this.h / 760,
          ),
        ),
      )
    );
  }
  screen = ([x, y]: number[]): XY => [
    this.cx + (x - this.view.x) * this.z,
    this.cy + (y - this.view.y) * this.z,
  ];
  world = ([x, y]: XY): XY => [
    this.view.x + (x - this.cx) / this.z,
    this.view.y + (y - this.cy) / this.z,
  ];
  constrain(v: View) {
    return {
      x: limit(v.x, -20000, 27500),
      y: limit(v.y, -34500, 21000),
      z: limit(v.z, 0.011, 1.4),
    };
  }
  stop() {
    cancelAnimationFrame(this.flyFrame);
  }
  fly(target: View, ms = 650) {
    this.stop();
    const v = this.constrain(target),
      a = this.view,
      start = performance.now();
    const tick = (now: number) => {
      const t = this.opts.motion ? limit((now - start) / ms, 0, 1) : 1,
        f = t * t * (3 - 2 * t);
      this.view = {
        x: mix(a.x, v.x, f),
        y: mix(a.y, v.y, f),
        z: mix(a.z, v.z, f),
      };
      this.refresh();
      if (t < 1) this.flyFrame = requestAnimationFrame(tick);
    };
    tick(start);
  }
  pan(dx: number, dy: number) {
    this.stop();
    this.view = this.constrain({
      ...this.view,
      x: this.view.x - dx / this.z,
      y: this.view.y - dy / this.z,
    });
    this.refresh();
  }
  zoom(f: number, x = this.cx, y = this.cy, smooth = false) {
    const a = this.view,
      b = this.world([x, y]),
      z = limit(a.z * f, 0.011, 1.4),
      v = { x: mix(b[0], a.x, a.z / z), y: mix(b[1], a.y, a.z / z), z };
    if (smooth) this.fly(v, 300);
    else {
      this.stop();
      this.view = this.constrain(v);
      this.refresh();
    }
  }
  update(o: Settings) {
    const prev = this.opts;
    this.opts = o;
    if (o.night !== prev.night && o.motion) {
      const copy = document.createElement("canvas");
      const old = this.c.canvas;
      copy.width = old.width;
      copy.height = old.height;
      copy.style.pointerEvents = "none";
      copy.getContext("2d")!.drawImage(old, 0, 0);
      old.after(copy);
      requestAnimationFrame(() => {
        const transition = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 450,
          easing: "ease-out",
          fill: "forwards",
        });
        transition.onfinish = () => copy.remove();
      });
    }
    if (o.night !== prev.night)
      for (const p of places)
        art(p.icon, o.night)
          .decode()
          .then(() => this.refresh())
          .catch(() => {});
    if (
      prev.layers !== o.layers ||
      o.modes !== prev.modes ||
      prev.motion !== o.motion
    ) {
      cancelAnimationFrame(this.fadeFrame);
      const start = performance.now(),
        from = this.opacity;
      const tick = (now: number) => {
        const f = o.motion ? limit((now - start) / 300, 0, 1) : 1;
        this.opacity = o.modes.map((v, i) =>
          mix(from[i], +(o.layers[1] && v), f),
        );
        this.riverAlpha = +o.layers[3];
        this.refresh();
        if (f < 1) this.fadeFrame = requestAnimationFrame(tick);
      };
      tick(start);
    }
    this.refresh();
  }
  refresh = () => {
    if (!this.frame && !this.disposed)
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.draw();
      });
  };
  destroy() {
    this.disposed = true;
    this.stop();
    for (const id of [this.frame, this.motionFrame, this.fadeFrame])
      cancelAnimationFrame(id);
  }
  pick(x: number, y: number, area = false) {
    const hit = this.hits.find(
      ({ b }) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3],
    );
    if (hit) return hit.p;
    if (area && this.opts.layers[2] && this.view.z < 0.32) {
      const [u, v] = this.world([x, y]);
      this.c.save();
      this.c.resetTransform();
      const district = districts.find((_, i) =>
        this.c.isPointInPath(zones[i], u, v),
      );
      this.c.restore();
      return district || null;
    }
    return null;
  }
  highlight(p: Place | null) {
    if (p !== this.hover) {
      this.hover = p;
      this.refresh();
    }
  }
  private base() {
    const { c, w, h, cx, cy, z, view, opts } = this,
      p = opts.night ? dark : day;
    c.fillStyle = p.land;
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(cx, cy);
    c.scale(z, z);
    c.translate(-view.x, -view.y);
    const use =
      !!data.find((t) => t.w === 4096) &&
      (view.z > 0.047 || !data.some((t) => t.w === 16384));
    const [x1, y1] = this.world([0, 0]),
      [x2, y2] = this.world([w, h]);
    for (const { x, y, w: size, l } of data) {
      if (
        x > x2 ||
        x + size < x1 ||
        y > y2 ||
        y + size < y1 ||
        (size === 4096
          ? !use
          : use && x1 >= -8192 && y1 >= -8192 && x2 <= 8192 && y2 <= 8192)
      )
        continue;
      const level = size === 4096 ? (z > 0.44 ? 1.85 : 1) : 1;
      const pixels = Math.round(
        (size === 4096 ? 920 : 640) * level * Math.min(this.ratio, 1.65),
      );
      const key = [x, y, size, pixels, opts.night, this.riverAlpha].join("/");
      let canvas = this.tiles.get(key);
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.width = canvas.height = pixels;
        const c = canvas.getContext("2d")!,
          z = pixels / size / Math.min(this.ratio, 1.65);
        c.fillStyle = p.land;
        c.fillRect(0, 0, pixels, pixels);
        c.scale(pixels / size, pixels / size);
        c.translate(-x, -y);
        function fill(k: string, col: string) {
          if (l[k]) {
            c.fillStyle = col;
            c.fill(l[k]);
          }
        }
        function stroke(k: string, col: string, width: number) {
          if (l[k]) {
            c.strokeStyle = col;
            c.lineWidth = width / z;
            c.stroke(l[k]);
          }
        }
        c.lineJoin = "round";
        c.lineCap = "round";
        fill("urban", p.urban);
        fill("grass", p.grass);
        fill("wood", p.wood);
        fill("water", p.water);
        stroke("water", p.bank, 0.8);
        stroke("stream", p.bank, 1.3);
        fill("river", p.water);
        if (l.river && this.riverAlpha) {
          c.save();
          c.clip(l.river);
          c.globalAlpha = this.riverAlpha;
          stroke("river", p.bank + "77", 9);
          stroke("river", p.bank, 2.5);
          c.restore();
        }
        fill("build", p.build);
        stroke("build", p.edge, 0.72);
        const k = Math.max(0.39, Math.pow(z / 0.2, 0.65));
        if (size === 4096) stroke("path", p.street, 1.45 * k);
        const roads: [string, number][] = [
          ["lane", 2.6],
          ["road", 5.7],
          ["big", 8],
          ["main", 9.2],
        ];
        for (const [n, b] of roads) stroke(n, p.casing, b * k + 1.55);
        for (const [n, b] of roads)
          stroke(n, n === "main" ? p.main : p.street, b * k);
        stroke("rail", p.rail, 2.6 * k);
        c.setLineDash([6 / z, 5 / z]);
        stroke("rail", p.land, 1.2 * k);
        c.setLineDash([]);
        stroke("pier", p.edge, 3 * k);
        if (this.tiles.size > 20)
          this.tiles.delete(this.tiles.keys().next().value!);
        this.tiles.set(key, canvas);
      }
      c.drawImage(
        canvas,
        x - 0.45 / z,
        y - 0.45 / z,
        size + 0.9 / z,
        size + 0.9 / z,
      );
    }
    c.restore();
    c.lineCap = "round";
    c.lineJoin = "round";
    if (opts.layers[2]) {
      c.save();
      c.translate(cx, cy);
      c.scale(z, z);
      c.translate(-view.x, -view.y);
      districts.forEach((d, i) => {
        const active = this.hover === d || opts.selected === d;
        c.fillStyle = ["#d98d54", "#66aca4", "#bd8aa4", "#e7b540"][i % 4];
        c.globalAlpha = active ? 0.145 : 0.042;
        c.fill(zones[i]);
        if (active) {
          c.globalAlpha = 0.62;
          c.setLineDash([4 / z, 5 / z]);
          c.strokeStyle = "#b27348";
          c.lineWidth = 1.5 / z;
          c.stroke(zones[i]);
        }
      });
      c.restore();
    }
    for (const bridge of bridges) {
      path(c, bridge.map(this.screen));
      c.lineWidth = limit(z * 58, 2, 48);
      c.strokeStyle = p.rail;
      c.stroke();
      c.lineWidth *= 0.79;
      c.strokeStyle = p.street;
      c.stroke();
    }
  }
  private moveTrams = () => {
    this.motionFrame = requestAnimationFrame(this.moveTrams);
    if (!this.opts.motion || !this.opacity[0] || this.view.z < 0.05) return;
    const now = performance.now();
    if (now / 1000 - this.time >= 0.032) {
      this.time = now / 1000;
      this.trams();
    }
  };
  private trams() {
    const c = this.overlay;
    c.clearRect(0, 0, this.w, this.h);
    if (!this.opts.motion || !this.opacity[0] || this.view.z < 0.05) return;
    c.globalAlpha = this.opacity[0];
    lines.slice(0, 3).forEach((l, i) => {
      for (let k = 0; k < 3; k++) {
        const f = (0.456 + i * 0.1 + k / 3 + this.time * 0.0021) % 1,
          [x, y] = this.screen(l.at(f));
        if (
          x < 0 ||
          x > this.w ||
          y < 0 ||
          y > this.h ||
          this.hits.some(
            ({ b }) =>
              x > b[0] - 6 && x < b[2] + 6 && y > b[1] - 5 && y < b[3] + 5,
          )
        )
          continue;
        const [u, v] = this.screen(l.at(f + 0.0002));
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(v - y, u - x));
        c.fillStyle = l.color;
        c.strokeStyle = "#fff9e8";
        c.lineWidth = 1.6;
        c.beginPath();
        c.roundRect(-9, -4.6, 18, 9.2, 3);
        c.fill();
        c.stroke();
        c.fillStyle = "white";
        for (const a of [-6, -1.5, 3]) c.fillRect(a, -2, 3, 4);
        c.restore();
      }
    });
    c.globalAlpha = 1;
  }
  private transit() {
    const c = this.c;
    for (const l of lines) {
      if (!this.opacity[l.mode]) continue;
      c.save();
      c.globalAlpha = this.opacity[l.mode] * 0.92;
      path(c, l.path.map(this.screen));
      const k = limit(this.view.z * 19, 2, 5);
      c.lineWidth = k + 2;
      c.strokeStyle = this.opts.night ? "#111e35" : "#fff8e8";
      c.stroke();
      const color = this.opts.night
        ? (
            {
              "8": "#ff866f",
              "6": "#dc97ec",
              "4": "#50d7cb",
              "62": "#69bcff",
              S1: "#82ce8e",
            } as Record<string, string>
          )[l.num]
        : l.color;
      if (this.opts.night) {
        c.strokeStyle = color + "30";
        c.lineWidth = k + 7;
        c.stroke();
        c.lineWidth = k + 3;
        c.stroke();
      }
      c.lineWidth = k;
      c.strokeStyle = color;
      if (l.mode === 2) c.setLineDash([6, 4]);
      c.stroke();
      c.setLineDash([]);
      if (this.view.z > 0.065)
        for (let t = 0.03; t < 1; t += 850 / l.total) {
          const [x, y] = this.screen(l.at(t));
          if (x > -6 && x < this.w + 6 && y > -6 && y < this.h + 6)
            dot(c, x, y, 3.2, "#fffaf0", color, 1.8);
        }
      c.restore();
    }
  }
  private free(b: Box) {
    return !this.boxes.some(
      (a) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1],
    );
  }
  private label(
    text: string,
    x: number,
    y: number,
    font: string,
    color: string,
    h: number,
    angle = 0,
    force = false,
    place?: Place,
    halo = 3.5,
  ) {
    const c = this.c;
    c.font = font;
    const w = c.measureText(text).width + 5,
      a = Math.abs(Math.cos(angle)),
      s = Math.abs(Math.sin(angle)),
      dx = (w * a + h * s) / 2,
      dy = (h * a + w * s) / 2,
      b: Box = [x - dx, y - dy, x + dx, y + dy];
    if (
      !force &&
      (!this.free(b) ||
        (place && this.w < 760 && (b[0] < 1 || b[2] > this.w - 1)))
    )
      return false;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.strokeStyle = this.opts.night ? dark.halo : day.halo;
    c.lineWidth = halo;
    c.strokeText(text, 0, 0);
    c.fillStyle = color;
    c.fillText(text, 0, 0);
    c.restore();
    this.boxes.push(b);
    if (place) this.hits.push({ b, p: place });
    return true;
  }
  private tag(
    c: Ctx,
    text: string,
    x: number,
    y: number,
    font: string,
    color: string,
    night: boolean,
    align: CanvasTextAlign = "center",
  ) {
    c.save();
    c.font = font;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.strokeStyle = night ? dark.halo : day.halo;
    c.lineWidth = 3.6;
    c.strokeText(text, x, y);
    c.fillStyle = color;
    c.fillText(text, x, y);
    c.restore();
  }
  private pill(
    c: Ctx,
    text: string,
    x: number,
    y: number,
    bg: string,
    night: boolean,
    font: string,
  ) {
    c.save();
    c.font = font;
    const tw = c.measureText(text).width + 10;
    c.fillStyle = bg;
    c.strokeStyle = night ? dark.halo : day.halo;
    c.lineWidth = 1.8;
    c.beginPath();
    c.roundRect(x - tw / 2, y - 8, tw, 16, 5);
    c.fill();
    c.stroke();
    c.fillStyle = "#fffaf0";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, x, y + 0.5);
    c.restore();
  }
  private drawTransport(
    c: Ctx,
    p: typeof day,
    night: boolean,
    opts: Settings,
    view: View,
  ) {
    const t = opts.transport;
    if (!t || !Object.values(t).some(Boolean)) return;
    const z = this.z,
      w = this.w,
      h = this.h;
    const [vx1, vy1] = this.world([0, 0]),
      [vx2, vy2] = this.world([w, h]);
    const withWorld = (fn: () => void) => {
      c.save();
      c.translate(this.cx, this.cy);
      c.scale(z, z);
      c.translate(-view.x, -view.y);
      c.lineJoin = "round";
      c.lineCap = "round";
      fn();
      c.restore();
    };
    const strokePts = (
      pts: XY[],
      color: string,
      px: number,
      dash: number[] | null = null,
      alpha = 1,
    ) => {
      if (pts.length < 2) return;
      c.save();
      c.globalAlpha = alpha;
      c.strokeStyle = color;
      c.lineWidth = px / z;
      c.setLineDash(dash ? dash.map((v) => v / z) : []);
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      c.restore();
    };
    const casing = night ? "#0f1c30" : p.halo;
    const smallFont = `600 ${limit(10.2 * (z / 0.18) ** 0.2, 9.2, 11.6)}px ${sans}`;

    // Roads for drivers.
    if (t.roads) {
      const refs = [...roadData].sort((a, b) =>
        a.ref.startsWith("A") ? -1 : b.ref.startsWith("A") ? 1 : 0,
      );
      withWorld(() => {
        for (const r of refs) {
          const isAuto = r.ref.startsWith("A");
          const width = isAuto ? 4.6 : 3.2;
          c.beginPath();
          let any = false;
          for (const seg of r.segs) {
            let sx = Infinity,
              sy = Infinity,
              ex = -Infinity,
              ey = -Infinity;
            for (const [x, y] of seg) {
              if (x < sx) sx = x;
              if (x > ex) ex = x;
              if (y < sy) sy = y;
              if (y > ey) ey = y;
            }
            if (sx > vx2 || ex < vx1 || sy > vy2 || ey < vy1) continue;
            seg.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
            any = true;
          }
          if (!any) continue;
          c.setLineDash([]);
          c.strokeStyle = casing;
          c.lineWidth = (width + 2.6) / z;
          c.stroke();
          c.strokeStyle = night
            ? isAuto
              ? "#e3a274"
              : "#d9ab6d"
            : r.color;
          c.lineWidth = width / z;
          c.stroke();
        }
      });
      for (const r of roadData) {
        const [x, y] = this.screen(r.label);
        if (x < 30 || x > w - 30 || y < 30 || y > h - 30) continue;
        this.pill(c, r.ref, x, y, night ? "#a86d4d" : r.color, night, `700 10px ${sans}`);
      }
      const b172 = roadData.find((r) => r.ref === "B172");
      if (b172) {
        const [bx, by] = this.screen(b172.label);
        const inside = bx > 30 && bx < w - 30 && by > 30 && by < h - 30;
        if (!inside && z < 0.05) {
          this.pill(
            c,
            "B172 (Pirna) ›",
            w - (w < 760 ? 98 : 112),
            limit(by, 100, Math.max(100, h - 280)),
            night ? "#a86d4d" : b172.color,
            night,
            `700 10px ${sans}`,
          );
        }
      }
    }

    // Elbe cycle path and riverside walk.
    if (t.cycle) {
      withWorld(() => {
        strokePts(elbeCyclePath, night ? "#7bc09a" : "#5b8a62", 10, null, night ? 0.18 : 0.13);
        strokePts(elbeCyclePath, night ? "#91d6ab" : "#5b8a62", 2.4, [9, 7], 0.9);
        strokePts(elbeWalkPath, night ? "#e8c98f" : "#a67a3f", 7, null, night ? 0.15 : 0.1);
        strokePts(elbeWalkPath, night ? "#f0d7a4" : "#a67a3f", 2, [2, 4], 0.9);
      });
      if (z > 0.032) {
        const labels: [number, "bike" | "walk", string, XY[]][] = [
          [5, "bike", "Elbe cycle path", elbeCyclePath],
          [8, "walk", "Riverside walk", elbeWalkPath],
          [12, "bike", "Elbe cycle path", elbeCyclePath],
        ];
        for (const [idx, kind, text, pts] of labels) {
          const [x, y] = this.screen(pts[idx]);
          if (x < 70 || x > w - 70 || y < 70 || y > h - 60) continue;
          const col = night ? "#a5dcb8" : kind === "bike" ? "#4d7652" : "#8c6734";
          if (kind === "bike") bikeGlyph(c, x - 36, y, col);
          else walkGlyph(c, x - 36, y, col);
          this.tag(c, text, x + 5, y, smallFont, col, night);
        }
      }
    }

    // Paddle steamer route and wharves.
    if (t.steamers) {
      withWorld(() => strokePts(elbePath, night ? "#7fc7e6" : "#326b8c", 2.2, [2, 7], 0.55));
      for (const wh of wharfData) {
        const [x, y] = this.screen(wh.pos);
        if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
        dot(c, x, y, 4.6, night ? "#9ad8e9" : p.river, p.halo, 1.8);
        if (z > 0.036) {
          this.tag(c, wh.name, x, y + 13, `600 10px ${sans}`, night ? "#a9deee" : "#2f6680", night);
        }
      }
      if (z > 0.045) {
        const [x, y] = this.screen(elbePath[9]);
        if (x > 80 && x < w - 80 && y > 70 && y < h - 50) {
          const boat = art("boat", night);
          if (boat.complete && boat.naturalWidth)
            c.drawImage(boat, x - 64, y - 15, 24, 24);
          this.tag(c, "Paddle steamers", x, y - 2, smallFont, night ? "#9ad8e9" : "#2f6680", night);
        }
      }
    }

    // Trams and buses with numbers at the main stops.
    if (t.trams) {
      for (const line of transportLines) {
        withWorld(() => {
          if (night) strokePts(line.path, line.color, 8, null, 0.16);
          strokePts(line.path, casing, 5, null, 0.92);
          strokePts(line.path, line.color, 2.4, line.mode === "bus" ? [5, 4] : null, 0.95);
        });
      }
      for (const s of transitStopData) {
        const [x, y] = this.screen(s.pos);
        if (x < 0 || x > w || y < 0 || y > h) continue;
        dot(c, x, y, z > 0.09 ? 4.2 : 3.2, night ? "#152338" : "#fffaf0", night ? "#ffd58c" : "#3b3a32", 1.6);
        if (z < 0.085) continue;
        const refs = s.lines.slice(0, 4);
        const font = `700 9.5px ${sans}`;
        c.font = font;
        const widths = refs.map((r) => Math.max(16, c.measureText(r).width + 8));
        const total = widths.reduce((a, b) => a + b, 0) + (refs.length - 1) * 2;
        let cx0 = x - total / 2;
        refs.forEach((r, i) => {
          const bg =
            lineColorByRef[r] || (r === "S1" ? "#3d8c5a" : "#5b6e9e");
          c.save();
          c.fillStyle = bg;
          c.strokeStyle = night ? "#0f1c30" : "#fffaf0";
          c.lineWidth = 1.3;
          c.beginPath();
          c.roundRect(cx0, y - 25, widths[i], 14, 4);
          c.fill();
          c.stroke();
          c.fillStyle = "#fffaf0";
          c.font = font;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(r, cx0 + widths[i] / 2, y - 17.6);
          c.restore();
          cx0 += widths[i] + 2;
        });
        if (z > 0.25) {
          this.tag(c, s.name, x, y + 14, `600 10px ${sans}`, night ? "#c9d6e3" : "#5e574a", night);
        }
      }
    }

    // S-Bahn lines and stations.
    if (t.sbahn) {
      for (const l of sbahnLineData) {
        withWorld(() => {
          if (night) strokePts(l.path, l.color, 10, null, 0.15);
          strokePts(l.path, casing, 5.6, null, 0.94);
          strokePts(l.path, l.color, 3.2, null, 1);
        });
        const badgePt = l.path[Math.floor(l.path.length * 0.36)];
        if (badgePt) {
          const [bx, by] = this.screen(badgePt);
          if (bx > 20 && bx < w - 20 && by > 30 && by < h - 30 && z > 0.03) {
            this.pill(c, l.ref, bx + 16, by - 12, l.color, night, `700 10px ${sans}`);
          }
        }
      }
      for (const s of sbahnStationData) {
        const [x, y] = this.screen(s.pos);
        if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
        dot(c, x, y, z > 0.05 ? 4.8 : 3.3, night ? "#f7efd9" : "#fffdf6", night ? "#0f1c30" : "#2b2b25", 2.2);
        if (z > 0.048) {
          const short = s.name.replace("Dresden ", "");
          this.tag(c, short, x + 8, y - 12, smallFont, night ? "#cfe3d2" : "#3c6549", night, "left");
        }
      }
    }

    // Regional trains: one quiet dashed layer.
    if (t.regional) {
      for (const line of regionalData) {
        withWorld(() => {
          strokePts(line, casing, 4, null, 0.8);
          strokePts(line, night ? "#aab4c5" : "#7b8494", 2, [2, 5], 0.85);
        });
      }
      const hbf = project(13.7314, 51.0403);
      const [hx, hy] = this.screen(hbf);
      if (hx > 0 && hx < w && hy > 0 && hy < h) {
        for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
          c.fillStyle = night ? "#c3cbd8" : "#6f7887";
          c.fillRect(hx + dx - 2.2, hy + dy - 2.2, 4.4, 4.4);
        }
        if (z > 0.055) this.tag(c, "Regional trains", hx + 12, hy + 15, smallFont, night ? "#c3cbd8" : "#5c6676", night, "left");
      }
    }

    // Elbe ferries as dashed crossings.
    if (t.ferries) {
      for (const f of ferryData) {
        const [ax, ay] = this.screen(f.a),
          [bx, by] = this.screen(f.b);
        if (Math.max(ax, bx) < -30 || Math.min(ax, bx) > w + 30 || Math.max(ay, by) < -30 || Math.min(ay, by) > h + 30) continue;
        c.save();
        c.strokeStyle = casing;
        c.lineWidth = 4.6;
        c.setLineDash([]);
        path(c, [[ax, ay], [bx, by]]);
        c.stroke();
        c.strokeStyle = night ? "#8ed2ef" : "#3c7fa4";
        c.lineWidth = 2.2;
        c.setLineDash([4, 5]);
        c.stroke();
        c.setLineDash([]);
        c.restore();
        dot(c, ax, ay, 4.2, night ? "#8ed2ef" : "#3c7fa4", p.halo, 1.8);
        dot(c, bx, by, 4.2, night ? "#8ed2ef" : "#3c7fa4", p.halo, 1.8);
        const mx = (ax + bx) / 2;
        if (z > 0.026) {
          this.tag(c, `${f.id} ${f.name}`, mx, Math.min(ay, by) - 16, smallFont, night ? "#9ad8e9" : "#2f6680", night);
        }
      }
    }

    // Schwebebahn and Standseilbahn.
    if (t.lifts) {
      for (const l of liftData) {
        const a = this.screen(l.a),
          b = this.screen(l.b);
        if (Math.max(a[0], b[0]) < -40 || Math.min(a[0], b[0]) > w + 40 || Math.max(a[1], b[1]) < -40 || Math.min(a[1], b[1]) > h + 40) continue;
        c.save();
        c.lineCap = "round";
        c.strokeStyle = casing;
        c.lineWidth = 6;
        path(c, [a, b]);
        c.stroke();
        c.strokeStyle = night ? "#ffb27a" : "#a84e35";
        c.lineWidth = 3;
        path(c, [a, b]);
        c.stroke();
        c.restore();
        dot(c, a[0], a[1], 4.5, night ? "#ffd28a" : "#a84e35", p.halo, 1.8);
        dot(c, b[0], b[1], 4.5, night ? "#ffd28a" : "#a84e35", p.halo, 1.8);
        if (z > 0.035) {
          this.tag(c, `${l.name} · ${l.years}`, (a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 16, smallFont, night ? "#ffc89b" : "#8c402a", night);
        }
      }
    }
  }

  private drawRouteLine(
    c: Ctx,
    p: typeof day,
    night: boolean,
    route: RouteOverlay,
  ) {
    const parts = route.parts ?? [{ points: route.points, direct: route.direct }];
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    for (const part of parts) {
      if (part.points.length < 2) continue;
      const pts = part.points.map(this.screen);
      c.setLineDash([]);
      c.globalAlpha = 0.94;
      path(c, pts);
      c.strokeStyle = p.halo;
      c.lineWidth = 9;
      c.stroke();
      c.globalAlpha = 1;
      c.strokeStyle = night
        ? "#ffbe6d"
        : route.kind === "walk"
          ? "#2c6e8c"
          : "#b04d32";
      c.lineWidth = 4.2;
      c.setLineDash(part.direct ? [2, 8] : []);
      c.stroke();
    }
    c.restore();
  }
  private drawRouteMarkers(
    c: Ctx,
    p: typeof day,
    night: boolean,
    route: RouteOverlay,
  ) {
    const z = this.z;
    const pin = (pt: XY, label: string, color: string, sub?: string) => {
      const [x, y] = this.screen(pt);
      if (x < -30 || x > this.w + 30 || y < -40 || y > this.h + 30) return;
      c.save();
      c.strokeStyle = p.halo;
      c.lineWidth = 3;
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y - 27, 12, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(x - 6, y - 18);
      c.lineTo(x, y - 4);
      c.lineTo(x + 6, y - 18);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#fffaf0";
      c.font = `700 12px ${sans}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(label, x, y - 26.5);
      c.restore();
      dot(c, x, y, 3.4, "#fffaf0", color, 1.6);
      if (sub && z > 0.05) {
        this.tag(c, sub, x, y + 16, `650 11.5px ${sans}`, night ? "#ffe2ad" : "#3f3a31", night);
      }
    };
    if (route.kind === "itinerary" && route.stopPoints?.length) {
      route.stopPoints.forEach((s, i) => {
        const [x, y] = this.screen(s.pos);
        if (x < -20 || x > this.w + 20 || y < -20 || y > this.h + 20) return;
        dot(c, x, y, 11, night ? "#ffbe6d" : "#b04d32", p.halo, 2.6);
        c.fillStyle = night ? "#18243a" : "#fffaf0";
        c.font = `700 12px ${sans}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(i + 1), x, y + 0.5);
        if (z > 0.1) {
          this.tag(c, s.name, x, y + 21, `650 10.5px ${sans}`, p.ink, night);
        }
      });
    } else if (route.points.length >= 2) {
      const names = route.stopPoints;
      pin(route.points[0], "A", "#3d7a57", names?.[0]?.name || "Start");
      const color = route.kind === "walk" ? "#a8462c" : "#b04d32";
      pin(
        route.points[route.points.length - 1],
        "B",
        night ? "#e7a05e" : color,
        names?.[1]?.name || "Destination",
      );
    }
  }
  private drawEvents(
    c: Ctx,
    p: typeof day,
    night: boolean,
    on: (x: number, y: number) => boolean,
  ) {
    const opts = this.opts;
    if (!opts.eventsOn) return;
    if (this.view.z < 0.042 && !opts.selected?.eventId) return;
    const list = eventPlaces.filter((e) => {
      if (!e.eventId) return false;
      if (opts.highlight && e !== opts.selected) return false;
      const meta = eventMetaById.get(e.eventId);
      if (!meta) return false;
      return opts.eventMonth === null || meta.months.includes(opts.eventMonth);
    });
    for (const e of list) {
      const [x, y] = this.screen(e.pos);
      if (!on(x, y)) continue;
      const meta = eventMetaById.get(e.eventId!);
      const current = !!meta?.current;
      const focus = e === opts.selected || e === this.hover;
      const r = focus ? 9.5 : 7.2;
      if (focus) {
        c.beginPath();
        c.arc(x, y, 18, 0, Math.PI * 2);
        c.fillStyle = night ? "#ffd27a26" : "#c4872f2e";
        c.fill();
      }
      c.save();
      c.translate(x, y);
      c.rotate(Math.PI / 4);
      c.fillStyle = current
        ? night
          ? "#ffd27a"
          : "#c1842f"
        : night
          ? "#e5c38d"
          : "#8c7b5e";
      c.strokeStyle = p.halo;
      c.lineWidth = 2.4;
      c.beginPath();
      c.roundRect(-r, -r, r * 2, r * 2, 2.4);
      c.fill();
      c.stroke();
      c.restore();
      dot(c, x, y, 2.2, p.halo, night ? "#1a2638" : "#fffaf0", 0.7);
      const b: Box = [x - r - 1, y - r - 1, x + r + 1, y + r + 1];
      this.boxes.push(b);
      this.hits.push({ b, p: e });
      if (this.view.z > 0.085 || e === opts.selected) {
        const name = eventShortNames[e.eventId!] || e.name;
        const fs = limit(11.5 * (this.z / 0.2) ** 0.15, 10.2, 13);
        const font = `650 ${fs}px ${sans}`;
        c.font = font;
        const off = c.measureText(name).width / 2 + r + 6;
        for (const [a, bb] of [
          [0, r + 13],
          [0, -r - 12],
          [off, 0],
          [-off, 0],
        ]) {
          if (
            this.label(
              name,
              x + a,
              y + bb,
              font,
              night ? "#ffe0a8" : "#6c4d20",
              fs + 3,
              0,
              e === opts.selected,
              e,
              3.6,
            )
          )
            break;
        }
      }
    }
  }

  private draw() {
    const { c, w, h, opts, view } = this,
      { selected, saved, night } = opts,
      p = night ? dark : day;
    this.boxes = [];
    this.hits = [];
    this.base();
    this.drawTransport(c, p, night, opts, view);
    this.transit();
    c.textAlign = "center";
    c.textBaseline = "middle";
    const on = (x: number, y: number) =>
      x > -100 && x < w + 100 && y > -80 && y < h + 90;
    if (saved.length > 1) {
      path(
        c,
        saved.map((s) => this.screen(s.pos)),
      );
      c.strokeStyle = p.halo;
      c.lineWidth = 6;
      c.stroke();
      c.setLineDash([7, 6]);
      c.strokeStyle = night ? "#ffbd6b" : "#a53b26";
      c.lineWidth = 3;
      c.stroke();
      c.setLineDash([]);
    }
    if (opts.route) this.drawRouteLine(c, p, night, opts.route);
    this.drawEvents(c, p, night, on);
    const activePlaces = opts.layers[0]
      ? places.filter((d) => {
          const inHighlight = !!opts.highlight?.names.includes(d.name);
          if (opts.highlight && !inHighlight) return false;
          if (d.cat === 4 && !opts.foodLayer && opts.filter !== 4 && !inHighlight)
            return false;
          return true;
        })
      : [];
    const all = [
      ...new Set([
        ...(selected && selected.cat >= 0 ? [selected] : []),
        ...saved,
        ...activePlaces,
      ]),
    ];
    const spread = new Map<string, XY>();
    if (opts.highlight) {
      const hs = activePlaces
        .filter((d) => d !== selected && opts.highlight!.names.includes(d.name))
        .map((d) => ({ d, s: this.screen(d.pos) }))
        .filter((o) => on(o.s[0], o.s[1]));
      const groups: { seed: XY; items: typeof hs }[] = [];
      for (const h of hs) {
        let g = groups.find(
          (x) => Math.hypot(h.s[0] - x.seed[0], h.s[1] - x.seed[1]) < 40,
        );
        if (!g) {
          g = { seed: h.s, items: [] };
          groups.push(g);
        }
        g.items.push(h);
      }
      for (const g of groups) {
        if (g.items.length < 2) continue;
        const n = g.items.length;
        const cx = g.items.reduce((a, h) => a + h.s[0], 0) / n,
          cy = g.items.reduce((a, h) => a + h.s[1], 0) / n,
          rad = Math.min(64, 30 + n * 6);
        g.items.sort(
          (a, b) =>
            Math.atan2(a.s[1] - cy, a.s[0] - cx) -
            Math.atan2(b.s[1] - cy, b.s[0] - cx),
        );
        g.items.forEach((h, i) => {
          const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
          spread.set(h.d.name, [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
        });
      }
      c.save();
      c.strokeStyle = night ? "#ffc47799" : "#b94d3099";
      c.lineWidth = 1.4;
      for (const [name, pt] of spread) {
        const d = activePlaces.find((q) => q.name === name);
        if (!d) continue;
        const [tx, ty] = this.screen(d.pos);
        c.beginPath();
        c.moveTo(tx, ty);
        c.lineTo(pt[0], pt[1]);
        c.stroke();
        dot(c, tx, ty, 3, night ? "#ffc477" : "#b94d30", p.halo, 1.5);
      }
      c.restore();
    }
    const pins: {
      d: Place;
      x: number;
      y: number;
      size: number;
      num: number;
    }[] = [];
    for (const d of all) {
      const [tx, ty] = this.screen(d.pos),
        num = saved.indexOf(d) + 1,
        highlighted = !!opts.highlight?.names.includes(d.name),
        focus = d === selected || !!num || highlighted,
        bridge = d.side === "bridge",
        moved = highlighted && !num && d !== selected ? spread.get(d.name) : undefined,
        x = moved ? moved[0] : tx,
        y = moved ? moved[1] : ty;
      if (
        !on(x, y) ||
        (!focus &&
          (opts.filter < 0 ? d.min > view.z : opts.filter !== d.cat)) ||
        (d.cat === -1 && !num)
      )
        continue;
      if (!focus && bridge && opts.filter < 0) continue;
      const size =
        limit(53 * Math.pow(this.z / 0.2, 0.35), 30, 70) *
        (d === this.hover || d === selected ? 1.17 : 1) *
        (d.icon === "dome" ? 1.15 : 1);
      const b: Box = [x - size * 0.38, y - size * 0.8, x + size * 0.38, y + 5];
      if (!focus && !this.free(b)) continue;
      this.boxes.push(b);
      this.hits.push({ b, p: d });
      pins.push({ d, x, y, size, num });
    }
    for (const { d, x, y, size, num } of pins) {
      if (d === selected) {
        dot(c, x, y, 16, "#cd674331", "#cd6743aa", 1.5);
      }
      const image = art(d.icon, night);
      if (image.complete && image.naturalWidth)
        c.drawImage(image, x - size / 2, y - size * 0.96, size, size * 0.9375);
      dot(
        c,
        x,
        y + 1,
        num ? 10 : 4.4,
        night ? "#ffc477" : "#b94d30",
        p.halo,
        2,
      );
      if (num) {
        c.fillStyle = night ? "#16232f" : "white";
        c.font = `700 12px ${sans}`;
        c.fillText(String(num), x, y + 1);
      }
      const fs = limit(15.5 * (this.z / 0.2) ** 0.18, 12, 18),
        font = `650 ${fs}px ${labelFont}`;
      c.font = font;
      const off = c.measureText(d.name).width / 2 + size * 0.45 + 5;
      for (const side of new Set([d.side, "bottom", "right", "left", "top"])) {
        const a = side === "left" ? -off : side === "right" ? off : 0,
          b = a ? -size * 0.34 : side === "top" ? -size - 0.5 : num ? 23 : 17;
        if (
          this.label(
            d.name,
            x + a,
            y + b,
            font,
            p.ink,
            fs + 3,
            0,
            d === selected,
            d,
            4.3,
          )
        )
          break;
      }
    }
    if (opts.route) this.drawRouteMarkers(c, p, night, opts.route);
    if (opts.layers[2])
      for (const d of districts) {
        const [x, y] = this.screen(d.pos);
        if (!on(x, y) || view.z < d.min) continue;
        const big = d === districts[0] || d === districts[1],
          fs = big ? limit(20 * (this.z / 0.2) ** 0.33, 12, 27) : 12;
        c.letterSpacing = big ? "4px" : "2px";
        for (const offset of big
          ? w < 760
            ? [0, 14, -18, -38, 38, -65, 65]
            : [0, -38, 38, -65, 65]
          : [0])
          if (
            this.label(
              d.name.toUpperCase(),
              x,
              y + offset,
              `600 ${fs}px ${labelFont}`,
              d === this.hover
                ? "#ac502f"
                : night
                  ? "#d1c4ad"
                  : big
                    ? "#594f40"
                    : "#75695b",
              fs + 4,
              0,
              false,
              d,
              3,
            )
          )
            break;
        c.letterSpacing = "0px";
      }
    if (opts.layers[3]) {
      for (const [a, b, angle] of [
        [0.73504, 0.05699, 0.83],
        [0.74343, 0.05435, -0.05],
        [0.763, 0.05585, 0.07],
        [0.708, 0.077, -0.75],
      ]) {
        const [x, y] = this.screen(point(a, b));
        if (on(x, y)) {
          c.letterSpacing = "4px";
          this.label(
            "Elbe",
            x,
            y,
            `italic 550 ${limit(24 * (this.z / 0.2) ** 0.4, 14, 29)}px ${labelFont}`,
            p.river,
            19,
            angle,
            false,
            undefined,
            0.5,
          );
          c.letterSpacing = "0px";
        }
      }
      if (view.z > 0.106)
        for (const [x, y] of docks.map(this.screen)) {
          const b: Box = [x - 9, y - 9, x + 9, y + 9];
          if (!this.free(b)) continue;
          c.save();
          c.translate(x, y);
          dot(c, 0, 0, 8, p.river, p.halo);
          c.strokeStyle = p.halo;
          c.lineWidth = 1.3;
          c.beginPath();
          c.moveTo(0, -5);
          c.lineTo(0, 4);
          c.moveTo(-3, -2);
          c.lineTo(3, -2);
          c.moveTo(-4, 1);
          c.quadraticCurveTo(0, 7, 4, 1);
          c.stroke();
          c.restore();
          this.boxes.push(b);
          this.hits.push({
            b,
            p: places.find((d) => d.name === "Terrassenufer")!,
          });
        }
    }
    if (opts.layers[0] && opts.filter < 0)
      for (const d of places.filter((d) => d.side === "bridge")) {
        const [x, y] = this.screen(d.pos);
        if (!on(x, y) || view.z < d.min || pins.some((v) => v.d === d))
          continue;
        const angle =
          d.name === "Marienbrücke"
            ? -0.49
            : d.name === "Albertbrücke"
              ? 0.96
              : d.name === "Blaues Wunder"
                ? -0.6
                : -1.15;
        this.label(
          d.name,
          x - (angle < 0 ? 17 : -17),
          y - 8,
          `600 12px ${sans}`,
          p.ink,
          14,
          angle,
          false,
          d,
          3.2,
        );
      }
    for (const l of lines) {
      if (!this.opacity[l.mode]) continue;
      let last: XY = [-500, -500];
      for (let t = 0.06; t < 1; t += 0.027) {
        const pt = this.screen(l.at(t)),
          [x, y] = pt,
          b: Box = [x - 15, y - 13, x + 15, y + 13];
        if (
          x < (this.w < 760 ? 15 : 360) ||
          x > w - 22 ||
          y < 30 ||
          y > h - 60 ||
          distance(pt, last) < 240 ||
          !this.free(b)
        )
          continue;
        c.globalAlpha = this.opacity[l.mode];
        c.fillStyle = l.color;
        c.strokeStyle = p.halo;
        c.lineWidth = 1.5;
        c.beginPath();
        c.roundRect(x - 11, y - 9, 22, 18, 5);
        c.fill();
        c.stroke();
        c.font = `bold 12px ${sans}`;
        c.fillStyle = "white";
        c.fillText(l.num, x, y + 0.5);
        c.globalAlpha = 1;
        last = pt;
        this.boxes.push(b);
      }
    }
    if (view.z > 0.066)
      for (const [name, [length, u, v, ang, main]] of streets) {
        const [x, y] = this.screen([u, v]);
        if (
          name.endsWith("brücke") ||
          !on(x, y) ||
          length * this.z < name.length * 5.3 ||
          (!main && view.z < 0.15)
        )
          continue;
        const a =
          ang > Math.PI / 2
            ? ang - Math.PI
            : ang < -Math.PI / 2
              ? ang + Math.PI
              : ang;
        this.label(
          name,
          x,
          y,
          `${main ? 600 : 500} ${main ? 11.5 : 10.8}px ${sans}`,
          p.name,
          14,
          a,
          false,
          undefined,
          2.6,
        );
      }
    if (opts.location) {
      const [x, y] = this.screen(opts.location);
      dot(c, x, y, 19, "#308ed72b", "#308ed745");
      dot(c, x, y, 7, "#2583d6", "white", 2);
    }
    const m =
        [10, 20, 50, 100, 200, 500, 1000, 2000, 5000]
          .filter((m) => (m * this.z) / 0.375 < 106)
          .pop() || 10,
      len = (m * this.z) / 0.375;
    const x = w < 760 ? 15 : Math.min(365, Math.max(300, w * 0.34)) + 20,
      y = h - (w < 760 ? 95 : w < 1060 ? 90 : 31);
    c.strokeStyle = p.ink;
    c.lineWidth = 1.5;
    path(c, [
      [x, y - 5],
      [x, y],
      [x + len, y],
      [x + len, y - 5],
    ]);
    c.stroke();
    this.label(
      m >= 1000 ? m / 1000 + " km" : m + " m",
      x + len / 2,
      y - 14,
      `600 11px ${sans}`,
      p.ink,
      10,
      0,
      true,
    );
    this.trams();
  }
}
