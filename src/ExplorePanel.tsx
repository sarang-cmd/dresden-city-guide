import { useState } from "react";
import {
  Baby,
  Binoculars,
  Bookmark,
  Building2,
  CalendarDays,
  Castle,
  Check,
  ChevronDown,
  Church,
  Compass,
  Footprints,
  Landmark,
  Map as MapIcon,
  MapPin,
  Pause,
  Play,
  Trash2,
  TramFront,
  Trees,
  Utensils,
  Waves,
} from "lucide-react";
import {
  categories,
  places,
  type Place,
} from "./guide";
import type { Settings } from "./map";
import { transportMeta, parkingNote, type TransportKey } from "./transport";
import { DirectionsPlanner, RouteSummary, type RouteInfo } from "./Extras";

const categoryIcons = [
  Landmark,
  Building2,
  Trees,
  Waves,
  Utensils,
  Binoculars,
  Church,
  Castle,
  Baby,
  Compass,
];
const categoryColors = [
  "#ac4f33",
  "#775891",
  "#497647",
  "#397f9b",
  "#ae7434",
  "#5e698b",
  "#9a4f60",
  "#a36a2f",
  "#4f8a83",
  "#65725c",
];
const baseLayerIcons = [MapPin, TramFront, MapIcon, Waves];

export function ExplorePanel({
  settings,
  patch,
  savedTab,
  setSavedTab,
  routeInfo,
  onClearRoute,
  onOpenItinerary,
  dirFrom,
  dirTo,
  setDirFrom,
  setDirTo,
  onSwapDir,
  onPlan,
  routeLoading,
  onFitSaved,
  onOpenSavedPlace,
  eventCount,
  onClearHighlight,
}: {
  settings: Settings;
  patch: (s: Partial<Settings>) => void;
  savedTab: boolean;
  setSavedTab: (v: boolean) => void;
  routeInfo: RouteInfo | null;
  onClearRoute: () => void;
  onOpenItinerary: (id: string) => void;
  dirFrom: string;
  dirTo: string;
  setDirFrom: (v: string) => void;
  setDirTo: (v: string) => void;
  onSwapDir: () => void;
  onPlan: () => void;
  routeLoading: boolean;
  onFitSaved: () => void;
  onOpenSavedPlace: (p: Place) => void;
  eventCount: number;
  onClearHighlight: () => void;
}) {
  const [modesOpen, setModesOpen] = useState(false);
  const [moveOpen, setMoveOpen] = useState(true);
  const { saved, layers, modes, filter, transport, foodLayer, eventsOn, eventMonth, highlight, motion } = settings;
  const distance = saved.reduce(
    (d, p, i) =>
      i
        ? d +
          Math.hypot(p.pos[0] - saved[i - 1].pos[0], p.pos[1] - saved[i - 1].pos[1]) *
            0.375
        : 0,
    0,
  );
  const toggleLayer = (i: number) =>
    patch({ layers: layers.map((v, j) => (j === i ? !v : v)) });
  const toggleTransport = (key: TransportKey) =>
    patch({ transport: { ...transport, [key]: !transport[key] } });
  const onCount = Object.values(transport).filter(Boolean).length;
  return (
    <>
      <nav>
        {["Explore", "Saved"].map((s, i) => (
          <button
            key={s}
            className={+savedTab === i ? "current" : ""}
            onClick={() => setSavedTab(!!i)}
          >
            {i ? <Bookmark /> : <Compass />}
            {s}
            {!!i && <em>{saved.length}</em>}
          </button>
        ))}
      </nav>
      {savedTab ? (
        <section className="saved">
          {!saved.length ? (
            <>
              <Bookmark size={36} />
              <h2>Your saved places</h2>
              <p>
                Choose a place on the map or in a guide and bookmark it to start
                a walking list.
              </p>
              <button className="primary" onClick={() => setSavedTab(false)}>
                Explore Dresden
              </button>
            </>
          ) : (
            <>
              <h3>Walking sketch</h3>
              {distance > 0 && (
                <p>
                  <Footprints size={16} /> {(distance / 1000).toFixed(2)} km ·
                  about {Math.ceil(distance / 76)} min
                  <small>Straight-line estimate, not directions</small>
                </p>
              )}
              {saved.map((p, i) => (
                <div className="saved-row" key={p.name + i}>
                  <button onClick={() => onOpenSavedPlace(p)}>
                    <b>{i + 1}</b>
                    {p.name}
                  </button>
                  <button
                    title="Remove place"
                    onClick={() =>
                      patch({ saved: saved.filter((v) => v !== p) })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button onClick={onFitSaved} className="primary">
                Show on map
              </button>
            </>
          )}
        </section>
      ) : (
        <>
          {highlight && (
            <div className="active-collection paper-inset">
              <div>
                <small>Collection on the map</small>
                <b>{highlight.name}</b>
                <span>{highlight.names.length} places highlighted</span>
              </div>
              <button onClick={onClearHighlight} title="Clear collection">
                Clear
              </button>
            </div>
          )}
          {routeInfo && (
            <RouteSummary
              info={routeInfo}
              onClose={onClearRoute}
              onOpenItinerary={onOpenItinerary}
            />
          )}
          <section className="categories">
            <h3>
              Categories{" "}
              {filter >= 0 && (
                <button
                  onClick={() => patch({ filter: -1, highlight: null })}
                >
                  Show all
                </button>
              )}
            </h3>
            <div>
              {categories.map((name, i) => {
                const Icon = categoryIcons[i];
                return (
                  <button
                    key={name}
                    aria-pressed={filter === i}
                    onClick={() =>
                      patch({
                        filter: filter === i ? -1 : i,
                        layers: [true, ...layers.slice(1)],
                        foodLayer: i === 4 ? true : foodLayer,
                        highlight: null,
                      })
                    }
                  >
                    <Icon size={17} color={categoryColors[i]} />
                    {name}
                    <span>{places.filter((p) => p.cat === i).length}</span>
                  </button>
                );
              })}
            </div>
          </section>
          {filter === 4 && (
            <section className="food-guide">
              <h3>Cafés and restaurants by area</h3>
              {[
                "Altstadt & Neumarkt",
                "Theaterplatz & Zwinger",
                "Neustadt",
                "River banks",
                "Radebeul",
              ].map((group) => {
                const items = places.filter(
                  (p) => p.cat === 4 && p.food?.group === group,
                );
                if (!items.length) return null;
                return (
                  <div className="food-group" key={group}>
                    <h4>
                      {group} <em>{items.length}</em>
                    </h4>
                    {items.map((p) => (
                      <button
                        className="food-row"
                        key={p.name}
                        onClick={() => onOpenSavedPlace(p)}
                      >
                        <span>
                          <b>{p.name}</b>
                          <small>
                            {"€".repeat(Math.max(1, Math.min(3, p.food!.price)))} ·{" "}
                            {p.food!.category}
                          </small>
                          <p>{p.food!.knownFor}</p>
                        </span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </section>
          )}
          <DirectionsPlanner
            from={dirFrom}
            to={dirTo}
            setFrom={setDirFrom}
            setTo={setDirTo}
            onSwap={onSwapDir}
            onPlan={onPlan}
            loading={routeLoading}
          />
          <section className="layers">
            <h3>
              Map layers{" "}
              <button
                className="motion"
                onClick={() => patch({ motion: !motion })}
                title={motion ? "Reduce motion" : "Enable motion"}
              >
                {motion ? <Pause size={12} /> : <Play size={12} />} Motion{" "}
                {motion ? "on" : "off"}
              </button>
            </h3>
            {[
              ["Landmarks & sights", 0],
              ["Transit overview", 1],
              ["Districts", 2],
              ["Elbe & boat landings", 3],
            ].map(([label, idx]) => {
              const i = idx as number;
              const Icon = baseLayerIcons[i];
              return (
                <div key={label as string}>
                  <div className="layer">
                    <button
                      onClick={() =>
                        i === 1 ? setModesOpen(!modesOpen) : toggleLayer(i)
                      }
                    >
                      <Icon />
                      {label as string}
                      {i === 1 && (
                        <ChevronDown
                          size={14}
                          style={{
                            transform: modesOpen ? "rotate(180deg)" : "",
                          }}
                        />
                      )}
                    </button>
                    <button
                      className="switch"
                      role="switch"
                      aria-checked={layers[i]}
                      aria-label={label as string}
                      onClick={() => toggleLayer(i)}
                    >
                      <i />
                    </button>
                  </div>
                  {i === 1 && modesOpen && (
                    <div className="modes">
                      <small>Curated routes · simulated motion</small>
                      {["Tram", "S-Bahn", "Bus"].map((mode, j) => (
                        <button
                          key={mode}
                          aria-pressed={modes[j] && layers[1]}
                          onClick={() =>
                            patch({
                              layers: layers.map((v, k) =>
                                k === 1 ? true : v,
                              ),
                              modes: modes.map((v, k) =>
                                k === j ? !v || !layers[1] : v,
                              ),
                            })
                          }
                        >
                          <i
                            style={{
                              background: ["#bf5841", "#41754f", "#3778a7"][j],
                            }}
                          />
                          {mode}
                          {layers[1] && modes[j] && <Check size={14} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="layer">
              {(() => {
                const toggleFood = () =>
                  patch({
                    foodLayer: !foodLayer,
                    layers: [true, ...layers.slice(1)],
                    ...(filter === 4 ? { filter: -1 } : {}),
                  });
                return (
                  <>
                    <button onClick={toggleFood}>
                      <Utensils />
                      Food & drink places
                    </button>
                    <button
                      className="switch"
                      role="switch"
                      aria-checked={foodLayer}
                      aria-label="Food and drink places"
                      onClick={toggleFood}
                    >
                      <i />
                    </button>
                  </>
                );
              })()}
            </div>
            <div className="layer">
              <button onClick={() => patch({ eventsOn: !eventsOn })}>
                <CalendarDays />
                Events & markets
                <span className="layer-badge">
                  {eventMonth === null ? "All" : `${eventCount} pins`}
                </span>
              </button>
              <button
                className="switch"
                role="switch"
                aria-checked={eventsOn}
                aria-label="Events and markets"
                onClick={() => patch({ eventsOn: !eventsOn })}
              >
                <i />
              </button>
            </div>

            <button
              className="group-toggle"
              onClick={() => setMoveOpen(!moveOpen)}
              aria-expanded={moveOpen}
            >
              <TramFront size={16} />
              <span>
                <b>How to move</b>
                <small>Trams, S-Bahn, ferries, lifts, steamers, cycle path, roads</small>
              </span>
              <em>{onCount} on</em>
              <ChevronDown
                size={15}
                style={{ transform: moveOpen ? "rotate(180deg)" : "" }}
              />
            </button>
            {moveOpen && (
              <div className="howto-list">
                {transportMeta.map((m) => (
                  <div className="transport-row" key={m.key}>
                    <button
                      className="transport-main"
                      onClick={() => toggleTransport(m.key)}
                    >
                      <i
                        className="legend-line"
                        style={{
                          background: m.dash
                            ? `repeating-linear-gradient(90deg, ${m.color} 0 4px, transparent 4px 7px)`
                            : m.color,
                        }}
                      />
                      <span>
                        <b>{m.label}</b>
                        <small>{m.blurb}</small>
                      </span>
                    </button>
                    <button
                      className="switch"
                      role="switch"
                      aria-checked={transport[m.key]}
                      aria-label={m.label}
                      onClick={() => toggleTransport(m.key)}
                    >
                      <i />
                    </button>
                  </div>
                ))}
                {transport.roads && (
                  <p className="parking-note">{parkingNote}</p>
                )}
                <small className="layer-note">
                  Rail, tram and bus routes use OpenStreetMap geometry. Ferries
                  and lifts are shown as short schematic links.
                </small>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
