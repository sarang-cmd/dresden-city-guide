import { places, eventPlaces, stopPlaces, index, categories } from "../src/guide";
import { itineraries } from "../src/itineraries";
import { collections } from "../src/collections";
import { events } from "../src/events";
import photoData from "../src/photos.json";

const names = new Set(places.map((p) => p.name));
const errors: string[] = [];
for (const it of itineraries) {
  for (const s of it.stops) {
    if (!names.has(s.place)) errors.push(`itinerary ${it.id}: missing stop ${s.place}`);
  }
}
for (const c of collections) {
  if (!c.places.length) errors.push(`collection ${c.id}: empty`);
  for (const x of c.places) {
    if (!names.has(x.name)) errors.push(`collection ${c.id}: missing place ${x.name}`);
  }
}
const dupes = places.map((p) => p.name).filter((n, i, a) => a.indexOf(n) !== i);
if (dupes.length) errors.push(`duplicate places: ${[...new Set(dupes)].join(", ")}`);
for (const p of places) {
  const [x, y] = p.pos;
  // Keep places inside the greater Dresden area the map presets can frame.
  if (x < -24000 || x > 28000 || y < -35000 || y > 22000) {
    errors.push(`place outside map bounds: ${p.name} [${Math.round(x)}, ${Math.round(y)}]`);
  }
}

const photos = photoData as Record<string, unknown[]>;
const noPhoto: string[] = [];
let photoCount = 0;
let badPhoto = 0;
for (const p of places) {
  if (!p.photos || !p.photos.length) {
    if (p.cat !== 4 && p.min < 0.3) noPhoto.push(`${p.name} (cat ${p.cat})`);
  } else {
    for (const ph of p.photos) {
      photoCount++;
      if (!ph.url || !ph.author || !ph.license || !ph.file || !ph.caption) {
        badPhoto++;
        errors.push(`bad photo fields: ${p.name}`);
      }
      if (!ph.url.startsWith("https://upload.wikimedia.org/")) {
        errors.push(`non-wikimedia photo url: ${p.name} ${ph.url}`);
      }
    }
  }
}

const counts = categories.map((c, i) => `${c}: ${places.filter((p) => p.cat === i).length}`);
console.log("places", places.length, "index", index.length, "events", events.length, "eventPlaces", eventPlaces.length, "stops", stopPlaces.length);
console.log("itineraries", itineraries.length, "collections", collections.length);
console.log(counts.join(" | "));
console.log("photos", photoCount, "places with photos", places.filter((p) => p.photos?.length).length, "photo keys", Object.keys(photos).length);
console.log("landmarks without photos:", noPhoto.join("; ") || "none");
console.log("food places:", places.filter((p) => p.cat === 4 && p.food).length, "food metadata missing:", places.filter((p) => p.cat === 4 && !p.food).map((p) => p.name).join(", ") || "none");
if (errors.length) {
  console.log("ERRORS:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("VALIDATION OK");
