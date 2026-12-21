// Build-time fetch of the central Dresden walking network.
// Downloads OpenStreetMap ways via Overpass and writes a compact gzip+base64 graph.
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const BBOX = { south: 51.018, west: 13.695, north: 51.09, east: 13.835 };
const endpoints = [
  "https://overpass.openstreetmap.fr/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.osm.ch/api/interpreter",
];
const highway =
  "^(footway|path|pedestrian|steps|living_street|residential|service|unclassified|tertiary|secondary|primary|trunk|track|cycleway)$";
const query = `[out:json][timeout:120];
way["highway"~"${highway}"]["access"!~"^(no|private)$"]["foot"!="no"]["highway"!="construction"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
out tags geom;`;

// Centre of the collapsed Carolabrücke. Any way passing this close to the
// river crossing is left out of the walking graph, even if untagged.
const CAROLA = { lat: 51.0545, lng: 13.746 };
const carolaMetres = (lat, lng) =>
  Math.hypot((lat - CAROLA.lat) * 111320, (lng - CAROLA.lng) * 111320 * Math.cos((lat * Math.PI) / 180));

async function fetchWays() {
  let lastError;
  for (const endpoint of endpoints) {
    try {
      console.log(`Fetching walk graph from ${endpoint} ...`);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "DresdenLivingCityGuide/1.0 (offline visitor map build)",
        },
        body: "data=" + encodeURIComponent(query),
        signal: AbortSignal.timeout(150000),
      });
      const text = await response.text();
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 100)}`);
      const json = JSON.parse(text);
      if (!Array.isArray(json.elements)) throw new Error("Unexpected Overpass response");
      return json.elements;
    } catch (error) {
      lastError = error;
      console.warn(`  failed: ${error.message}`);
    }
  }
  throw lastError;
}

const elements = await fetchWays();
const nodeIds = new Map();
const nodes = [];
const names = [];
const nameIds = new Map();
const ways = [];
let skipped = 0;

function nameId(raw) {
  const name = String(raw || "").trim();
  if (!name) return -1;
  if (!nameIds.has(name)) {
    nameIds.set(name, names.length);
    names.push(name);
  }
  return nameIds.get(name);
}

for (const el of elements) {
  if (el.type !== "way" || !Array.isArray(el.geometry)) continue;
  const tags = el.tags || {};
  const name = tags.name || "";
  if (/carolabr/i.test(name)) {
    skipped++;
    continue;
  }
  if (tags.highway === "construction" || tags.access === "no" || tags.access === "private" || tags.foot === "no") {
    skipped++;
    continue;
  }
  const rawIds = Array.isArray(el.nodes) ? el.nodes : [];
  const geom = el.geometry;
  if (geom.length < 2) continue;
  if (geom.some((g) => g && typeof g.lat === "number" && carolaMetres(g.lat, g.lon) < 90)) {
    skipped++;
    continue;
  }
  const local = [];
  for (let i = 0; i < geom.length; i++) {
    const g = geom[i];
    if (!g || typeof g.lat !== "number" || typeof g.lon !== "number") continue;
    // Use the OSM node id when available so connected ways share vertices.
    const key = i < rawIds.length ? "n" + rawIds[i] : `${g.lat.toFixed(6)},${g.lon.toFixed(6)}`;
    let idx = nodeIds.get(key);
    if (idx === undefined) {
      idx = nodes.length;
      nodeIds.set(key, idx);
      nodes.push([Math.round(g.lat * 1e6) / 1e6, Math.round(g.lon * 1e6) / 1e6]);
    }
    if (local.length === 0 || local[local.length - 1] !== idx) local.push(idx);
  }
  if (local.length < 2) continue;
  const nId = nameId(name);
  const oneway = tags.oneway === "yes" || tags.oneway === "true" || tags.oneway === "1";
  ways.push([nId, oneway ? 1 : 0, ...local]);
}

const payload = { v: 1, bbox: BBOX, names, nodes, ways };
const json = JSON.stringify(payload);
const gz = gzipSync(Buffer.from(json), { level: 9 });
const text = gz.toString("base64");
writeFileSync(new URL("../src/walkgraph.txt", import.meta.url), text);
let edges = 0;
for (const w of ways) edges += w.length - 3;
console.log(
  `Wrote src/walkgraph.txt: ${nodes.length} nodes, ${ways.length} ways, ~${edges} edges, ${(text.length / 1024).toFixed(0)} KB base64 (${(json.length / 1024).toFixed(0)} KB raw JSON), skipped ${skipped}`,
);
