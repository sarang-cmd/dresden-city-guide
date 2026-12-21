// Build-time photo manifest for the Dresden guide.
// Source: Wikimedia Commons (public file pages, no API key).
// Run with: node scripts/fetch-photos.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const UA = "DresdenGuide/1.0 (offline visitor guide build; photo credits from Wikimedia Commons)";
const OUT = "src/photos.json";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Exact output keys. `wiki` is a German Wikipedia article used for the lead image.
// `cats` are Commons categories, tried in order. `search` is a Commons search fallback.
const TARGETS = [
  ["Frauenkirche", { wiki: "Frauenkirche (Dresden)", cats: ["Frauenkirche (Dresden)"] }],
  ["Semperoper", { wiki: "Semperoper", cats: ["Semperoper"] }],
  ["Zwinger", { wiki: "Zwinger (Dresden)", cats: ["Zwinger (Dresden)"] }],
  ["Goldener Reiter", { cats: ["Goldener Reiter"] }],
  ["Brühl’s Terrace", { wiki: "Brühlsche Terrasse", cats: ["Brühlsche Terrasse"] }],
  ["Residenzschloss", { wiki: "Residenzschloss Dresden", cats: ["Residenzschloss (Dresden)"] }],
  ["Augustusbrücke", { wiki: "Augustusbrücke", cats: ["Augustusbrücke"] }],
  ["Japanisches Palais", { wiki: "Japanisches Palais", cats: ["Japanisches Palais"] }],
  ["Albertinum", { wiki: "Albertinum (Dresden)", cats: ["Albertinum (Dresden)"] }],
  ["Yenidze", { wiki: "Yenidze", cats: ["Yenidze"] }],
  ["Kreuzkirche", { wiki: "Kreuzkirche (Dresden)", cats: ["Kreuzkirche (Dresden)"] }],
  ["Staatskanzlei", { wiki: "Sächsische Staatskanzlei", cats: ["Sächsische Staatskanzlei"] }],
  ["Fürstenzug", { wiki: "Fürstenzug", cats: ["Fürstenzug"] }],
  ["Katholische Hofkirche", { wiki: "Katholische Hofkirche", cats: ["Katholische Hofkirche"] }],
  ["Schloss Pillnitz", { wiki: "Schloss Pillnitz", cats: ["Pillnitz Castle"], prefer: /pillnitz|schloss|luftbild/i }],
  ["Schloss Moritzburg", { wiki: "Schloss Moritzburg (Sachsen)", cats: ["Moritzburg Castle"] }],
  ["Großer Garten", { wiki: "Großer Garten", cats: ["Großer Garten, Dresden"], prefer: /palaisteich|carolasee|allee|schloss|palais|garten|park|blume/i }],
  ["Deutsches Hygiene-Museum", { wiki: "Deutsches Hygiene-Museum", cats: ["Deutsches Hygiene-Museum"] }],
  ["Gemäldegalerie Alte Meister", { wiki: "Gemäldegalerie Alte Meister", cats: ["Gemäldegalerie Alte Meister"] }],
  ["Militärhistorisches Museum", { wiki: "Militärhistorisches Museum der Bundeswehr", cats: ["Militärhistorisches Museum der Bundeswehr"] }],
  ["Kunsthofpassage", { wiki: "Kunsthofpassage", cats: ["Kunsthofpassage"] }],
  ["Alaunpark", { wiki: "Alaunpark", cats: ["Alaunpark"] }],
  ["Rosengarten", { wiki: "Rosengarten (Dresden)", cats: ["Rosengarten (Dresden)"] }],
  ["Palaisgarten", { cats: [] }],
  ["Bürgerwiese", { wiki: "Bürgerwiese (Dresden)", cats: ["Bürgerwiese"] }],
  ["Blaues Wunder", { wiki: "Loschwitzer Brücke", cats: ["Blue Wonder"] }],
  ["Marienbrücke", { wiki: "Marienbrücke (Dresden)", cats: ["Marienbrücke (Dresden)"] }],
  ["Carolabrücke", { wiki: "Carolabrücke (Dresden)", cats: ["Carolabrücke (Dresden)"] }],
  ["Albertbrücke", { wiki: "Albertbrücke", cats: ["Albertbrücke"] }],
  ["Terrassenufer", { wiki: "Terrassenufer", cats: ["Terrassenufer"] }],
  ["Königsufer", { wiki: "Königsufer", cats: ["Königsufer"] }],
  ["Canaletto-Blick", { cats: ["Canaletto-Blick"], search: "Canaletto-Blick Dresden" }],
  ["Balkon Europas", { cats: ["Brühlsche Terrasse"], prefer: /balkon|europa|terrasse|brühl/i }],
  ["Schwebebahn", { wiki: "Schwebebahn Dresden", cats: ["Schwebebahn Dresden"] }],
  ["Pfunds Molkerei", { wiki: "Pfunds Molkerei", cats: ["Pfunds Molkerei"] }],
  ["Grünes Gewölbe", { wiki: "Grünes Gewölbe", cats: ["Grünes Gewölbe"] }],
  ["Hausmannsturm", { wiki: "Hausmannsturm (Dresden)", cats: ["Hausmannsturm (Dresden)"] }],
  ["Kronentor", { wiki: "Kronentor", cats: ["Kronentor"] }],
  ["Nymphenbad", { cats: ["Nymphenbad (Zwinger, Dresden)"], prefer: /nymphenbad|zwinger/i }],
  ["Mathematisch-Physikalischer Salon", { wiki: "Mathematisch-Physikalischer Salon", cats: ["Mathematisch-Physikalischer Salon"] }],
  ["Lipsiusbau", { cats: ["Kunsthalle im Lipsius-Bau", "Kunstakademie (Dresden)"], prefer: /lipsius|kunsthalle|kunstakademie|hf bk|hochschule/i }],
  ["Akademie der Künste", { wiki: "Kunstakademie Dresden", cats: ["Kunstakademie (Dresden)"], prefer: /kunstakademie|hochschule|hf bk/i }],
  ["Schlossplatz", { cats: ["Schloßplatz, Dresden"], prefer: /schloßplatz|schlossplatz|georgentor|hofkirche|residenzschloss/i }],
  ["Neumarkt", { wiki: "Neumarkt (Dresden)", cats: ["Neumarkt, Dresden"], prefer: /neumarkt|frauenkirche/i }],
  ["Kurländer Palais", { wiki: "Kurländer Palais", cats: ["Kurländer Palais"] }],
  ["Taschenbergpalais", { wiki: "Taschenbergpalais", cats: ["Taschenbergpalais"], prefer: /taschenbergpalais|taschenberg/i }],
  ["Verkehrsmuseum Dresden", { wiki: "Verkehrsmuseum Dresden", cats: ["Verkehrsmuseum Dresden"] }],
  ["Kraftwerk Mitte", { cats: ["Heizkraftwerk Mitte, Dresden"], prefer: /kraftwerk mitte|heizkraftwerk/i }],
  ["Kulturpalast", { wiki: "Kulturpalast (Dresden)", cats: ["Kulturpalast (Dresden)"] }],
  ["Stadtmuseum Dresden", { wiki: "Stadtmuseum Dresden", cats: ["Stadtmuseum Dresden"] }],
  ["Coselpalais", { wiki: "Coselpalais", cats: ["Coselpalais"] }],
  ["Hauptstraße", { wiki: "Hauptstraße (Dresden)", cats: ["Hauptstraße (Dresden)"] }],
  ["Albertplatz", { wiki: "Albertplatz (Dresden)", cats: ["Albertplatz (Dresden)"] }],
  ["Museum für Sächsische Volkskunst", { wiki: "Museum für Sächsische Volkskunst", cats: ["Museum für Sächsische Volkskunst"] }],
  ["Gedenkstätte Bautzner Straße", { cats: ["Gedenkstätte Bautzner Straße Dresden"], prefer: /gedenkstätte|bautzner/i }],
  ["Standseilbahn", { wiki: "Standseilbahn Dresden", cats: ["Standseilbahn Dresden"] }],
  ["Schloss Albrechtsberg", { wiki: "Schloss Albrechtsberg", cats: ["Schloss Albrechtsberg"], prefer: /albrechtsberg|luftbild/i }],
  ["Lingnerschloss", { wiki: "Lingnerschloss", cats: ["Lingnerschloss"] }],
  ["Schloss Eckberg", { wiki: "Schloss Eckberg", cats: ["Schloss Eckberg"], prefer: /eckberg|luftbild/i }],
  ["Elbwiesen", { cats: ["Landschaftsschutzgebiet Dresdner Elbwiesen und -altarme", "Elbwiesen"], prefer: /elbwiesen|elbufer|elbe|dresden|wiesen/i }],
  ["Panometer Dresden", { wiki: "Panometer Dresden", cats: ["Panometer Dresden"] }],
  ["Gläserne Manufaktur", { wiki: "Gläserne Manufaktur", cats: ["Gläserne Manufaktur"] }],
  ["Rudolf-Harbig-Stadion", { wiki: "Rudolf-Harbig-Stadion", cats: ["Rudolf-Harbig-Stadion"] }],
  ["Messe Dresden", { wiki: "Messe Dresden", cats: ["Messe Dresden"] }],
  ["Parkeisenbahn", { wiki: "Dresdner Parkeisenbahn", cats: ["Dresdner Parkeisenbahn"] }],
  ["Zoo Dresden", { wiki: "Zoo Dresden", cats: ["Zoo Dresden"] }],
  ["Russisch-Orthodoxe Kirche", { wiki: "Russisch-Orthodoxe Kirche (Dresden)", cats: ["Russisch-Orthodoxe Kirche (Dresden)", "Russian Orthodox Church (Dresden)"], search: "Russisch-Orthodoxe Kirche Dresden" }],
  ["Karl-May-Museum", { wiki: "Karl-May-Museum", cats: ["Karl-May-Museum"] }],
  ["Hoflößnitz", { wiki: "Hoflößnitz", cats: ["Hoflößnitz"] }],
  ["Spitzhaustreppe", { wiki: "Spitzhaustreppe", cats: ["Spitzhaustreppe"] }],
  ["Schloss Wackerbarth", { wiki: "Schloss Wackerbarth", cats: ["Schloss Wackerbarth"] }],
  ["Radebeuler Weinberge", { cats: ["Minckwitzscher Weinberg", "Johannisberg (Radebeul)"], prefer: /weinberg|rebhang|radebeul/i }],
  ["Bastei", { wiki: "Bastei", cats: ["Bastei"] }],
  ["Felsenbühne Rathen", { wiki: "Felsenbühne Rathen", cats: ["Felsenbühne Rathen"] }],
  ["Dreikönigskirche", { wiki: "Dreikönigskirche (Dresden)", cats: ["Dreikönigskirche (Dresden)"] }],
];

const EXTRAS = new Set([
  "Frauenkirche", "Semperoper", "Zwinger", "Residenzschloss", "Brühl’s Terrace",
  "Goldener Reiter", "Augustusbrücke", "Japanisches Palais", "Schloss Pillnitz",
  "Schloss Moritzburg", "Bastei", "Blaues Wunder", "Großer Garten", "Katholische Hofkirche",
  "Fürstenzug", "Gemäldegalerie Alte Meister", "Deutsches Hygiene-Museum",
  "Militärhistorisches Museum", "Kunsthofpassage", "Pfunds Molkerei", "Hauptstraße",
  "Kreuzkirche", "Yenidze", "Albertinum", "Schloss Eckberg", "Schloss Albrechtsberg",
  "Dreikönigskirche", "Kulturpalast", "Kronentor", "Blaues Wunder", "Hoflößnitz", "Radebeuler Weinberge",
]);

// Files that are almost never a clean view of the named place.
const BAD =
  /(map|karte|lageplan|logo|wappen|coat of arms|siegel|seal|diagram|schema|stamp|briefmarke|banknote|geldschein|coin|münze|portrait|gemälde|painting|drawing|skizze|grundriss|innenansicht|interior|innen|orgel|altar|detail|relief|medaille|medal|plaque|tafel|schild|modell|model|bauplan|urkunde|hochwasser|flood|360|gigapixel|ddr|mark_|_mark\b|kunstverlag|brück.*sohn|PSM V|Info Point|Kondolenz|Staffelei|Reniement|saint pierre|Jugendstunde|Impfzentrum|Stadtblick|Kronensaal|Nacht Vollbild|Globus Album|Hagen - Rathen|panoramio|Briefmarke|Geschäftsräume|Münzgasse|Grundsteinlegung|Villa Kraftwerk|Plan entzerrt|Felsenburg Neurathen - Plan|Caspar Netscher|Straßenbahnhaltestelle|Bundesarchiv Bild 183-1983-0129-006|geo.hlipp.de - 16134|\.svg|\.pdf|\.tif|\.webm|\.ogv)/i;

const strip = (s = "") =>
  String(s)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

function curl(url, extra = [], maxBuffer = 25 * 1024 * 1024) {
  try {
    return execFileSync("curl", ["-sS", "-L", "-m", "30", "-A", UA, ...extra, url], {
      maxBuffer,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    return null;
  }
}

async function getHtml(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const out = curl(url, ["-H", "Accept-Language: en", "-w", "\n__STATUS__%{http_code}"]);
    if (out) {
      const idx = out.lastIndexOf("\n__STATUS__");
      const status = +(out.slice(idx + 11).trim() || 0);
      if (status === 200) return out.slice(0, idx);
      if (status === 404) return null;
    }
    await sleep(1200 * (attempt + 1));
  }
  return null;
}

function filesFromCategory(html) {
  const files = [];
  const gallery = html.match(/<ul class="gallery[\s\S]*?<\/ul>/);
  const text = gallery ? gallery[0] : html;
  for (const m of text.matchAll(/href="\/wiki\/File:([^"#?]+)"/g)) {
    const f = decodeURIComponent(m[1]).replace(/_/g, " ");
    if (/\.(jpe?g|png)$/i.test(f) && !files.includes(f)) files.push(f);
  }
  return files;
}

function filesFromSearch(html) {
  const files = [];
  for (const m of html.matchAll(/href="\/wiki\/File:([^"#?]+)"/g)) {
    const f = decodeURIComponent(m[1]).replace(/_/g, " ");
    if (/\.(jpe?g|png)$/i.test(f) && !files.includes(f) && !/^Icon|^Symbol|^Commons/i.test(f)) files.push(f);
  }
  return files;
}

function leadFromWiki(html) {
  if (!html) return null;
  const og = html.match(/property="og:image" content="([^"]+)/);
  if (!og) return null;
  let url = og[1].replace(/&amp;/g, "&").split("?")[0];
  if (!url.includes("/wikipedia/commons/")) return null;
  const parts = decodeURIComponent(url).split("/");
  let f = parts[parts.length - 1];
  if (/^\d+px-/.test(f)) f = f.replace(/^\d+px-/, "");
  if (!/\.(jpe?g|png)$/i.test(f) || BAD.test(f)) return null;
  return f;
}

function scoreFile(file, key, prefer) {
  let score = 0;
  const lower = file.toLowerCase();
  if (prefer && prefer.test(file)) score += 6;
  const tokens = key
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[\s()\-]+/)
    .filter((w) => w.length > 3);
  if (tokens.some((t) => lower.includes(t))) score += 4;
  if (/dresden|radebeul|moritzburg|rathen|pillnitz/.test(lower)) score += 2;
  if (/\b(19[5-9]\d|20[0-2]\d)\b/.test(lower)) score += 1;
  if (/luftbild|aerial|panorama|night|nacht|abend|sonnenuntergang|sunset|blick|view|elbe/.test(lower)) score += 1;
  if (/\(1\)|img_|dsc_|foto|photo|_20\d\d-/.test(lower)) score -= 0.3;
  return score;
}

function thumbUrl(original) {
  const m = original.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/([^/?#]+)$/);
  if (!m) return original;
  const [, a, ab, name] = m;
  if (!/\.(jpe?g|png)$/i.test(name)) return original;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${ab}/${name}/960px-${name}`;
}

function parseFilePage(html, file, name, widthOverride) {
  if (!html) return null;
  const full = html.match(/<div class="fullMedia">[\s\S]*?<a href="(https:\/\/upload\.wikimedia\.org\/[^"?]+)/);
  if (!full) return null;
  const original = full[1];
  if (!/\.(jpe?g|png)$/i.test(original)) return null;
  const dims = strip(html).match(/\(([\d,]+)\s*×\s*([\d,]+)\s*pixels/);
  const width = dims ? +dims[1].replace(/,/g, "") : 0;
  const height = dims ? +dims[2].replace(/,/g, "") : 0;
  let url = width && width > 960 ? thumbUrl(original) : original;
  if (url === original && width && width > 3000) url = thumbUrl(original);
  let author = "";
  for (const field of ["aut", "artist"]) {
    const rx = new RegExp(`id="fileinfotpl(?:&#95;|_)${field}"[\\s\\S]*?<td[^>]*>([\\s\\S]*?)<\\/td>`);
    const m = html.match(rx);
    if (m) {
      author = strip(m[1]).replace(/\s*\d+\s*$/, "");
      if (author) break;
    }
  }
  if (!author) author = "Wikimedia Commons contributor";
  if (author.length > 90) author = author.slice(0, 88).trimEnd() + "…";
  const lic = html.match(/licensetpl(?:&#95;|_)short[^>]*>([^<]+)</);
  const license = lic ? strip(lic[1]) : "See Commons file page";
  const descM = html.match(/id="fileinfotpl(?:&#95;|_)desc"[\s\S]*?<td[^>]*>([\s\S]*?)<\/td>/);
  let caption = descM ? strip(descM[1]) : "";
  if (caption.length > 125) caption = caption.slice(0, 123).trimEnd() + "…";
  if (!caption) caption = `${name}, Dresden`;
  return {
    url,
    thumb: url,
    original,
    caption,
    author,
    license,
    file,
    page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`,
    width,
    height,
  };
}

async function verify(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const out = curl(url, ["-r", "0-8191", "-o", "/dev/null", "-w", "%{http_code}\\t%{content_type}"]);
    if (out) {
      const [codeS, type = ""] = out.trim().split("\t");
      const code = +codeS;
      if (code === 429) { await sleep(1500 * (attempt + 1)); continue; }
      if (![200, 206].includes(code)) return { ok: false, why: `HTTP ${code}` };
      if (!/^image\/(jpeg|png|webp)/.test(type)) return { ok: false, why: `type ${type}` };
      return { ok: true };
    }
    await sleep(700);
  }
  return { ok: false, why: "request failed" };
}

async function resolveTarget(name, cfg) {
  // 1. Lead photo from the Wikipedia article (if any).
  let lead = null;
  if (cfg.wiki) {
    const wikiHtml = await getHtml(`https://de.wikipedia.org/wiki/${encodeURIComponent(cfg.wiki.replace(/ /g, "_"))}`);
    lead = leadFromWiki(wikiHtml);
  }
  await sleep(220);

  // 2. Commons category files; fall back to the next category, then to Commons search.
  let files = [];
  for (const cat of cfg.cats || []) {
    const html = await getHtml(`https://commons.wikimedia.org/wiki/Category:${encodeURIComponent(cat.replace(/ /g, "_"))}`);
    const found = filesFromCategory(html || "").filter((f) => !BAD.test(f));
    if (found.length) { files = found; break; }
    await sleep(250);
  }
  if (!files.length && cfg.search) {
    const html = await getHtml(`https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(cfg.search)}&title=Special:MediaSearch&type=image`);
    files = filesFromSearch(html || "").filter((f) => !BAD.test(f));
    await sleep(250);
  }

  const ranked = files.sort((a, b) => scoreFile(b, name, cfg.prefer) - scoreFile(a, name, cfg.prefer));
  const max = EXTRAS.has(name) ? 3 : 2;
  // Lead first, then the best files from the category (skip near-duplicates of the lead).
  const order = [];
  if (lead) order.push(lead);
  for (const f of ranked) {
    if (!order.includes(f)) order.push(f);
    if (order.length >= max + 4) break;
  }
  const chosen = [];
  const rejected = [];
  for (const file of order) {
    if (chosen.length >= max) break;
    const pageUrl = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;
    const html = await getHtml(pageUrl);
    await sleep(260);
    const photo = parseFilePage(html || "", file, name);
    if (!photo) continue;
    // Try the thumbnail; fall back to the original if the thumb is missing.
    let v = await verify(photo.url);
    if (!v.ok && photo.original && photo.url !== photo.original) {
      const v2 = await verify(photo.original);
      if (v2.ok) { photo.url = photo.original; photo.thumb = photo.original; v = v2; }
    }
    if (!v.ok) { rejected.push(`${file} (${v.why})`); continue; }
    chosen.push(photo);
    await sleep(90);
  }
  return { chosen, rejected, lead, fileCount: files.length };
}

const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split("|")) : null;
const activeTargets = ONLY ? TARGETS.filter(([n]) => ONLY.has(n)) : TARGETS;
let results = {};
if (ONLY) {
  try { results = JSON.parse(readFileSync(OUT, "utf8")); } catch { results = {}; }
  for (const n of ONLY) delete results[n];
}
const report = { missing: [], fewerThan2: [], rejected: [] };
const queue = [...activeTargets];
let done = 0;
async function worker() {
  while (queue.length) {
    const [name, cfg] = queue.shift();
    try {
      const { chosen, rejected, lead, fileCount } = await resolveTarget(name, cfg);
      if (chosen.length) {
        results[name] = chosen;
        if (chosen.length < 2) report.fewerThan2.push(name);
      } else report.missing.push(name);
      if (rejected.length) report.rejected.push({ name, rejected });
      done++;
      console.log(`${String(done).padStart(2)}/${activeTargets.length} ${chosen.length ? "OK  " : "MISS"} ${chosen.length} ${name} :: ${chosen.map((c) => c.file.slice(0, 48)).join(" | ")}${lead ? "" : " [no wiki lead]"}${fileCount ? "" : " [cat empty]"}`);
    } catch (e) {
      report.missing.push(name);
      console.error("ERR", name, e.message);
    }
  }
}
await Promise.all(Array.from({ length: 1 }, worker));

// A verified file whose category was renamed/ambiguous: Palaisgarten seen from the Marienbrücke.
const FALLBACK_PHOTOS = {
  Palaisgarten: ["Dresden, Blick von der Marienbrücke in Richtung Altstadt, Elberadweg, Palaisgarten, 17.6.2.40-080760.jpg"],
};
for (const [name, files] of Object.entries(FALLBACK_PHOTOS)) {
  if (results[name]?.length) continue;
  const list = [];
  for (const file of files) {
    const html = await getHtml(`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`);
    await sleep(250);
    const photo = parseFilePage(html || "", file, name);
    if (!photo) continue;
    let v = await verify(photo.url);
    if (!v.ok && photo.original && photo.url !== photo.original) {
      const v2 = await verify(photo.original);
      if (v2.ok) { photo.url = photo.original; photo.thumb = photo.original; v = v2; }
    }
    if (v.ok) list.push(photo);
  }
  if (list.length) results[name] = list;
}
// The Balkon Europas is the garden end of Brühl's Terrace; reuse its verified terrace photo with an honest caption.
if (!results["Balkon Europas"]?.length && results["Brühl’s Terrace"]?.length) {
  results["Balkon Europas"] = [{ ...results["Brühl’s Terrace"][0], caption: "Brühl’s Terrace, with the Balkon Europas at its garden end above the Elbe" }];
}

const ordered = {};
for (const [name] of TARGETS) if (results[name]) ordered[name] = results[name];
writeFileSync(OUT, JSON.stringify(ordered, null, 2));
const total = Object.values(ordered).reduce((n, a) => n + a.length, 0);
console.log(`\nWrote ${OUT}: ${Object.keys(ordered).length}/${TARGETS.length} landmarks, ${total} photos`);
console.log("Missing:", report.missing.join(", ") || "none");
console.log("Only one photo:", report.fewerThan2.join(", ") || "none");
if (report.rejected.length) console.log("Rejected URLs:", JSON.stringify(report.rejected));
