export type FoodCategory =
  | "café"
  | "restaurant"
  | "bakery"
  | "bar"
  | "ice cream"
  | "beer garden";

export type FoodArea =
  | "Altstadt & Neumarkt"
  | "Theaterplatz & Zwinger"
  | "Neustadt"
  | "River banks"
  | "Radebeul";

export type FoodPlace = {
  name: string;
  area: FoodArea;
  category: FoodCategory;
  price: 1 | 2 | 3;
  lat: number;
  lng: number;
  text: string;
  knownFor: string;
  checkFirst?: boolean;
};

export const foodPlaces: FoodPlace[] = [
  // Altstadt & Neumarkt
  {
    name: "Coselpalais Restaurant & Grand Café",
    area: "Altstadt & Neumarkt",
    category: "restaurant",
    price: 3,
    lat: 51.05214,
    lng: 13.7424,
    text: "A grand café and restaurant on the ground floor of the Coselpalais, a few steps from the Frauenkirche. The kitchen cooks German and French dishes, and the cake counter is a Dresden institution in its own right.",
    knownFor: "Cake counter and German-French cooking by the Frauenkirche",
  },
  {
    name: "Pulverturm an der Frauenkirche",
    area: "Altstadt & Neumarkt",
    category: "restaurant",
    price: 3,
    lat: 51.05225,
    lng: 13.74248,
    text: "A traditional Saxon restaurant beside the Frauenkirche with vaulted rooms and a small terrace. Expect hearty roasts, dumplings and seasonal Saxon plates.",
    knownFor: "Saxon classics in a historic powder tower setting",
  },
  {
    name: "Dreißig",
    area: "Altstadt & Neumarkt",
    category: "bakery",
    price: 1,
    lat: 51.04895,
    lng: 13.73861,
    text: "A busy bakery and café on the Altmarkt with fresh rolls, pretzels, croissants and simple breakfast plates. It is a good early stop before the sights open.",
    knownFor: "Fresh rolls and breakfast right on the Altmarkt",
  },
  {
    name: "Eiscafé Sinfonia",
    area: "Altstadt & Neumarkt",
    category: "ice cream",
    price: 1,
    lat: 51.05135,
    lng: 13.73898,
    text: "A small ice cream café in the Jüdenhof, a quiet lane between the Neumarkt and the Kulturpalast. Sit outside with a sundae or take a cone on a walk through the old town.",
    knownFor: "Ice cream sundaes in a quiet lane near the Neumarkt",
  },
  {
    name: "Cross River Coffee",
    area: "Altstadt & Neumarkt",
    category: "café",
    price: 2,
    lat: 51.04905,
    lng: 13.73945,
    text: "A specialty coffee bar and roastery on Pfarrgasse, close to the Kreuzkirche. The team works directly with coffee growers in Cameroon and roasts the beans in Dresden.",
    knownFor: "Single-origin coffee from Cameroon, roasted in Dresden",
  },
  {
    name: "Kuchen Atelier",
    area: "Altstadt & Neumarkt",
    category: "café",
    price: 2,
    lat: 51.04841,
    lng: 13.74188,
    text: "A small pâtisserie near the Ringstraße that treats cakes, tarts and macarons like fine craft. The selection changes often and is best enjoyed slowly with a coffee.",
    knownFor: "Handmade tarts, cakes and macarons",
  },

  // Theaterplatz & Zwinger
  {
    name: "Italienisches Dörfchen",
    area: "Theaterplatz & Zwinger",
    category: "restaurant",
    price: 3,
    lat: 51.0544,
    lng: 13.7373,
    text: "A large restaurant pavilion on Theaterplatz with a terrace facing the Elbe and the Augustusbrücke. The menu mixes Saxon dishes with Italian favourites, and the setting is hard to beat before a performance.",
    knownFor: "Terrace dining between the Semperoper and the river",
  },
  {
    name: "Café & Restaurant Alte Meister",
    area: "Theaterplatz & Zwinger",
    category: "café",
    price: 3,
    lat: 51.05391,
    lng: 13.73405,
    text: "A café and restaurant at Theaterplatz with a terrace facing the Semperoper. Stop for coffee and cake after the Gemäldegalerie or book a table for dinner before the opera.",
    knownFor: "Coffee and cake with a front-row view of the Semperoper",
  },

  // Neustadt
  {
    name: "Urbean",
    area: "Neustadt",
    category: "café",
    price: 2,
    lat: 51.06228,
    lng: 13.75047,
    text: "A bright modern café and brunch spot on Bautzner Straße. Breakfast runs until mid afternoon, with good coffee, fresh cakes and generous plates for a slow morning.",
    knownFor: "Modern brunch and specialty coffee until mid afternoon",
  },
  {
    name: "Café Klatsch",
    area: "Neustadt",
    category: "café",
    price: 2,
    lat: 51.06064,
    lng: 13.7409,
    text: "A homely café in the Baroque quarter with a courtyard where children can play in the sand. Cakes and biscuits are baked on site, and small savoury dishes are served too.",
    knownFor: "Homemade cake and a courtyard with a sandpit for children",
  },
  {
    name: "Café Continental",
    area: "Neustadt",
    category: "café",
    price: 2,
    lat: 51.0665,
    lng: 13.75235,
    text: "A Neustadt institution on Görlitzer Straße that serves breakfast from morning until early evening. The menu covers snacks, soups, pasta and cake, with newspapers for long stays.",
    knownFor: "All-day breakfast in the heart of the Neustadt",
  },
  {
    name: "Café Eckstein",
    area: "Neustadt",
    category: "café",
    price: 2,
    lat: 51.06703,
    lng: 13.75164,
    text: "A corner café on Alaunstraße that works from breakfast through to an evening drink. Sit outside to watch the Neustadt pass by, or retreat inside for cake and a long chat.",
    knownFor: "Corner café for breakfast, cake and people-watching",
  },
  {
    name: "Bäckerei & Konditorei Graf",
    area: "Neustadt",
    category: "bakery",
    price: 1,
    lat: 51.06575,
    lng: 13.75027,
    text: "A traditional neighbourhood bakery on Alaunstraße with a steady stream of locals each morning. Pick up rolls, pretzels and pastries for breakfast on the go.",
    knownFor: "Neighbourhood bakery with fresh rolls and pastries",
  },
  {
    name: "Eiscafé Venezia",
    area: "Neustadt",
    category: "ice cream",
    price: 1,
    lat: 51.05825,
    lng: 13.742,
    text: "An ice cream café at the foot of Hauptstraße, right by the Goldener Reiter. It is a favourite stop for sundaes and cones on a stroll between the river and Albertplatz.",
    knownFor: "Ice cream sundaes beside the Goldener Reiter",
  },
  {
    name: "Lebowski Bar",
    area: "Neustadt",
    category: "bar",
    price: 1,
    lat: 51.06678,
    lng: 13.75392,
    text: "A relaxed bar on Görlitzer Straße with cocktails, draught beer and a mixed crowd. It is a good place to start or end an evening in the Neustadt.",
    knownFor: "Easygoing Neustadt bar with cocktails and draught beer",
  },
  {
    name: "Lloyd's Café",
    area: "Neustadt",
    category: "café",
    price: 2,
    lat: 51.06423,
    lng: 13.75558,
    text: "A quiet café on Martin-Luther-Straße, a short walk from Albertplatz. It is a comfortable spot for breakfast, a sandwich or a slice of cake away from the busiest streets.",
    knownFor: "Calm side-street café for breakfast and cake",
  },

  // River banks
  {
    name: "Fährgarten Johannstadt",
    area: "River banks",
    category: "beer garden",
    price: 2,
    lat: 51.06154,
    lng: 13.76708,
    text: "A leafy beer garden on the south bank of the Elbe, right beside the cycle path and the Johannstadt ferry landing. Simple grilled food, cold drinks and plenty of space for children.",
    knownFor: "Shady riverside beer garden on the Elbe cycle path",
  },
  {
    name: "Schillergarten",
    area: "River banks",
    category: "beer garden",
    price: 2,
    lat: 51.05252,
    lng: 13.80873,
    text: "A historic beer garden at Schillerplatz in Blasewitz, with a terrace looking across the Elbe to the Blaues Wunder. The kitchen serves hearty Saxon and German dishes all day.",
    knownFor: "Beer garden terrace with a view of the Blaues Wunder",
  },
  {
    name: "Brauhaus am Waldschlösschen",
    area: "River banks",
    category: "beer garden",
    price: 2,
    lat: 51.0679,
    lng: 13.77806,
    text: "A brewery restaurant and beer garden above the Elbe meadows near the Waldschlösschen bridge. The house brews its own beer and serves Saxon classics on a broad terrace.",
    knownFor: "House-brewed beer and a terrace above the Elbe meadows",
  },
  {
    name: "Ballhaus Watzke",
    area: "River banks",
    category: "beer garden",
    price: 2,
    lat: 51.07745,
    lng: 13.71566,
    text: "A historic ballroom and brewery on the Elbe in Mickten, with a large beer garden beside the water. It is a good stop on a riverside walk or bike ride from the Old Town.",
    knownFor: "Historic ballroom brewery with an Elbe-side beer garden",
  },
  {
    name: "Café Hüblers",
    area: "River banks",
    category: "bakery",
    price: 1,
    lat: 51.052,
    lng: 13.8063,
    text: "A café and bakery at Schillerplatz with a view towards the Blaues Wunder. Stop for a fresh roll, a slice of cake and a coffee before or after crossing the bridge.",
    knownFor: "Coffee, cake and a view of the Blaues Wunder",
  },

  // Radebeul
  {
    name: "Wackerbarth Restaurant & Winery",
    area: "Radebeul",
    category: "restaurant",
    price: 3,
    lat: 51.11434,
    lng: 13.61821,
    text: "A baroque castle and winery on the Radebeul wine route with a restaurant and a sun terrace facing the vineyards. Book ahead for wine-paired menus and sparkling wine tastings.",
    knownFor: "Wine-paired menus and sparkling wine tastings in a baroque castle",
  },
  {
    name: "Hoflößnitz Weinstube",
    area: "Radebeul",
    category: "restaurant",
    price: 2,
    lat: 51.11168,
    lng: 13.66179,
    text: "A historic Saxon winery estate in Oberlößnitz with a wine tavern and views over the vineyards. The kitchen serves regional plates that pair with wines grown on the surrounding slopes.",
    knownFor: "Saxon wine and vineyard views at a historic winery",
  },
  {
    name: "Café Altkö",
    area: "Radebeul",
    category: "café",
    price: 2,
    lat: 51.10473,
    lng: 13.62922,
    text: "A village café on the old green at Altkötzschenbroda with a shaded garden and a beer garden in summer. Homemade cakes, tarts and ice cream make it a gentle stop on a Radebeul day.",
    knownFor: "Homemade cakes and a garden on the Altkötzschenbroda village green",
  },
  {
    name: "Café Märchenhaft",
    area: "Radebeul",
    category: "café",
    price: 1,
    lat: 51.10518,
    lng: 13.62745,
    text: "A small fairy-tale café in Altkötzschenbroda that opens on weekend afternoons. Cakes are baked with eggs from a nearby organic farm, and ice cream cups are made to order.",
    knownFor: "Weekend cakes, ice cream cups and a fairy-tale setting",
    checkFirst: true,
  },
  {
    name: "Oberschänke Radebeul",
    area: "Radebeul",
    category: "restaurant",
    price: 2,
    lat: 51.10431,
    lng: 13.6341,
    text: "A rustic restaurant in a historic building at Altkötzschenbroda, serving German and Saxon dishes with local wine. There is live music some evenings, so check the programme if you want a table then.",
    knownFor: "Rustic German cooking and Saxon wine in Altkötzschenbroda",
  },
  {
    name: "Gasthaus Zur alten Unke",
    area: "Radebeul",
    category: "restaurant",
    price: 2,
    lat: 51.10484,
    lng: 13.62816,
    text: "A cosy, railway-themed pub on the village green at Altkötzschenbroda with filling Saxon dishes. In fine weather there is a small beer garden in front.",
    knownFor: "Hearty Saxon food and railway memorabilia in a village pub",
  },
  {
    name: "La Bella Vita",
    area: "Radebeul",
    category: "restaurant",
    price: 2,
    lat: 51.1051,
    lng: 13.62899,
    text: "An Italian restaurant and pizzeria on Altkötzschenbroda with a menu of pizza, pasta and Mediterranean dishes. It makes an easy, child-friendly change from Saxon cooking.",
    knownFor: "Italian pizza and pasta in the old village centre",
  },
  {
    name: "Restaurant Dampfschiff",
    area: "Radebeul",
    category: "restaurant",
    price: 2,
    lat: 51.10367,
    lng: 13.62139,
    text: "A riverside restaurant at the Radebeul steamer landing with a large Elbe terrace. It is a natural lunch stop on the Elbe cycle path, and the kitchen shortens its hours in winter.",
    knownFor: "Elbe terrace dining at the Radebeul steamer landing",
    checkFirst: true,
  },
  {
    name: "Dresdner Backhaus Café Radebeul",
    area: "Radebeul",
    category: "bakery",
    price: 1,
    lat: 51.0995,
    lng: 13.67994,
    text: "A bakery café on Sidonienstraße in Radebeul with early opening hours every day. Bread, rolls and cakes come from the Dresdner Backhaus, making it a practical breakfast stop before a vineyard walk.",
    knownFor: "Early breakfast, fresh bread and cake in central Radebeul",
  },
];
