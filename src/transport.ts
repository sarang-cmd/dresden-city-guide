import transitLineData from "./transit-lines.json";

export type TransportKey =
  | "trams"
  | "sbahn"
  | "regional"
  | "ferries"
  | "lifts"
  | "steamers"
  | "cycle"
  | "roads";

export type LonLat = { lon: number; lat: number };

export type TransitLine = {
  ref: string;
  mode: "tram" | "bus";
  from: string;
  to: string;
  color: string;
  points: [number, number][]; // [lon, lat]
};

export const transitLines = transitLineData as TransitLine[];

export const transportMeta: {
  key: TransportKey;
  label: string;
  blurb: string;
  color: string;
  dash?: string;
}[] = [
  {
    key: "trams",
    label: "Trams and buses",
    blurb: "DVB lines 3, 4, 6, 7, 8, 9, 11, 61 and 62, with numbers at the main stops.",
    color: "#188b86",
  },
  {
    key: "sbahn",
    label: "S-Bahn",
    blurb: "Lines S1, S2 and S3 with their stations in the city.",
    color: "#3d8c5a",
  },
  {
    key: "regional",
    label: "Regional trains",
    blurb: "Quiet lines for regional trains at Hauptbahnhof and Mitte.",
    color: "#7b8494",
    dash: "2 4",
  },
  {
    key: "ferries",
    label: "Elbe ferries",
    blurb: "DVB passenger ferries F14, F16 and F17, drawn as dashed crossings.",
    color: "#3c7fa4",
    dash: "2 5",
  },
  {
    key: "lifts",
    label: "Schwebebahn and Standseilbahn",
    blurb: "The two historic hillside lifts in Loschwitz.",
    color: "#b25a3d",
  },
  {
    key: "steamers",
    label: "Paddle steamers",
    blurb: "Wharves of the Sächsische Dampfschiffahrt and the stretch they sail.",
    color: "#326b8c",
    dash: "1 6",
  },
  {
    key: "cycle",
    label: "Elbe cycle path and riverside walks",
    blurb: "The Elbe cycle route on the south bank and the riverside walk on the north bank, shown as soft schematic bank lines.",
    color: "#54825a",
  },
  {
    key: "roads",
    label: "Roads for drivers",
    blurb: "Bundesstraßen B6, B170 and B173 plus the A4 and A17. B172 now starts in Pirna; its nearby stretch is drawn and marked at the map edge.",
    color: "#c7903f",
  },
];

// Main DVB stops shown in the centre and along the sights.
export const transitStops: {
  name: string;
  lon: number;
  lat: number;
  lines: string[];
  kind: "tram" | "bus" | "both";
}[] = [
  { name: "Postplatz", lon: 13.7325, lat: 51.0512, lines: ["4", "8", "9", "11"], kind: "tram" },
  { name: "Theaterplatz", lon: 13.7363, lat: 51.0539, lines: ["4", "8", "9"], kind: "tram" },
  { name: "Pirnaischer Platz", lon: 13.7434, lat: 51.0494, lines: ["3", "4", "6", "7"], kind: "tram" },
  { name: "Prager Straße", lon: 13.7355, lat: 51.0455, lines: ["3", "7", "8", "9", "11"], kind: "tram" },
  { name: "Hauptbahnhof", lon: 13.732, lat: 51.0406, lines: ["3", "7", "8", "9", "11", "62"], kind: "both" },
  { name: "Albertplatz", lon: 13.747, lat: 51.0632, lines: ["3", "6", "7", "8", "9", "11"], kind: "tram" },
  { name: "Neustädter Markt", lon: 13.7412, lat: 51.0582, lines: ["4", "8", "9"], kind: "tram" },
  { name: "Bahnhof Neustadt", lon: 13.741, lat: 51.0645, lines: ["3", "6", "9", "11"], kind: "tram" },
  { name: "Schillerplatz", lon: 13.8086, lat: 51.0526, lines: ["6", "61"], kind: "both" },
  { name: "Loschwitz Schwebebahn", lon: 13.8165, lat: 51.0536, lines: ["6", "61"], kind: "both" },
  { name: "Bühlau", lon: 13.833, lat: 51.084, lines: ["11"], kind: "tram" },
  { name: "Radebeul Ost", lon: 13.6785, lat: 51.099, lines: ["4", "S1"], kind: "both" },
];

export const sbahnStations: {
  name: string;
  lon: number;
  lat: number;
  lines: string[];
}[] = [
  { name: "Radebeul Ost", lon: 13.6785, lat: 51.099, lines: ["S1"] },
  { name: "Dresden-Neustadt", lon: 13.741, lat: 51.0645, lines: ["S1", "S2"] },
  { name: "Dresden Mitte", lon: 13.7245, lat: 51.0566, lines: ["S1", "S2"] },
  { name: "Dresden Hauptbahnhof", lon: 13.7314, lat: 51.0403, lines: ["S1", "S2", "S3"] },
  { name: "Dresden-Strehlen", lon: 13.745, lat: 51.037, lines: ["S1", "S2"] },
  { name: "Dresden-Reick", lon: 13.773, lat: 51.0305, lines: ["S1", "S2"] },
  { name: "Dresden-Dobritz", lon: 13.798, lat: 51.024, lines: ["S1", "S2"] },
  { name: "Dresden-Niedersedlitz", lon: 13.815, lat: 51.007, lines: ["S1", "S2"] },
  { name: "Dresden-Klotzsche", lon: 13.7787, lat: 51.114, lines: ["S2"] },
  { name: "Dresden Flughafen", lon: 13.7676, lat: 51.1322, lines: ["S2"] },
  { name: "Dresden-Plauen", lon: 13.7125, lat: 51.03, lines: ["S3"] },
  { name: "Freital-Deuben", lon: 13.659, lat: 51.006, lines: ["S3"] },
  { name: "Freital-Hainsberg", lon: 13.633, lat: 50.99, lines: ["S3"] },
];

export const sbahnLines: {
  ref: string;
  color: string;
  points: [number, number][]; // [lon, lat]
  via: string;
}[] = [
  {
    ref: "S1",
    color: "#3d8c5a",
    via: "Meißen and Radebeul to Hauptbahnhof, Reick and Pirna",
    points: [
      [13.655, 51.121],
      [13.6785, 51.099],
      [13.7, 51.086],
      [13.724, 51.073],
      [13.741, 51.0645],
      [13.737, 51.062],
      [13.729, 51.0605],
      [13.7245, 51.0566],
      [13.7255, 51.05],
      [13.728, 51.045],
      [13.7314, 51.0403],
      [13.745, 51.037],
      [13.773, 51.0305],
      [13.798, 51.024],
      [13.815, 51.007],
      [13.837, 50.996],
      [13.87, 50.984],
    ],
  },
  {
    ref: "S2",
    color: "#3a7ca8",
    via: "Airport and Klotzsche to Neustadt, Mitte, Hauptbahnhof and Pirna",
    points: [
      [13.7676, 51.1322],
      [13.7787, 51.114],
      [13.765, 51.093],
      [13.752, 51.078],
      [13.741, 51.0645],
      [13.737, 51.062],
      [13.729, 51.0605],
      [13.7245, 51.0566],
      [13.7255, 51.05],
      [13.728, 51.045],
      [13.7314, 51.0403],
      [13.745, 51.037],
      [13.773, 51.0305],
      [13.798, 51.024],
      [13.815, 51.007],
      [13.837, 50.996],
    ],
  },
  {
    ref: "S3",
    color: "#8a5a9e",
    via: "Hauptbahnhof and Plauen to Freital and Tharandt",
    points: [
      [13.7314, 51.0403],
      [13.721, 51.0375],
      [13.7125, 51.03],
      [13.695, 51.021],
      [13.675, 51.0125],
      [13.659, 51.006],
      [13.645, 50.997],
      [13.633, 50.99],
    ],
  },
];

export const regionalLines: [number, number][][] = [
  [
    [13.628, 51.111],
    [13.6785, 51.099],
    [13.705, 51.083],
    [13.73, 51.07],
    [13.741, 51.0645],
    [13.7245, 51.0566],
    [13.7314, 51.0403],
  ],
  [
    [13.7314, 51.0403],
    [13.711, 51.031],
    [13.69, 51.015],
    [13.66, 51.001],
    [13.638, 50.987],
  ],
];

export const ferries: {
  id: string;
  name: string;
  boat: string;
  a: LonLat;
  b: LonLat;
  note: string;
}[] = [
  {
    id: "F17",
    name: "Johannstadt to Neustadt",
    boat: "Ferry Johanna",
    a: { lon: 13.7669, lat: 51.0615 },
    b: { lon: 13.7646, lat: 51.0638 },
    note: "Passenger and bike ferry beside the Fährgarten Johannstadt. The crossing gives a fine view of the Old Town skyline.",
  },
  {
    id: "F16",
    name: "Laubegast to Niederpoyritz",
    boat: "Ferry Caroline",
    a: { lon: 13.836, lat: 51.0285 },
    b: { lon: 13.8302, lat: 51.0322 },
    note: "Passenger and bike ferry linking the riverside villages east of the Blaues Wunder.",
  },
  {
    id: "F14",
    name: "Pillnitz to Kleinzschachwitz",
    boat: "Schloßfähre / Elbflorenz",
    a: { lon: 13.8619, lat: 51.0097 },
    b: { lon: 13.866, lat: 51.0118 },
    note: "The only car ferry in Dresden, and the easiest way to arrive at Schloss Pillnitz from the water.",
  },
];

export const lifts: {
  id: string;
  name: string;
  years: string;
  a: LonLat;
  b: LonLat;
}[] = [
  {
    id: "schwebebahn",
    name: "Schwebebahn",
    years: "since 1901",
    a: { lon: 13.81649, lat: 51.05358 },
    b: { lon: 13.8198, lat: 51.05427 },
  },
  {
    id: "standseilbahn",
    name: "Standseilbahn",
    years: "since 1895",
    a: { lon: 13.81615, lat: 51.05557 },
    b: { lon: 13.81882, lat: 51.0584 },
  },
];

export const steamerWharves: {
  name: string;
  lon: number;
  lat: number;
}[] = [
  { name: "Terrassenufer", lon: 13.7428, lat: 51.0539 },
  { name: "Blasewitz", lon: 13.8097, lat: 51.0524 },
  { name: "Loschwitz", lon: 13.8168, lat: 51.054 },
  { name: "Pillnitz", lon: 13.868, lat: 51.0106 },
  { name: "Radebeul", lon: 13.6214, lat: 51.1037 },
];

// Approximate centre line of the Elbe through the city, used for the steamer
// stretch and the riverside cycle and walking path.
export const elbeLine: [number, number][] = [
  [13.612, 51.096],
  [13.636, 51.1],
  [13.66, 51.092],
  [13.69, 51.079],
  [13.712, 51.067],
  [13.731, 51.061],
  [13.74, 51.056],
  [13.745, 51.055],
  [13.757, 51.057],
  [13.778, 51.062],
  [13.795, 51.06],
  [13.81, 51.053],
  [13.826, 51.04],
  [13.842, 51.025],
  [13.862, 51.012],
  [13.88, 51.001],
];

export const roadAnchors: Record<string, LonLat> = {
  B6: { lon: 13.79, lat: 51.063 },
  B170: { lon: 13.748, lat: 51.04 },
  B172: { lon: 13.93, lat: 50.958 },
  B173: { lon: 13.64, lat: 51.049 },
  A4: { lon: 13.68, lat: 51.025 },
  A17: { lon: 13.8, lat: 50.99 },
};

export const roadColors: Record<string, string> = {
  B6: "#c58d3c",
  B170: "#c58d3c",
  B172: "#c58d3c",
  B173: "#c58d3c",
  A4: "#a9663a",
  A17: "#a9663a",
};

export const parkingNote =
  "Parking in the Old Town is tight and much of the centre is pedestrian. Use the Altmarkt-Garage, the underground garages at Neumarkt and Semperoper, or leave the car at a Park and Ride and take a tram in.";
