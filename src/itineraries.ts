export type ItineraryStop = {
  place: string;
  note: string;
  day?: string;
};

export type Itinerary = {
  id: string;
  name: string;
  strapline: string;
  intro: string;
  duration: string;
  distanceKm: number;
  minutes: number;
  season?: string;
  days?: number;
  sketch?: boolean;
  icon: string;
  stops: ItineraryStop[];
};

export const itineraries: Itinerary[] = [
  {
    id: "one-perfect-day",
    name: "One Perfect Day",
    strapline: "Old Town, courtyards and the river at sunset",
    intro:
      "A first visit at an easy pace: the great stone church, the princely palace, the baroque courtyards and a last golden view across the Elbe. Start early, book the Green Vault if you want to go inside, and leave room for cake.",
    duration: "Full day, about 50 minutes walking",
    distanceKm: 3.8,
    minutes: 52,
    icon: "star",
    stops: [
      { place: "Frauenkirche", note: "Begin on the Neumarkt. Walk around the church to see the dark old stones beside the pale new ones." },
      { place: "Fürstenzug", note: "A few steps away, the 23,000 porcelain tiles of the Saxon rulers run along Augustusstraße." },
      { place: "Residenzschloss", note: "Cross into the palace courtyard. Go inside for the Green Vault or climb the Hausmannsturm for the first city view." },
      { place: "Brühl’s Terrace", note: "Leave through the palace and step onto the Balcony of Europe. The river opens up below the promenade." },
      { place: "Semperoper", note: "Walk over Theaterplatz to Gottfried Semper’s opera house and look up at the bronze quadriga." },
      { place: "Zwinger", note: "Enter the baroque courtyard through the Crown Gate, then find the quiet Nymphenbad in the corner." },
      { place: "Gemäldegalerie Alte Meister", note: "Raphael’s Sistine Madonna hangs in the Semper Gallery on the north side of the Zwinger." },
      { place: "Café & Restaurant Alte Meister", note: "Take a coffee and cake pause on the terrace facing the Semperoper." },
      { place: "Augustusbrücke", note: "Cross the old sandstone bridge on foot and stop halfway for the classic skyline view." },
      { place: "Canaletto-Blick", note: "End at the metal frame on the Neustadt bank as the light turns warm over the dome and towers." },
    ],
  },
  {
    id: "first-time-weekend",
    name: "First-Time Weekend",
    strapline: "Two unhurried days: Old Town, then Neustadt and the Elbe",
    intro:
      "Day one covers the essential Old Town with a long lunch and a coffee stop. Day two crosses the river for baroque streets, courtyard art, a market lunch and the riverbank. Every stop is within walking distance of the next.",
    duration: "Two days, about 2 hours 40 minutes walking",
    distanceKm: 11.9,
    minutes: 158,
    days: 2,
    icon: "compass",
    stops: [
      { day: "Day 1", place: "Frauenkirche", note: "Start at the Neumarkt and go inside if the doors are open." },
      { day: "Day 1", place: "Fürstenzug", note: "Follow the porcelain procession along the palace wall." },
      { day: "Day 1", place: "Residenzschloss", note: "See the courtyards or book a timed slot for the Green Vault." },
      { day: "Day 1", place: "Brühl’s Terrace", note: "Walk the riverside promenade towards the academy." },
      { day: "Day 1", place: "Coselpalais Restaurant & Grand Café", note: "Lunch near the Frauenkirche. Try a Saxon dish or keep it light with cake." },
      { day: "Day 1", place: "Semperoper", note: "Circle Theaterplatz and the opera house after lunch." },
      { day: "Day 1", place: "Zwinger", note: "Wander the courtyards and the picture gallery." },
      { day: "Day 1", place: "Café & Restaurant Alte Meister", note: "Afternoon coffee and cake facing the opera." },
      { day: "Day 1", place: "Augustusbrücke", note: "Cross to the New Town side in the late afternoon." },
      { day: "Day 1", place: "Canaletto-Blick", note: "Finish day one with the skyline framed above the river." },
      { day: "Day 2", place: "Goldener Reiter", note: "Start under the gilded rider at Neustädter Markt." },
      { day: "Day 2", place: "Hauptstraße", note: "Stroll north along the baroque boulevard with its fountains and chestnut trees." },
      { day: "Day 2", place: "Pfunds Molkerei", note: "Look into the tiled dairy shop and taste a glass of buttermilk or cheese." },
      { day: "Day 2", place: "Kunsthofpassage", note: "Explore the courtyards between Görlitzer Straße and Alaunstraße, including the blue house with its rain orchestra." },
      { day: "Day 2", place: "Urbean", note: "Lunch on Bautzner Straße. Breakfast plates run into the afternoon if you want brunch." },
      { day: "Day 2", place: "Alaunpark", note: "Take a short rest on the neighbourhood lawn." },
      { day: "Day 2", place: "Japanisches Palais", note: "Walk back towards the river to the palace with its curved East Asian roofs." },
      { day: "Day 2", place: "Königsufer", note: "End on the wide grassy bank opposite the Old Town, the best sunset seat in town." },
    ],
  },
  {
    id: "christmas-market-day",
    name: "Christmas Market Day",
    strapline: "Striezelmarkt, courtyard markets, a tram ride and evening lights",
    intro:
      "A December day built around the markets that are open now. Warm up with coffee, buy a Pflaumentoffel on the Altmarkt, visit the medieval stalls in the Stallhof and cross by tram for the Augustusmarkt. The route ends by the river with the lights of the Old Town.",
    duration: "Afternoon and evening, about 1 hour 25 minutes walking",
    distanceKm: 6.4,
    minutes: 83,
    season: "Advent: late November to 24 December",
    icon: "snow",
    stops: [
      { place: "Kulturpalast", note: "The Striezelmarkt fills the Altmarkt beside the Kulturpalast. Arrive hungry for stollen and a mug of warm cider." },
      { place: "Café & Restaurant Alte Meister", note: "Take a warm coffee and cake break by Theaterplatz before the markets get busy." },
      { place: "Residenzschloss", note: "The Mittelalter-Weihnacht in the Stallhof courtyard brings fire pits, crafts and musicians." },
      { place: "Frauenkirche", note: "Advent auf dem Neumarkt surrounds the church with craft stalls. Look for wooden toys and glass." },
      { place: "Augustusbrücke", note: "Cross to Neustadt on foot, or hop on tram 4 or 9 for one stop to Neustädter Markt." },
      { place: "Goldener Reiter", note: "The Augustusmarkt runs along Hauptstraße from the Golden Rider. The Ferris wheel is the landmark here." },
      { place: "Pfunds Molkerei", note: "A short walk brings you to the tiled dairy shop for a warm drink or a piece of cheese." },
      { place: "Königsufer", note: "Finish across the river with the illuminated skyline and the market lights reflected in the Elbe." },
    ],
  },
  {
    id: "family-day",
    name: "Family Day with Children",
    strapline: "Park railway, big gardens, hands-on museum and ice cream",
    intro:
      "A day with plenty of space to run, short walks and one big indoor museum for a change of scene. Take tram 1 or 2 between the Altmarkt and the Großer Garten if little legs are tired. The park railway runs from spring to autumn and at Christmas, so check its dates first.",
    duration: "Full day, about 1 hour 30 minutes walking plus tram rides",
    distanceKm: 6.7,
    minutes: 87,
    icon: "baby",
    stops: [
      { place: "Dreißig", note: "Start with fresh rolls and breakfast on the Altmarkt." },
      { place: "Großer Garten", note: "Take tram 1 or 2 to the park and let the children run on the lawns." },
      { place: "Parkeisenbahn", note: "The miniature railway loop has several stations. Buy a ticket and ride a lap through the trees." },
      { place: "Zoo Dresden", note: "Walk over to the zoo beside the park. The farm area and feeding talks suit young children." },
      { place: "Deutsches Hygiene-Museum", note: "Go inside for the hands-on exhibition about the body and senses, a good break whatever the weather." },
      { place: "Eiscafé Sinfonia", note: "Take the tram back towards the centre and finish with an ice cream sundae in the quiet Jüdenhof." },
    ],
  },
  {
    id: "friends-day",
    name: "A Day with Friends",
    strapline: "Neustadt courtyards, park lawn, river beer garden and a long evening",
    intro:
      "A sociable day on the north bank: baroque boulevard, the painted courtyards of the Kunsthofpassage, a lazy hour in the park and a riverside beer garden as the evening begins. Bars on Görlitzer Straße are a short walk or taxi ride away if you want to go on.",
    duration: "Afternoon and evening, about 1 hour 30 minutes walking",
    distanceKm: 6.7,
    minutes: 88,
    icon: "users",
    stops: [
      { place: "Goldener Reiter", note: "Meet under the gilded rider, the easiest landmark on the Neustadt side." },
      { place: "Hauptstraße", note: "Walk up the long boulevard past the fountains." },
      { place: "Kunsthofpassage", note: "Find the five courtyards and the house with the rain orchestra." },
      { place: "Alaunpark", note: "Buy a cold drink nearby and claim a patch of grass." },
      { place: "Café Eckstein", note: "Coffee and cake on the corner of Alaunstraße, or a first cold drink if the sun is over the yardarm." },
      { place: "Fährgarten Johannstadt", note: "Cross the river and settle into the leafy beer garden beside the Elbe cycle path." },
      { place: "Brauhaus am Waldschlösschen", note: "Follow the riverside path to the brewery terrace above the meadows. The house beers are a good end to the afternoon." },
    ],
  },
  {
    id: "quiet-day-alone",
    name: "A Quiet Day Alone",
    strapline: "Early terrace, a gallery, river paths, coffee and a book",
    intro:
      "Dresden is easy to enjoy on your own. This day keeps to the water, the quieter corners of the Old Town and a few cafés where a book and a second coffee are welcome. Start early, before the tour groups arrive.",
    duration: "Slow day, about 1 hour 15 minutes walking",
    distanceKm: 5.9,
    minutes: 77,
    icon: "book",
    stops: [
      { place: "Brühl’s Terrace", note: "Walk the promenade early, when the sandstone is still cool and the river is quiet." },
      { place: "Albertinum", note: "Spend the morning with the sculpture and painting collection. The upper terrace has fine views over the river." },
      { place: "Cross River Coffee", note: "A specialty coffee bar on Pfarrgasse. Take a window seat and open your book." },
      { place: "Rosengarten", note: "Cross Augustusbrücke and follow the riverside path into the rose garden." },
      { place: "Canaletto-Blick", note: "Stand inside the frame and look back at the skyline." },
      { place: "Palaisgarten", note: "Climb the slope behind the Japanese Palace and find a bench under the trees." },
      { place: "Japanisches Palais", note: "Check what exhibition is on in the palace, or simply enjoy the garden outside." },
      { place: "Café Klatsch", note: "End in the Baroque quarter with cake and tea in the courtyard." },
    ],
  },
  {
    id: "coffee-lovers-tour",
    name: "Coffee Lovers' Tour",
    strapline: "Five cafés, short walks and a view to finish",
    intro:
      "Five very different coffee stops, linked on foot across the Old Town and Neustadt. Pace yourself: a filter coffee here, a slice of cake there, and share plates if you are travelling with someone. The walk ends at the river with the best view.",
    duration: "Half day, about 1 hour walking",
    distanceKm: 4.8,
    minutes: 62,
    icon: "coffee",
    stops: [
      { place: "Cross River Coffee", note: "Start with a single-origin filter coffee roasted in Dresden." },
      { place: "Kuchen Atelier", note: "Walk five minutes to the little pâtisserie and choose a tart or macaron." },
      { place: "Café & Restaurant Alte Meister", note: "A classic coffee house stop facing the Semperoper. The terrace is the seat to ask for." },
      { place: "Café Klatsch", note: "Cross Augustusbrücke into the Baroque quarter for homemade cake in the courtyard." },
      { place: "Urbean", note: "Continue to Bautzner Straße for a flat white or a late brunch plate." },
      { place: "Canaletto-Blick", note: "Take the fifteen minute walk back towards the river and finish with the skyline view." },
    ],
  },
  {
    id: "foodie-day",
    name: "Foodie Day",
    strapline: "Bakery breakfast, dairy tasting, market lunch, cake and a Saxon dinner",
    intro:
      "A day of eating and walking: start with a bakery breakfast, taste cheese at Pfunds Molkerei, explore the creative courtyards of Neustadt, lunch on Bautzner Straße and finish with a traditional Saxon dinner near the Frauenkirche. Portions are generous, so share where you can.",
    duration: "Full day, about 1 hour 35 minutes walking",
    distanceKm: 7.3,
    minutes: 95,
    icon: "utensils",
    stops: [
      { place: "Dreißig", note: "Breakfast on the Altmarkt: fresh rolls, pretzels and good coffee before the day begins." },
      { place: "Pfunds Molkerei", note: "Walk or take tram 8 to the famous tiled dairy shop and try a cheese sample or buttermilk." },
      { place: "Kunsthofpassage", note: "Stroll through the courtyards to work up an appetite." },
      { place: "Urbean", note: "Lunch on Bautzner Straße. The brunch plates and cakes are both good." },
      { place: "Kuchen Atelier", note: "Return to the Old Town for afternoon cake. The display changes with the season." },
      { place: "Pulverturm an der Frauenkirche", note: "Dinner in a vaulted Saxon restaurant beside the Frauenkirche. Save room for dumplings or roast." },
    ],
  },
  {
    id: "rainy-day",
    name: "Rainy Day",
    strapline: "Museums, courtyards and covered places",
    intro:
      "When it rains in Dresden, head for the collections. This route strings together the palace, the transport museum, the Old Masters and the Albertinum, with a café stop in the middle and a tram at the end for the Panometer. Almost every step is indoors or under cover.",
    duration: "Whole day, about 1 hour 30 minutes walking and one tram ride",
    distanceKm: 6.7,
    minutes: 87,
    icon: "umbrella",
    stops: [
      { place: "Residenzschloss", note: "Start in the palace. The Green Vault needs a timed ticket, so book ahead or choose the New Green Vault." },
      { place: "Verkehrsmuseum Dresden", note: "Walk around the corner to the transport museum, where trains, cars and planes fill the old Johanneum." },
      { place: "Gemäldegalerie Alte Meister", note: "Continue to the Zwinger for the Old Masters and Raphael’s Sistine Madonna." },
      { place: "Café & Restaurant Alte Meister", note: "Lunch or coffee and cake under cover at Theaterplatz." },
      { place: "Albertinum", note: "Walk to Brühl’s Terrace for modern art and sculpture from Romanticism to today." },
      { place: "Deutsches Hygiene-Museum", note: "A twenty minute walk or a short tram ride brings you to the hands-on museum of the body." },
      { place: "Panometer Dresden", note: "Take tram 1 or 2 towards Reick and finish inside the giant 360 degree panorama in a former gasometer." },
    ],
  },
  {
    id: "sunset-riverside-evening",
    name: "Sunset and Riverside Evening",
    strapline: "Terrace, bridge, riverbank and the dome at dusk",
    intro:
      "A gentle evening that follows the water. Eat early by Theaterplatz, walk the terrace, cross the old bridge and watch the sun go down from the Königsufer. End at the Canaletto frame, when the Frauenkirche and the palace towers glow against the evening sky.",
    duration: "Late afternoon and evening, about 40 minutes walking",
    distanceKm: 2.7,
    minutes: 37,
    icon: "sunset",
    stops: [
      { place: "Italienisches Dörfchen", note: "Have an early dinner or a glass on the terrace between the Semperoper and the river." },
      { place: "Brühl’s Terrace", note: "Walk east along the promenade above the Elbe as the light softens." },
      { place: "Terrassenufer", note: "Drop down to the quay where the paddle steamers tie up." },
      { place: "Augustusbrücke", note: "Cross slowly on foot. The view from the middle is the evening's first big picture." },
      { place: "Königsufer", note: "Sit on the grass opposite the Old Town and watch the towers turn gold, then blue." },
      { place: "Canaletto-Blick", note: "Move to the viewing frame for the last light on the dome of the Frauenkirche." },
    ],
  },
  {
    id: "pillnitz-elbe-castles",
    name: "Day Trip to Pillnitz and the Elbe Castles",
    strapline: "Three castles on the hillside, then the river to Pillnitz",
    intro:
      "A slow half day along the river east of the centre. Start among the three Elbe castles, ride the Schwebebahn and walk the riverside path to the Blaues Wunder and Schillergarten. From Blasewitz, take bus 63 or walk the Elbe path to Schloss Pillnitz, or arrive by ferry or paddle steamer from the river. Allow four to five hours in total.",
    duration: "Half to full day, about 2 hours 20 minutes walking plus bus or boat",
    distanceKm: 10.8,
    minutes: 138,
    icon: "waves",
    stops: [
      { place: "Schloss Albrechtsberg", note: "Start at the largest Elbe castle. The terraces look down through the trees to the river." },
      { place: "Lingnerschloss", note: "Walk five minutes east to the castle terrace with its café and wide river view." },
      { place: "Schloss Eckberg", note: "Continue along the ridge to the turreted castle above the river meadows." },
      { place: "Schwebebahn", note: "Climb aboard the suspended railway for the short trip down the hillside." },
      { place: "Schillergarten", note: "Take the riverside path to Schillerplatz for lunch in the beer garden with a view of the Blaues Wunder." },
      { place: "Blaues Wunder", note: "Walk across the blue lattice bridge or simply admire it from the bank." },
      { place: "Pillnitz Ferry", note: "From Schillerplatz take bus 63 towards Pillnitz, or follow the Elbe path on foot for about 5 km. The F14 ferry meets the palace on the water." },
      { place: "Schloss Pillnitz", note: "Explore the chinoiserie palace, the garden and the old camellia. The water stairs lead straight up from the Elbe." },
    ],
  },
  {
    id: "radebeul-wine-karl-may",
    name: "Radebeul Wine and Karl May",
    strapline: "Vineyards, hillside stairs and the home of Winnetou",
    intro:
      "A relaxed day west of Dresden in Radebeul. Visit Karl May's villa, climb the vineyard stairs, taste wine at Hoflößnitz and walk the slopes to Schloss Wackerbarth. Take S-Bahn S1 to Radebeul Ost or tram 4 to the end of the line, and wear shoes with grip for the vineyards.",
    duration: "Half to full day; route drawn as direct sketches, so take tram or S-Bahn between stops",
    distanceKm: 4.6,
    minutes: 61,
    sketch: true,
    icon: "grape",
    stops: [
      { place: "Karl-May-Museum", note: "Start at Villa Shatterhand, the writer's home, and the log cabin with its Western collection." },
      { place: "Spitzhaustreppe", note: "Walk up through the vineyards to the steep stone stairs. The view from the top reaches across the Elbe valley." },
      { place: "Hoflößnitz", note: "Return to the Renaissance winery for a tasting or a look at the viticulture museum." },
      { place: "Radebeuler Weinberge", note: "Follow the footpath west along the vineyard slopes." },
      { place: "Schloss Wackerbarth", note: "Tour the baroque castle and sparkling wine cellars, or simply sit on the terrace." },
      { place: "Wackerbarth Restaurant & Winery", note: "Finish with a wine-paired lunch or dinner at the castle restaurant. Book ahead at weekends." },
    ],
  },
];
