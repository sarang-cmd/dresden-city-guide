import polygons from "./zones.json";
import streetData from "./streets.json";
import tracks from "./tram.json";
import photoData from "./photos.json";
import { extraLandmarks } from "./landmarks";
import { foodPlaces } from "./food";
import { transitStops } from "./transport";
import { events } from "./events";
export type XY = [number, number];
export type View = { x: number; y: number; z: number };
// Coordinates are local OpenMapTiles units at zoom 14 (about 37.5 cm).
export function project(lon: number, lat: number): XY {
  return [
    (((180 + lon) * 16384) / 360 - 8817) * 4096,
    ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) * 8192 -
      5481) *
      4096,
  ];
}
export const point = (x: number, y: number) => project(13 + x, 51 + y);
export const categories = [
  "Monuments",
  "Museums",
  "Parks",
  "Rivers & bridges",
  "Food & drink",
  "Viewpoints",
  "Churches",
  "Palaces",
  "With children",
  "Outside the centre",
];
export const presets: [string, number, number, number][] = [
  ["Old Town", 0.7404, 0.05495, 0.185],
  ["The River", 0.756, 0.055, 0.085],
  ["New Town", 0.749, 0.064, 0.19],
  ["Großer Garten", 0.762, 0.038, 0.145],
  ["Radebeul", 0.665, 0.105, 0.072],
  ["Pillnitz", 0.833, 0.038, 0.1],
  ["Whole city", 0.759, 0.06, 0.0175],
];
export function preset(i: number): View {
  const [, a, b, z] = presets[i];
  const [x, y] = point(a, b);
  return { x, y, z };
}
export type PhotoItem = {
  url: string;
  thumb?: string;
  caption: string;
  author: string;
  license: string;
  file: string;
  page?: string;
  width?: number;
  height?: number;
};
export type Place = {
  name: string;
  pos: XY;
  cat: number;
  area: string;
  text: string;
  icon: string;
  min: number;
  side: string;
  sights?: string;
  alias?: string;
  photos?: PhotoItem[];
  food?: {
    group: string;
    category: string;
    price: number;
    knownFor: string;
    checkFirst?: boolean;
  };
  zoom?: number;
  eventId?: string;
  eventWhen?: string;
  eventVenue?: string;
  eventFree?: boolean | "some";
  eventLink?: string;
};
const places: Place[] = [];
function add(
  name: string,
  x: number,
  y: number,
  cat: number,
  area: string,
  icon: string,
  text: string,
  min = 0,
  side = "bottom",
  alias = "",
) {
  places.push({
    name,
    pos: point(x, y),
    cat,
    area,
    text,
    icon,
    min,
    side,
    alias,
  });
}
const old = "Altstadt",
  north = "Neustadt";
add(
  "Frauenkirche",
  0.74162,
  0.05196,
  0,
  old,
  "dome",
  "The stone bell of Dresden rises above Neumarkt. Rebuilt from thousands of salvaged stones and reopened in 2005, the church still wears its history in the contrast between dark original sandstone and pale new blocks.",
  0,
  "bottom",
  "church of our lady",
);
add(
  "Semperoper",
  0.73523,
  0.05454,
  0,
  old,
  "opera",
  "Gottfried Semper’s opera house frames Theaterplatz with a sweep of Renaissance arches. Look up for the bronze chariot above the entrance, then cross the square for a view of the whole façade.",
  0.055,
  "left",
);
add(
  "Zwinger",
  0.73353,
  0.05288,
  0,
  old,
  "gate",
  "Augustus the Strong built this extravagant courtyard for court festivities. Walk the galleries between fountains and sculpted pavilions, or step inside to see the porcelain collection.",
  0.032,
  "left",
);
add(
  "Goldener Reiter",
  0.74131,
  0.05811,
  0,
  north,
  "horse",
  "A gilded Augustus the Strong rides north at the foot of Hauptstraße. The equestrian statue has marked the entrance to the Baroque New Town since 1736.",
  0.051,
  "right",
  "golden rider",
);
add(
  "Brühl’s Terrace",
  0.74152,
  0.05346,
  3,
  old,
  "terrace",
  "Known as the Balcony of Europe, this elevated promenade follows the old city fortifications. Climb from Schlossplatz and follow the river east to the gardens above the old bastion.",
  0.085,
  "right",
  "brühlsche terrasse bruhls terrace",
);
add(
  "Residenzschloss",
  0.73662,
  0.05247,
  1,
  old,
  "castle",
  "The former home of Saxony’s electors and kings holds the treasures of the Green Vault. Seek out the sgraffito courtyards and the views from the Hausmannsturm.",
  0.145,
  "bottom",
  "royal palace grünes gewölbe",
);
add(
  "Augustusbrücke",
  0.73989,
  0.05579,
  3,
  old,
  "bridge",
  "Sandstone arches link the old court quarter to Neustädter Markt. Pause midway for the classic silhouette of church towers, the opera and the palace above the river.",
  0.072,
  "bridge",
  "augustus bridge",
);
add(
  "Japanisches Palais",
  0.73734,
  0.05987,
  1,
  north,
  "palace",
  "A porcelain collector’s dream gave this riverside palace its East Asian touches. Its sloping roofs and garden offer a quieter counterpoint to the royal buildings across the water.",
  0.078,
  "left",
);
add(
  "Albertinum",
  0.74429,
  0.05207,
  1,
  old,
  "museum",
  "A former armoury now pairs sculpture with paintings from Romanticism to the present. Inside, a suspended archive protects the collection above flood level.",
  0.135,
  "right",
);
add(
  "Yenidze",
  0.72849,
  0.05677,
  0,
  "Friedrichstadt",
  "yen",
  "A stained-glass dome and chimney disguised as a minaret crown this former cigarette factory. Its distinctive silhouette is especially striking from the railway bridges.",
  0.07,
);
add(
  "Kreuzkirche",
  0.73922,
  0.04873,
  5,
  old,
  "church",
  "Home to the Dresdner Kreuzchor, this church combines an austere interior with a soaring tower. Its viewing platform looks directly over the market square.",
  0.145,
  "right",
);
add(
  "Staatskanzlei",
  0.74829,
  0.05707,
  0,
  north,
  "palace",
  "The golden crown on this domed government building glints above the Königsufer meadows. The best view is from the river path on the opposite bank.",
  0.108,
  "right",
);
add(
  "Fürstenzug",
  0.73898,
  0.05275,
  0,
  old,
  "horse",
  "More than 23,000 Meissen porcelain tiles form this procession of Saxon rulers. Follow the long wall of the Stallhof to spot artists and scholars at the end of the parade.",
  0.27,
  "bottom",
  "procession of princes",
);
add(
  "Katholische Hofkirche",
  0.73775,
  0.05391,
  0,
  old,
  "church",
  "The Catholic cathedral beside the palace is ringed by statues of saints. A raised passage once allowed the court to walk directly from the royal apartments to Mass.",
  0.39,
  "right",
  "kathedrale",
);
add(
  "Schloss Pillnitz",
  0.87079,
  0.00882,
  0,
  "Pillnitz",
  "palace",
  "Water stairs lead straight from the Elbe to this summer residence. Follow the garden paths between chinoiserie pavilions, an orangery and the celebrated old camellia.",
);
add(
  "Schloss Moritzburg",
  0.68007,
  0.16726,
  0,
  "Moritzburg",
  "castle",
  "Four round towers anchor this yellow hunting lodge on an island north of Dresden. The causeway gives a perfectly symmetrical view over the lake.",
);
add(
  "Großer Garten",
  0.76285,
  0.03785,
  2,
  "Seevorstadt",
  "tree",
  "Dresden’s great green retreat stretches around a Baroque summer palace. Wander the long allées, stop by the lake or follow the miniature railway through the trees.",
);
add(
  "Deutsches Hygiene-Museum",
  0.75041,
  0.0475,
  1,
  "Seevorstadt",
  "museum",
  "An exhibition about the human body and everyday life occupies this modernist landmark. Its famous transparent figures made anatomy visible to generations of visitors.",
  0.05,
  "bottom",
  "hygiene museum",
);
add(
  "Gemäldegalerie Alte Meister",
  0.73475,
  0.05392,
  1,
  old,
  "museum",
  "The Semper Gallery houses paintings from the European Renaissance and Baroque, including Raphael’s Sistine Madonna. The gallery forms the northern edge of the Zwinger.",
  0.42,
);
add(
  "Militärhistorisches Museum",
  0.76015,
  0.07856,
  1,
  "Albertstadt",
  "museum",
  "A steel wedge by Daniel Libeskind cuts through a former arsenal. The exhibition considers conflict through personal stories, art and technology.",
  0.031,
);
add(
  "Kunsthofpassage",
  0.75433,
  0.06648,
  0,
  "Äußere Neustadt",
  "gate",
  "A chain of courtyards between Görlitzer Straße and Alaunstraße turns façades into artworks. Look for the blue building with a playful rainwater orchestra.",
  0.055,
);
add(
  "Alaunpark",
  0.75383,
  0.0703,
  2,
  "Äußere Neustadt",
  "tree",
  "A former parade ground is now the neighbourhood lawn. Pick up a picnic on the way and join the regulars on the grass.",
  0.06,
);
add(
  "Rosengarten",
  0.7561,
  0.05988,
  2,
  north,
  "tree",
  "Rose beds, sculpture and a shaded riverside path make this a lovely pause along the Elbe cycle route.",
  0.085,
);
add(
  "Palaisgarten",
  0.73587,
  0.05942,
  2,
  north,
  "tree",
  "A sloping lawn behind the Japanese Palace faces the old skyline. The trees along its edge frame the river and the opera house.",
  0.28,
);
add(
  "Bürgerwiese",
  0.74461,
  0.04443,
  2,
  "Seevorstadt",
  "tree",
  "A ribbon of lawns and sculptures leads from the centre towards the Großer Garten. Follow the shaded paths beside the ponds.",
  0.115,
);
add(
  "Blaues Wunder",
  0.81065,
  0.05327,
  3,
  "Loschwitz",
  "bridge",
  "The Blue Wonder crosses the Elbe in a single pale-blue lattice span. Opened in 1893, it connects Schillerplatz with the hillside village of Loschwitz.",
  0,
  "bridge",
  "loschwitzer brücke blue wonder",
);
add(
  "Marienbrücke",
  0.73158,
  0.06074,
  3,
  "Friedrichstadt",
  "bridge",
  "Parallel rail and road bridges mark the downstream end of the historic river bend. Their paths open up long views across the meadows.",
  0.08,
  "bridge",
);
add(
  "Carolabrücke",
  0.74542,
  0.05446,
  3,
  old,
  "bridge",
  "The historic crossing between Rathenauplatz and Carolaplatz was severed by the 2024 collapse. This label marks the site, not an available walking route.",
  0.092,
  "bridge",
);
add(
  "Albertbrücke",
  0.75664,
  0.05633,
  3,
  "Johannstadt",
  "bridge",
  "Named for King Albert of Saxony, this late nineteenth-century bridge joins the rose gardens to the southern embankment.",
  0.075,
  "bridge",
);
add(
  "Terrassenufer",
  0.74278,
  0.05368,
  3,
  old,
  "boat",
  "Dresden’s historic paddle steamers tie up below Brühl’s Terrace. Walk along the quay for a close look at their wheels, funnels and polished brass.",
  0.3,
  "right",
  "steamer stop",
);
add(
  "Königsufer",
  0.74498,
  0.05612,
  5,
  north,
  "view",
  "The broad grassy bank opposite the old town is a favourite sunset spot. Sit above the water and watch the light slide across the domes.",
  0.215,
);
add(
  "Canaletto-Blick",
  0.73786,
  0.05755,
  5,
  north,
  "view",
  "A metal frame marks the view painted by Bernardo Bellotto in the eighteenth century. Line up the towers of the old town inside it.",
  0.255,
);
add(
  "Balkon Europas",
  0.74296,
  0.05332,
  5,
  old,
  "view",
  "At the garden end of the terrace, the river bends away towards the east. Look down to the landing stages below the old walls.",
  0.41,
);
add(
  "Schwebebahn",
  0.81782,
  0.05598,
  5,
  "Loschwitz",
  "view",
  "A suspended railway climbs the Loschwitz hillside. The upper station looks out over vineyards, rooftops and the Blue Wonder.",
  0.05,
);
add(
  "Pfunds Molkerei",
  0.75982,
  0.0638,
  4,
  "Äußere Neustadt",
  "food",
  "Hand-painted ceramic tiles cover this historic dairy shop from floor to ceiling. Stop in for a glass of buttermilk or a taste of Saxon cheese.",
  0.075,
);
add(
  "Sophienkeller",
  0.73395,
  0.05194,
  4,
  old,
  "food",
  "Vaulted cellars beneath the Taschenbergpalais set the scene for Saxon classics and hearty suppers.",
  0.31,
);
add(
  "Café Schinkelwache",
  0.73592,
  0.05354,
  4,
  old,
  "food",
  "The old guardhouse on Theaterplatz now serves coffee and cake with a front-row view of the opera house.",
  0.37,
);
add(
  "Watzke am Goldenen Reiter",
  0.74193,
  0.05797,
  4,
  north,
  "food",
  "A brewery tap near the gilded rider pairs local beer with Saxon comfort food. From here, stroll north beneath the plane trees.",
  0.3,
);
add(
  "Dresdner Kaffeestübchen",
  0.74365,
  0.05127,
  4,
  old,
  "food",
  "This small café near the Albertinum is known for Eierschecke, Dresden’s layered custard and quark cake.",
  0.28,
);
// ---------------------------------------------------------------------------
// Expanded city guide data: more sights, food places, photos, events and stops.
// ---------------------------------------------------------------------------
const photoMap = photoData as unknown as Record<string, PhotoItem[]>;
const categoryOverrides: Record<string, number> = {
  Frauenkirche: 6,
  Residenzschloss: 7,
  Kreuzkirche: 6,
  "Katholische Hofkirche": 6,
  "Japanisches Palais": 7,
  Staatskanzlei: 7,
  "Schloss Pillnitz": 7,
  "Schloss Moritzburg": 9,
  Schwebebahn: 8,
};
for (const p of places) {
  if (categoryOverrides[p.name] !== undefined) p.cat = categoryOverrides[p.name];
}
const zoomOverrides: Record<string, number> = {
  "Schloss Pillnitz": 0.13,
  "Schloss Moritzburg": 0.09,
};
for (const p of places) {
  if (zoomOverrides[p.name] !== undefined) p.zoom = zoomOverrides[p.name];
}
for (const p of places) {
  const photos = photoMap[p.name];
  if (photos) p.photos = photos;
}

// Existing food stops get the same structured details as the new ones.
const legacyFood: Record<
  string,
  { group: string; category: string; price: number; knownFor: string }
> = {
  "Pfunds Molkerei": {
    group: "Neustadt",
    category: "café",
    price: 2,
    knownFor: "Historic tiled dairy shop with cheese and buttermilk",
  },
  Sophienkeller: {
    group: "Altstadt & Neumarkt",
    category: "restaurant",
    price: 3,
    knownFor: "Saxon classics in vaulted cellars below the Taschenbergpalais",
  },
  "Café Schinkelwache": {
    group: "Theaterplatz & Zwinger",
    category: "café",
    price: 2,
    knownFor: "Coffee and cake in the old guardhouse on Theaterplatz",
  },
  "Watzke am Goldenen Reiter": {
    group: "Neustadt",
    category: "restaurant",
    price: 2,
    knownFor: "Brewery tap with Saxon comfort food near the Golden Rider",
  },
  "Dresdner Kaffeestübchen": {
    group: "Altstadt & Neumarkt",
    category: "café",
    price: 1,
    knownFor: "Small café known for Eierschecke cake",
  },
};
for (const p of places) {
  if (legacyFood[p.name]) p.food = legacyFood[p.name];
  if (p.name === "Pfunds Molkerei") p.cat = 4;
  if (p.name === "Watzke am Goldenen Reiter") p.area = "Neustadt";
}

// More landmarks across the whole Dresden area.
for (const e of extraLandmarks) {
  places.push({
    name: e.name,
    pos: point(e.lon - 13, e.lat - 51),
    cat: e.cat,
    area: e.area,
    text: e.text,
    icon: e.icon,
    min: e.min ?? 0,
    side: e.side ?? "bottom",
    alias: e.alias,
    zoom: e.zoom,
    photos: photoMap[e.name],
  });
}

// Cafés, restaurants, bakeries, bars, ice cream and beer gardens.
const existingNames = new Set(places.map((p) => p.name));
const foodMin: Record<string, number> = {
  "Altstadt & Neumarkt": 0.3,
  "Theaterplatz & Zwinger": 0.32,
  Neustadt: 0.27,
  "River banks": 0.07,
  Radebeul: 0.03,
};
for (const f of foodPlaces) {
  if (existingNames.has(f.name)) continue;
  places.push({
    name: f.name,
    pos: point(f.lng - 13, f.lat - 51),
    cat: 4,
    area: f.area,
    text: f.text,
    icon: "food",
    min: foodMin[f.area] ?? 0.25,
    side: "bottom",
    zoom: f.area === "Radebeul" ? 0.09 : 0.36,
    food: {
      group: f.area,
      category: f.category,
      price: f.price,
      knownFor: f.knownFor,
      checkFirst: f.checkFirst,
    },
  });
}

// Pseudo places for events and transit stops so they can be found and clicked.
export const eventPlaces: Place[] = events
  .filter((e) => e.lat !== undefined && e.lng !== undefined)
  .map((e) => {
    const lon = e.lng as number;
    const lat = e.lat as number;
    const outside = lon < 13.7 || lon > 13.82 || lat < 51.025 || lat > 51.085;
    return {
      name: e.name,
      pos: project(lon, lat),
      cat: -4,
      area: `Event · ${e.venue}`,
      text: e.text,
      icon: "event",
      min: 0,
      side: "",
      alias: `${e.venue} ${e.when} ${e.dateNote || ""}`,
      zoom: outside ? 0.11 : 0.17,
      eventId: e.id,
      eventWhen: e.when,
      eventVenue: e.venue,
      eventFree: e.free,
      eventLink: e.link,
    };
  });

export const stopPlaces: Place[] = transitStops.map((s) => ({
  name: s.name,
  pos: project(s.lon, s.lat),
  cat: -3,
  area: s.kind === "both" ? "Tram and bus stop" : s.kind === "tram" ? "Tram stop" : "Bus stop",
  text: `Served by lines ${s.lines.join(", ")}.`,
  icon: "tram",
  min: 0,
  side: "",
  alias: `stop ${s.lines.join(" ")}`,
  zoom: 0.13,
}));

export { places };
export const areas = polygons as unknown as Record<
  string,
  [number, XY, XY[][]]
>;
export const districts: Place[] = [];
function district(
  name: string,
  x: number,
  y: number,
  area: string,
  text: string,
  sights: string,
  min = 0,
) {
  districts.push({
    name,
    pos: point(x, y),
    area,
    text,
    sights,
    cat: -1,
    icon: "palace",
    min,
    side: "",
  });
}
district(
  old,
  0.73785,
  0.05098,
  "Old Town · south bank",
  "The ceremonial heart of Dresden, packed with grand squares and sandstone façades.",
  "Frauenkirche · Zwinger · Semperoper",
);
district(
  north,
  0.74385,
  0.06038,
  "New Town · north bank",
  "Baroque streets give way to independent shops and lively courtyards.",
  "Goldener Reiter · Hauptstraße · Japanisches Palais",
);
district(
  "Äußere Neustadt",
  0.75281,
  0.06719,
  "North of Albertplatz",
  "Colourful façades, small galleries and late-night cafés.",
  "Kunsthofpassage · Alaunpark",
  0.055,
);
district(
  "Wilsdruffer Vorstadt",
  0.725,
  0.0511,
  "West of the old town",
  "Former industrial spaces are now home to theatres and studios.",
  "Kraftwerk Mitte · Annenkirche",
  0.105,
);
district(
  "Pirnaische Vorstadt",
  0.7507,
  0.05015,
  "East of the old town",
  "Quiet residential streets between the old walls and the meadows.",
  "Kurländer Palais · New Synagogue",
  0.075,
);
district(
  "Friedrichstadt",
  0.71476,
  0.05885,
  "West Dresden",
  "Palaces, hospital gardens and railway architecture.",
  "Yenidze · Palais Brühl-Marcolini",
);
district(
  "Johannstadt",
  0.76736,
  0.05074,
  "Eastern riverbank",
  "Wide meadows beside an urban campus.",
  "Elbe ferry · Fährgarten",
);
district(
  "Seevorstadt",
  0.736,
  0.04383,
  "South of the centre",
  "Shopping avenues and parks meet near the main station.",
  "Bürgerwiese · Hygiene-Museum",
  0.045,
);
district(
  "Pieschen",
  0.72256,
  0.0831,
  "Northwest",
  "A former fishing village with an industrial waterfront.",
  "Hafenbrücke · Ballhaus Watzke",
);
district(
  "Loschwitz",
  0.81546,
  0.05552,
  "Elbe hillside",
  "Villas and vineyards rise above the old village.",
  "Blaues Wunder · Schwebebahn",
);
district(
  "Blasewitz",
  0.799,
  0.05217,
  "East Dresden",
  "Leafy streets and grand villas beside the river.",
  "Schillerplatz · Waldpark",
  0.035,
);
district(
  "Striesen",
  0.786,
  0.04347,
  "East Dresden",
  "Garden streets and a legacy of camera making.",
  "Technische Sammlungen · Schandauer Straße",
  0.031,
);
district(
  "Plauen",
  0.7098,
  0.02777,
  "Southwest",
  "An old mill valley at the edge of the city.",
  "Bienertmühle · Fichtepark",
);
district(
  "Löbtau",
  0.6985,
  0.04135,
  "West Dresden",
  "Independent cafés and tree-lined squares.",
  "Bonhoefferplatz · Weißeritz",
  0.03,
);
district(
  "Klotzsche",
  0.778,
  0.11862,
  "Northern Dresden",
  "A wooded neighbourhood on the edge of the heath.",
  "Königswald · Dresdner Heide",
);
district(
  "Cotta",
  0.6825,
  0.05774,
  "Western Dresden",
  "A village core among late nineteenth-century streets.",
  "Rathaus Cotta · Briesnitz church",
);
district(
  "Pillnitz",
  0.87138,
  0.01266,
  "Southeast",
  "Vineyards and royal gardens at the edge of Dresden.",
  "Schloss Pillnitz · Weinbergkirche",
  0.04,
);
const profiles: Record<string, [string, string]> = {
  Gönnsdorf: [
    "Highland villages with views into the Elbe valley.",
    "Gönnsdorf manor park · Pappritz viewpoints",
  ],
  Südvorstadt: [
    "University buildings and student cafés on the slopes above the station.",
    "TU Dresden campus · Russian Orthodox Church",
  ],
  Prohlis: [
    "Post-war housing beside an older village landscape.",
    "Palitzsch Museum · Prohlis park",
  ],
  Gorbitz: [
    "A hillside district with landscaped pedestrian routes.",
    "Höhenpromenade · Gorbitz village centre",
  ],
  Hellerau: [
    "An early garden city built around craft and performance.",
    "Festspielhaus · Deutsche Werkstätten",
  ],
  Großzschachwitz: [
    "Residential lanes in the valley of the Lockwitzbach.",
    "Old village square · Lockwitzbach path",
  ],
  Hellerberge: [
    "Open sandy heath and pine woodland north of the city.",
    "Heller dunes · Trümmerberg viewpoint",
  ],
  "Leubnitz-Neuostra": [
    "Stone farmhouses and a church on a hill.",
    "Leubnitz village church · Klosterteichplatz",
  ],
  Trachau: [
    "Garden homes and Modernist housing near the northern hills.",
    "Großsiedlung Trachau · Alttrachau",
  ],
  Albertstadt: [
    "A former garrison with striking military and industrial buildings.",
    "Military History Museum · Garnisonkirche",
  ],
  Weißig: [
    "A village on the edge of the Schönfeld uplands.",
    "Hutberg · Kreuzkirche Weißig",
  ],
  Kaditz: [
    "A historic village between the fields and Elbe floodplain.",
    "Emmauskirche · Ancient linden tree",
  ],
  Kleinpestitz: [
    "A quiet landscape of orchards and old settlements.",
    "Mockritzer Bad · Kaitzbach valley",
  ],
  Lockwitz: [
    "A village gateway to the wooded Lockwitz valley.",
    "Schloss Lockwitz · Lockwitzgrund",
  ],
  Leuben: [
    "A former village surrounded by Dresden’s eastern suburbs.",
    "Himmelfahrtskirche · Leuben lakes",
  ],
  "Radeberger Vorstadt": [
    "Hillside villas and tree-lined roads above the river.",
    "Waldschlösschen · Elbe meadows",
  ],
  "Dresdner Heide": [
    "An extensive urban forest cut by clear streams.",
    "Prießnitzgrund · Heidemühle",
  ],
  Strehlen: [
    "A village square, cafés and handsome villas near the park.",
    "Wasaplatz · Christuskirche",
  ],
  Briesnitz: [
    "An ancient hilltop settlement overlooking the river.",
    "Briesnitz church · Zschonergrund",
  ],
  Mickten: [
    "Old mill buildings and neighbourhood streets along the Elbe bend.",
    "Mickten village · Elbe cycleway",
  ],
  Coschütz: [
    "High ground above the rocky Weißeritz gorge.",
    "Heidenschanze · Plauenscher Grund",
  ],
  Seidnitz: [
    "Residential quarters around a historic racecourse.",
    "Galopprennbahn · Altdobritz",
  ],
  Bühlau: [
    "Wooded hills and grand houses in a former spa district.",
    "Weißer Hirsch · Konzertplatz",
  ],
  Räcknitz: [
    "An open ridge with a panoramic view of Dresden.",
    "Bismarck Tower · Moreau monument",
  ],
  Naußlitz: [
    "Small village cores among western garden suburbs.",
    "Altnaußlitz · Roßthal castle",
  ],
  Schönfeld: [
    "Rolling fields and country estates on the plateau.",
    "Schloss Schönfeld · Hochlandbahn cycleway",
  ],
  Kleinzschachwitz: [
    "Riverside villas opposite the Pillnitz estate.",
    "Pillnitz ferry · Putjatin House",
  ],
  Niedersedlitz: [
    "A railway suburb with reminders of industrial Dresden.",
    "Old town hall · Lockwitzbach",
  ],
  Reick: [
    "An industrial landscape with a remarkable surviving gasometer.",
    "Panometer · Alt­reick",
  ],
  Laubegast: [
    "A former boatbuilding settlement beside a sweeping river bend.",
    "Laubegast embankment · Shipyard views",
  ],
  Tolkewitz: [
    "Riverside green spaces and monumental garden architecture.",
    "Johannisfriedhof · Elbe meadows",
  ],
  Gruna: [
    "Leafy residential streets near the eastern gates of the great park.",
    "Rothermundtpark · Altgruna",
  ],
  Flughafen: [
    "Aviation and engineering at Dresden’s northern edge.",
    "Airport viewing gallery · Terminal architecture",
  ],
  "Leipziger Vorstadt": [
    "Waterside warehouses and a lively independent art scene.",
    "Alter Schlachthof · Neustadt harbour",
  ],
  Weixdorf: [
    "Village streets and swimming lakes on the city fringe.",
    "Waldbad Weixdorf · Lausa church",
  ],
};
for (const [name, [text, sights]] of Object.entries(profiles)) {
  districts.push({
    name,
    pos: areas[name][1],
    cat: -1,
    icon: "palace",
    area: "Dresden",
    text,
    sights,
    min: 0.028,
    side: "",
  });
}
for (const d of districts) d.area += ` · ${areas[d.name][0]} km²`;
export const streets = Object.entries(streetData).sort(
  (a, b) => b[1][4] - a[1][4] || b[1][0] - a[1][0],
);
export const index: Place[] = [
  ...places,
  ...districts,
  ...streets.map(([name, [, x, y]]): Place => ({
    name,
    pos: [x, y],
    cat: -2,
    area: "Dresden · Street",
    icon: "palace",
    text: "Street location from the local OpenStreetMap index.",
    min: 0,
    side: "",
  })),
  ...eventPlaces.filter((e) => !places.some((p) => p.name === e.name)),
  ...stopPlaces.filter(
    (s) =>
      !places.some((p) => p.name === s.name) &&
      !eventPlaces.some((e) => e.name === s.name),
  ),
];
export const routes = [
  ...tracks.map((path, i) => ({
    path,
    mode: 0,
    num: ["8", "4", "6"][i],
    color: ["#c75540", "#188b86", "#946097"][i],
  })),
  {
    mode: 1,
    num: "S1",
    color: "#41754f",
    path: [
      [0.701, 0.104],
      [0.728, 0.078],
      [0.739, 0.066],
      [0.7376, 0.0647],
      [0.736, 0.0631],
      [0.734, 0.06212],
      [0.731, 0.06121],
      [0.729, 0.06048],
      [0.7277, 0.0597],
      [0.726, 0.058],
      [0.724, 0.0554],
      [0.725, 0.052],
      [0.726, 0.044],
      [0.728, 0.041],
      [0.733, 0.0396],
      [0.749, 0.035],
      [0.772, 0.03],
      [0.811, 0.009],
    ].map(([a, b]) => point(a, b)),
  },
  {
    mode: 2,
    num: "62",
    color: "#3778a7",
    path: [
      [0.704, 0.04],
      [0.727, 0.0456],
      [0.738, 0.0471],
      [0.742, 0.0478],
      [0.7438, 0.04842],
      [0.746, 0.048],
      [0.751, 0.0487],
      [0.759, 0.0502],
      [0.766, 0.052],
      [0.77, 0.0534],
    ].map(([a, b]) => point(a, b)),
  },
];
