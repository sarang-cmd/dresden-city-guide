import {
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  ExternalLink,
  Footprints,
  Info,
  Map as MapIcon,
  Navigation,
  X,
} from "lucide-react";
import type { Place, PhotoItem } from "./guide";
import { places } from "./guide";
import { categories } from "./guide";
import { art } from "./art";
import { PhotoGallery, SmartImage, type GalleryItem } from "./Photo";
import { transportMeta, parkingNote, type TransportKey } from "./transport";

export type RouteInfo = {
  kind: "walk" | "itinerary";
  title: string;
  distance: number;
  minutes: number;
  steps: string[];
  direct: boolean;
  fromName?: string;
  toName?: string;
  itineraryId?: string;
};

const priceBand = (n: number) => "€".repeat(Math.max(1, Math.min(3, n)));

export function PlaceCard({
  place,
  saved,
  night,
  onSave,
  onClose,
  onOpenSaved,
  onUseDirections,
}: {
  place: Place;
  saved: boolean;
  night: boolean;
  onSave: (p: Place) => void;
  onClose: () => void;
  onOpenSaved: () => void;
  onUseDirections: (p: Place, as: "from" | "to") => void;
}) {
  const isEvent = place.cat === -4;
  const isStop = place.cat === -3;
  const isFood = place.cat === 4;
  const photos: PhotoItem[] = place.photos || [];
  const catLabel =
    place.cat >= 0
      ? categories[place.cat]
      : isFood
        ? "Food & drink"
        : isEvent
          ? "Event"
          : isStop
            ? "Stop"
            : place.area.split(" · ")[0];
  return (
    <article className="place-card">
      <button className="back place-close" onClick={onClose}>
        <X size={18} /> Close
      </button>
      {photos.length > 0 ? (
        <PhotoGallery photos={photos} name={place.name} night={night} />
      ) : (
        <div className="card-art">
          <img src={art(place.icon, night).src} alt="" />
        </div>
      )}
      <div className="place-head">
        <span className="badge category">{catLabel}</span>
        {place.food && (
          <span className="badge price" title={`Price band ${place.food.price} of 3`}>
            {priceBand(place.food.price)} · {place.food.category}
          </span>
        )}
      </div>
      {!isEvent && <small>{place.area}</small>}
      <h2>{place.name}</h2>
      {place.food && (
        <p className="known-for">
          <b>Known for:</b> {place.food.knownFor}
        </p>
      )}
      {isEvent && (
        <div className="event-detail">
          <b>{place.eventWhen}</b>
          <span>{place.eventVenue}</span>
          <span>
            {place.eventFree === true
              ? "Free entry"
              : place.eventFree === "some"
                ? "Some parts free, some ticketed"
                : "Tickets needed"}
          </span>
        </div>
      )}
      <p>{place.text}</p>
      {place.sights && (
        <>
          <strong>Things to see</strong>
          <p>{place.sights}</p>
          <small>Area from grouped statistical districts</small>
        </>
      )}
      {place.food?.checkFirst && (
        <p className="check-first">
          <Info size={14} /> Opening hours can change in winter or at weekends.
          Check before you go.
        </p>
      )}
      {isEvent && place.eventLink && (
        <a
          className="paper-link event-link"
          href={place.eventLink}
          target="_blank"
          rel="noreferrer"
        >
          Event details <ExternalLink size={13} />
        </a>
      )}
      {place.cat >= 0 && (
        <>
          <button className="primary" onClick={() => onSave(place)}>
            <Bookmark
              size={17}
              fill={saved ? "currentColor" : "none"}
            />
            {saved ? "Remove from saved" : "Save place"}
          </button>
          <div className="card-directions">
            <button
              className="outline-btn small"
              onClick={() => onUseDirections(place, "from")}
            >
              <Navigation size={14} /> Walk from here
            </button>
            <button
              className="outline-btn small"
              onClick={() => onUseDirections(place, "to")}
            >
              <Footprints size={14} /> Walk to here
            </button>
          </div>
        </>
      )}
      {!isEvent && !isStop && (
        <button className="text-link" onClick={onOpenSaved}>
          Saved places ({saved ? "see list" : "open"}) <ArrowRight size={14} />
        </button>
      )}
    </article>
  );
}

export function DirectionsPlanner({
  from,
  to,
  setFrom,
  setTo,
  onSwap,
  onPlan,
  loading,
}: {
  from: string;
  to: string;
  setFrom: (v: string) => void;
  setTo: (v: string) => void;
  onSwap: () => void;
  onPlan: () => void;
  loading: boolean;
}) {
  const sights = places.filter((p) => p.cat !== 4);
  const food = places.filter((p) => p.cat === 4);
  return (
    <section className="planner">
      <h3>
        Directions
        <button onClick={onSwap} title="Swap start and destination">
          <ArrowLeftRight size={13} /> Swap
        </button>
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onPlan();
        }}
      >
        <label>
          <span>From</span>
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            <option value="">Choose a start</option>
            <optgroup label="Sights and landmarks">
              {sights.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Cafés and restaurants">
              {food.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label>
          <span>To</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            <option value="">Choose a destination</option>
            <optgroup label="Sights and landmarks">
              {sights.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Cafés and restaurants">
              {food.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <button className="primary" type="submit" disabled={loading || !from || !to}>
          {loading ? "Finding the way..." : "Show walking route"}
        </button>
      </form>
      <small>
        Walks follow real streets in central Dresden from OpenStreetMap data.
        Outside the central network, a clearly labelled straight-line guide is
        shown instead.
      </small>
    </section>
  );
}

export function RouteSummary({
  info,
  onClose,
  onOpenItinerary,
}: {
  info: RouteInfo;
  onClose: () => void;
  onOpenItinerary?: (id: string) => void;
}) {
  const distance =
    info.distance >= 1000
      ? `${(info.distance / 1000).toFixed(2)} km`
      : `${info.distance} m`;
  return (
    <section className="route-summary paper-inset" aria-live="polite">
      <div className="route-head">
        <div>
          <small>
            {info.kind === "walk"
              ? info.direct
                ? "Route sketch"
                : "Walking directions"
              : "Itinerary route"}
          </small>
          <h3>{info.title}</h3>
        </div>
        <button onClick={onClose} title="Close route">
          <X size={16} />
        </button>
      </div>
      <div className="route-meta">
        <b>{distance}</b>
        <span>
          {info.kind === "walk"
            ? info.direct
              ? "straight-line distance, not a walking route"
              : `about ${info.minutes} min walking`
            : info.direct
              ? "includes direct sketches, so walking time is approximate"
              : `about ${info.minutes} min walking`}
        </span>
      </div>
      {info.direct && info.kind === "walk" && (
        <p className="route-warning">
          <Info size={15} /> <b>Straight-line guide.</b> These two places are
          outside the central walking graph or not joined by footpaths, so this
          is a direct line sketch, not a street route. For a long trip, take a
          tram, S-Bahn or the Elbe ferry instead.
        </p>
      )}
      {info.kind === "itinerary" && (
        <p className="route-note">
          <Info size={14} />
          {info.direct
            ? "Solid parts follow real streets. Dashed parts are direct sketches outside the central walking graph, where a tram, bus, S-Bahn or boat is the better choice."
            : "The whole route follows real streets and footpaths."}
        </p>
      )}
      {info.steps.length > 0 && !(info.kind === "walk" && info.direct) && (
        <ol className="step-list">
          {info.steps.map((s, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      )}
      <div className="route-actions">
        {info.itineraryId && onOpenItinerary && (
          <button
            className="outline-btn small"
            onClick={() => onOpenItinerary(info.itineraryId!)}
          >
            <Footprints size={14} /> Open itinerary
          </button>
        )}
        <button className="text-link" onClick={onClose}>
          Clear route
        </button>
      </div>
    </section>
  );
}

export function GallerySection({
  themes,
  activeTheme,
  setTheme,
  night,
  onOpen,
}: {
  themes: { id: string; label: string; items: GalleryItem[] }[];
  activeTheme: string;
  setTheme: (id: string) => void;
  night: boolean;
  onOpen: (item: GalleryItem) => void;
}) {
  const active = themes.find((t) => t.id === activeTheme) || themes[0];
  return (
    <div className="section gallery-section">
      <small className="eyebrow">Real photographs</small>
      <h2>Photo gallery</h2>
      <p className="section-intro">
        Photographs of real Dresden sights from Wikimedia Commons. Every image
        is credited to its photographer or source, with its licence and file
        name. Click a photo to see it large, read the full credit and jump to
        the place on the map.
      </p>
      <div className="theme-row" role="group" aria-label="Photo themes">
        {themes.map((t) => (
          <button
            key={t.id}
            className={active?.id === t.id ? "current" : ""}
            aria-pressed={active?.id === t.id}
            onClick={() => setTheme(t.id)}
          >
            {t.label} <em>{t.items.length}</em>
          </button>
        ))}
      </div>
      {active && (
        <div className="gallery-grid">
          {active.items.map((item, i) => (
            <button
              key={item.name + item.photo.url + i}
              className="gallery-tile"
              onClick={() => onOpen(item)}
            >
              <SmartImage
                src={item.photo.thumb || item.photo.url}
                alt={`${item.name}: ${item.photo.caption.slice(0, 80)}`}
                icon={item.icon}
                label={item.name}
                night={night}
              />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      )}
      {active && active.items.length === 0 && (
        <p className="empty-note">No verified photos in this theme yet.</p>
      )}
    </div>
  );
}

export function MoveSection({
  transport,
  setTransport,
  onOpenMap,
}: {
  transport: Record<TransportKey, boolean>;
  setTransport: (key: TransportKey, value: boolean) => void;
  onOpenMap: () => void;
}) {
  return (
    <div className="section move-section">
      <small className="eyebrow">Every way through the city</small>
      <h2>How to move</h2>
      <p className="section-intro">
        You do not need a car in Dresden. Trams reach most sights, the S-Bahn
        links the station and airport, and three passenger ferries cross the
        Elbe. Switch any layer on to see it on the map. The map stays
        interactive while you read.
      </p>
      <div className="move-switch-list">
        {transportMeta.map((m) => {
          const on = transport[m.key];
          return (
            <div className="move-switch" key={m.key}>
              <div className="move-text">
                <span
                  className="legend-line"
                  style={{
                    background: m.dash
                      ? `repeating-linear-gradient(90deg, ${m.color} 0 4px, transparent 4px 7px)`
                      : m.color,
                    opacity: on ? 1 : 0.55,
                  }}
                />
                <div>
                  <b>{m.label}</b>
                  <p>{m.blurb}</p>
                </div>
              </div>
              <button
                className="switch"
                role="switch"
                aria-checked={on}
                aria-label={`${m.label} layer`}
                onClick={() => setTransport(m.key, !on)}
              >
                <i />
              </button>
            </div>
          );
        })}
      </div>
      <div className="move-notes">
        <h3>Good to know</h3>
        <p>
          <b>Dresden day pass.</b> A Tageskarte covers trams, buses, most Elbe
          ferries and S-Bahn trains in the city zone for one day. Validate it
          before the first ride. Ferries F14, F16 and F17 accept VVO tickets.
        </p>
        <p>
          <b>Trams and buses.</b> Lines 3, 4, 6, 7, 8, 9 and 11 cross the centre
          and the river. Lines 61 and 62 connect the hills and the eastern
          quarters. The map shows the actual route paths and line numbers at
          the main stops.
        </p>
        <p>
          <b>On two feet or two wheels.</b> The Elbe cycle path runs from
          Radebeul through the city to Pillnitz. Riverside walks between
          Marienbrücke and the Blaues Wunder are flat and easy.
        </p>
        <p>
          <b>By car.</b> {parkingNote}
        </p>
      </div>
      <button className="outline-btn" onClick={onOpenMap}>
        <MapIcon size={16} /> Back to the map
      </button>
    </div>
  );
}
