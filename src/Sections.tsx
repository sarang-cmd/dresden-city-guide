import {
  ArrowLeft,
  ArrowRight,
  Baby,
  BookOpen,
  CalendarDays,
  Clock,
  Coffee,
  Compass,
  Footprints,
  Grape,
  Heart,
  Map as MapIcon,
  Snowflake,
  Star,
  Sunset,
  Umbrella,
  Users,
  Utensils,
  Wallet,
  Waves,
  X,
  Bike,
  Camera,
  Landmark,
  Building2,
  Music,
  Moon,
  User,
  ExternalLink,
  Images,
  TramFront,
} from "lucide-react";
import { itineraries, type Itinerary } from "./itineraries";
import { collections, type Collection } from "./collections";
import { events, type CityEvent } from "./events";

export const collectionIcons: Record<string, typeof Users> = {
  users: Users,
  baby: Baby,
  user: User,
  heart: Heart,
  wallet: Wallet,
  umbrella: Umbrella,
  coffee: Coffee,
  utensils: Utensils,
  camera: Camera,
  bike: Bike,
  music: Music,
  landmark: Landmark,
  building: Building2,
  moon: Moon,
  star: Star,
  compass: Compass,
  book: BookOpen,
  snow: Snowflake,
  sunset: Sunset,
  waves: Waves,
  grape: Grape,
};

export function WelcomeSection({
  onExplore,
  onItineraries,
  onEvents,
  onCollections,
  onGallery,
  onMove,
  onClose,
}: {
  onExplore: () => void;
  onItineraries: () => void;
  onEvents: () => void;
  onCollections: () => void;
  onGallery: () => void;
  onMove: () => void;
  onClose: () => void;
}) {
  return (
    <div className="section welcome-section">
      <button className="section-close" onClick={onClose} title="Close welcome">
        <X size={16} />
      </button>
      <small className="eyebrow">A living city guide</small>
      <h2 className="welcome-title">Dresden, held in hand</h2>
      <p className="welcome-lead">
        This is a map you can keep in your pocket and a guide you can read on
        the tram. Drag the Elbe bend, open a courtyard, find a café on the way
        to the opera, or follow a day that ends by the river.
      </p>
      <p>
        Dresden is a river city with a courtly past and a very present everyday
        life. The Old Town fits into a bend of the Elbe, the New Town begins on
        the far bank, and vineyards, meadows and sandstone hills start a short
        ride away. Come for the domes and courtyards, stay for the cake, the
        trams and the long evening light on the water.
      </p>
      <div className="welcome-actions">
        <button className="primary" onClick={onExplore}>
          <MapIcon size={17} /> Explore the map
        </button>
        <button className="outline-btn" onClick={onItineraries}>
          <Footprints size={17} /> Plan an itinerary
        </button>
        <button className="outline-btn" onClick={onEvents}>
          <CalendarDays size={17} /> What is on in December
        </button>
      </div>

      <div className="season-strip">
        <div className="season-strip-head">
          <span className="live-dot" />
          <b>Open now</b>
          <small>December 2026</small>
        </div>
        <p>
          The Striezelmarkt is on the Altmarkt until 24 December. The
          Mittelalter-Weihnacht in the Stallhof, Advent on the Neumarkt and the
          Augustusmarkt on Hauptstraße are open too. Most markets close on 24
          December in the early afternoon.
        </p>
        <button className="text-link" onClick={onEvents}>
          See all December events <ArrowRight size={14} />
        </button>
      </div>

      <h3>Practical Dresden</h3>
      <div className="tip-list">
        <div className="tip">
          <b>Arriving</b>
          <p>
            Trains reach Dresden Hauptbahnhof and Dresden Mitte. The airport is
            at the north edge of the city. S-Bahn S2 runs from the airport to
            Klotzsche, Neustadt, Mitte and Hauptbahnhof in about twenty minutes.
          </p>
        </div>
        <div className="tip">
          <b>Getting around and the Dresden day pass</b>
          <p>
            Trams, buses and S-Bahn cover the city well. A Dresden day pass
            (Tageskarte) gives unlimited rides for a day on trams, buses, most
            Elbe ferries and S-Bahn trains in the city zone. Buy it at a ticket
            machine or in the VVO app, and validate it before the first ride.
            The Old Town itself is compact and best on foot.
          </p>
        </div>
        <div className="tip">
          <b>Tickets and opening days</b>
          <p>
            Most museums close on Mondays, so plan indoor days for Tuesday to
            Sunday. Book the Green Vault and opera tickets ahead. Carry some
            cash for market stalls, small bakeries and the ferries.
          </p>
        </div>
        <div className="tip">
          <b>Best times to visit</b>
          <p>
            May, June, September and October are mild and good for walking and
            cycling. December belongs to the Christmas markets, with cold
            evenings and early sunsets. Summer brings open-air cinema, concerts
            on the meadows and festivals along the Elbe.
          </p>
        </div>
        <div className="tip">
          <b>December weather</b>
          <p>
            Expect around 0 to 5°C, a mix of rain and snow, and darkness by
            about 4pm. Warm shoes, a hat and gloves make the markets and the
            hill paths comfortable. Many beer gardens close or shorten their
            hours in winter.
          </p>
        </div>
      </div>

      <div className="quick-links">
        <button onClick={onItineraries}>
          <Footprints size={16} />
          <span>
            <b>Itineraries</b>
            <small>Twelve ready-made routes, from one day to a weekend</small>
          </span>
          <ArrowRight size={15} />
        </button>
        <button onClick={onCollections}>
          <Heart size={16} />
          <span>
            <b>Collections</b>
            <small>Who it is for and what you love, with map layers</small>
          </span>
          <ArrowRight size={15} />
        </button>
        <button onClick={onGallery}>
          <Images size={16} />
          <span>
            <b>Photo gallery</b>
            <small>Real photographs of Dresden, grouped by theme</small>
          </span>
          <ArrowRight size={15} />
        </button>
        <button onClick={onMove}>
          <TramFront size={16} />
          <span>
            <b>How to move</b>
            <small>Trams, S-Bahn, ferries, steamers, cycle paths and roads</small>
          </span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function ItinerariesSection({
  activeId,
  setActiveId,
  onOpenPlace,
  onShowItinerary,
  loadingId,
}: {
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  onOpenPlace: (name: string) => void;
  onShowItinerary: (itinerary: Itinerary) => void;
  loadingId: string | null;
}) {
  const active = itineraries.find((it) => it.id === activeId) || null;
  if (active) {
    const Icon = collectionIcons[active.icon] || Footprints;
    let lastDay = "";
    return (
      <div className="section itinerary-detail">
        <button className="back-text" onClick={() => setActiveId(null)}>
          <ArrowLeft size={15} /> All itineraries
        </button>
        <div className="detail-icon">
          <Icon size={19} />
        </div>
        <h2>{active.name}</h2>
        <p className="detail-strap">{active.strapline}</p>
        <p>{active.intro}</p>
        {active.season && <span className="badge seasonal">{active.season}</span>}
        <div className="meta-row">
          <span>
            <Footprints size={15} /> about {active.distanceKm.toFixed(1)} km
          </span>
          {active.sketch ? (
            <span>
              <TramFront size={15} /> direct sketch route
            </span>
          ) : (
            <span>
              <Clock size={15} /> about {active.minutes} min walking
            </span>
          )}
        </div>
        <small className="duration-note">{active.duration}</small>
        <button
          className="primary"
          onClick={() => onShowItinerary(active)}
          disabled={loadingId === active.id}
        >
          {loadingId === active.id ? (
            "Finding streets and drawing the route..."
          ) : (
            <>
              <MapIcon size={17} /> Draw route on the map
            </>
          )}
        </button>
        <h3>Stops in order</h3>
        <ol className="stop-list">
          {active.stops.map((s, i) => {
            const showDay = s.day && s.day !== lastDay;
            if (s.day) lastDay = s.day;
            return (
              <li key={i}>
                {showDay && <div className="day-label">{s.day}</div>}
                <div className="stop-row">
                  <span className="stop-num">{i + 1}</span>
                  <div>
                    <button
                      className="stop-place"
                      onClick={() => onOpenPlace(s.place)}
                    >
                      {s.place}
                    </button>
                    <p>{s.note}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }
  return (
    <div className="section">
      <small className="eyebrow">Ready-made routes</small>
      <h2>Itineraries</h2>
      <p className="section-intro">
        Twelve days out, written for different moods and seasons. Open one to
        read the stops, then draw the whole route on the map with walking
        distance and time. Routes outside the central street graph are shown
        as direct sketches and labelled.
      </p>
      <div className="card-list">
        {itineraries.map((it) => {
          const Icon = collectionIcons[it.icon] || Footprints;
          return (
            <article className="list-card" key={it.id}>
              <div className="list-card-head">
                <span className="card-icon">
                  <Icon size={18} />
                </span>
                <div>
                  <h3>{it.name}</h3>
                  <p className="list-strap">{it.strapline}</p>
                </div>
              </div>
              <div className="card-meta">
                <span>
                  <Footprints size={13} /> {it.distanceKm.toFixed(1)} km
                </span>
                {it.sketch ? (
                  <span>
                    <TramFront size={13} /> direct sketches; take tram or S-Bahn
                  </span>
                ) : (
                  <span>
                    <Clock size={13} /> {it.minutes} min walking
                  </span>
                )}
              </div>
              {it.season && <span className="badge seasonal">{it.season}</span>}
              <button
                className="outline-btn small"
                onClick={() => setActiveId(it.id)}
              >
                Open route <ArrowRight size={14} />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function CollectionsSection({
  openId,
  setOpenId,
  onOpenPlace,
  onShowCollection,
  activeCollectionId,
}: {
  openId: string | null;
  setOpenId: (id: string | null) => void;
  onOpenPlace: (name: string) => void;
  onShowCollection: (collection: Collection) => void;
  activeCollectionId: string | null;
}) {
  const groups: { key: "who" | "love"; title: string; note: string }[] = [
    {
      key: "who",
      title: "Who it is for",
      note: "Choose by company and mood.",
    },
    {
      key: "love",
      title: "What you love",
      note: "Choose by passion, from coffee to architecture.",
    },
  ];
  return (
    <div className="section">
      <small className="eyebrow">Curated lists</small>
      <h2>Collections</h2>
      <p className="section-intro">
        Short lists of real places on the map. Open a collection to see why
        each place belongs, or highlight the whole list as a map layer.
      </p>
      {groups.map((g) => (
        <div key={g.key} className="collection-group">
          <h3>{g.title}</h3>
          <p className="group-note">{g.note}</p>
          <div className="collection-cards">
            {collections
              .filter((c) => c.group === g.key)
              .map((c) => {
                const Icon = collectionIcons[c.icon] || Star;
                const open = openId === c.id;
                const onMap = activeCollectionId === c.id;
                return (
                  <div
                    className={`collection-card ${open ? "expanded" : ""}`}
                    key={c.id}
                  >
                    <button
                      className="collection-head"
                      onClick={() => setOpenId(open ? null : c.id)}
                      aria-expanded={open}
                    >
                      <span className="card-icon">
                        <Icon size={17} />
                      </span>
                      <span className="collection-title">
                        <b>{c.name}</b>
                        <small>{c.strapline}</small>
                      </span>
                      <em>{c.places.length}</em>
                      <ArrowRight
                        size={15}
                        className={open ? "rotated" : ""}
                      />
                    </button>
                    {open && (
                      <div className="collection-body">
                        <ol className="why-list">
                          {c.places.map((x) => (
                            <li key={x.name}>
                              <button onClick={() => onOpenPlace(x.name)}>
                                {x.name}
                              </button>
                              <p>{x.why}</p>
                            </li>
                          ))}
                        </ol>
                        <button
                          className="primary"
                          onClick={() => onShowCollection(c)}
                        >
                          <MapIcon size={16} />
                          {onMap
                            ? "Collection is on the map. Show again"
                            : "Show collection on the map"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const monthShort = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function EventsSection({
  month,
  setMonth,
  onShowEvent,
  onClearHighlight,
  onShowAllEventsLayer,
}: {
  month: number | null;
  setMonth: (month: number | null) => void;
  onShowEvent: (event: CityEvent) => void;
  onClearHighlight: () => void;
  onShowAllEventsLayer: () => void;
}) {
  const visible =
    month === null
      ? events
      : events.filter((e) => e.months.includes(month));
  const sorted = [...visible].sort(
    (a, b) => Number(!!b.current) - Number(!!a.current) || a.months[0] - b.months[0],
  );
  return (
    <div className="section events-section">
      <small className="eyebrow">Through the year</small>
      <h2>Events and markets</h2>
      <p className="section-intro">
        December 2026 comes first, because the markets are open now. Dates are
        confirmed for 2026 and 2027 where an official source was found. Annual
        dates shift from year to year, so check before you book. The map shows
        events for the month you choose below.
      </p>
      <div className="month-row" role="group" aria-label="Filter events by month">
        <button
          className={month === null ? "current" : ""}
          aria-pressed={month === null}
          onClick={() => setMonth(null)}
        >
          All
        </button>
        {monthShort.map((m, i) => (
          <button
            key={m}
            className={month === i + 1 ? "current" : ""}
            aria-pressed={month === i + 1}
            onClick={() => {
              setMonth(i + 1);
              onClearHighlight();
            }}
          >
            {m}
            {(i + 1 === 12 || events.some((e) => e.current && e.months.includes(i + 1))) &&
              i + 1 === 12 && <i className="month-dot" />}
          </button>
        ))}
      </div>
      <div className="events-toolbar">
        <span>
          {month === null ? "All months" : monthNames[month - 1]}
          {month === 12 ? " 2026 · now" : ""} · {sorted.length} events
        </span>
        <button className="text-link" onClick={onShowAllEventsLayer}>
          Show these on the map <ArrowRight size={13} />
        </button>
      </div>
      {sorted.length === 0 && (
        <p className="empty-note">
          No fixed event in this month yet. Choose another month or All.
        </p>
      )}
      <div className="card-list">
        {sorted.map((e) => (
          <article className={`event-card ${e.current ? "current" : ""}`} key={e.id}>
            <div className="event-top">
              {e.current ? (
                <span className="badge live">
                  <i className="live-dot" /> Open now
                </span>
              ) : (
                <span className="badge">
                  {e.months.map((m) => monthShort[m - 1]).join(" / ")}
                </span>
              )}
              <span className="event-free">
                {e.free === true
                  ? "Free"
                  : e.free === "some"
                    ? "Some free"
                    : "Tickets"}
              </span>
            </div>
            <h3>{e.name}</h3>
            <p className="event-when">{e.when}</p>
            <p className="event-venue">{e.venue}</p>
            {e.dateNote && <p className="event-note">{e.dateNote}</p>}
            <p>{e.text}</p>
            <div className="event-actions">
              {e.lat !== undefined && e.lng !== undefined && (
                <button className="outline-btn small" onClick={() => onShowEvent(e)}>
                  <MapIcon size={14} /> Show on map
                </button>
              )}
              {e.link && (
                <a
                  className="paper-link"
                  href={e.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  More details <ExternalLink size={13} />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
