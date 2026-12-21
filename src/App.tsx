import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  CalendarDays,
  Heart,
  Home,
  Images,
  Info,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Route,
  Search,
  Sun,
  TramFront,
  X,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Navigation,
} from "lucide-react";
import { flushSync } from "react-dom";
import {
  Atlas,
  type Settings,
  type RouteOverlay,
} from "./map";
import {
  index,
  places,
  categories,
  presets,
  preset,
  project,
  eventPlaces,
  type Place,
  type XY,
} from "./guide";
import { events, type CityEvent } from "./events";
import { type Itinerary } from "./itineraries";
import { type Collection } from "./collections";
import { walkRoute } from "./routing";
import type { TransportKey } from "./transport";
import skyline from "./skyline.jpg";
import { GalleryLightbox, type GalleryItem } from "./Photo";
import {
  WelcomeSection,
  ItinerariesSection,
  CollectionsSection,
  EventsSection,
} from "./Sections";
import {
  PlaceCard,
  GallerySection,
  MoveSection,
  type RouteInfo,
} from "./Extras";
import { ExplorePanel } from "./ExplorePanel";

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ß/g, "ss")
    .replace(/[’']/g, "")
    .replace(/([aou])e/g, "$1");
const key = "dresden-atlas-saved-v1";

const defaultTransport: Record<TransportKey, boolean> = {
  trams: false,
  sbahn: false,
  regional: false,
  ferries: false,
  lifts: false,
  steamers: false,
  cycle: false,
  roads: false,
};

const initial: Settings = {
  night: false,
  motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  layers: [true, true, true, true],
  modes: [true, true, true],
  filter: -1,
  saved: [],
  selected: null,
  location: null,
  transport: { ...defaultTransport },
  foodLayer: true,
  eventsOn: true,
  eventMonth: 12,
  route: null,
  highlight: null,
};

function load() {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]")
      .map((n: string) => index.find((p) => p.name === n))
      .filter(Boolean) as Place[];
  } catch {
    return [];
  }
}
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="clock">
      <i />
      Dresden{" "}
      <b>
        {now.toLocaleTimeString("en-GB", {
          timeZone: "Europe/Berlin",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </b>
    </span>
  );
}

type SiteSection =
  | "map"
  | "welcome"
  | "itineraries"
  | "collections"
  | "events"
  | "gallery"
  | "move";

const navItems: {
  id: SiteSection;
  label: string;
  Icon: typeof MapIcon;
}[] = [
  { id: "map", label: "Map", Icon: MapIcon },
  { id: "welcome", label: "Welcome", Icon: Home },
  { id: "itineraries", label: "Itineraries", Icon: Route },
  { id: "collections", label: "Collections", Icon: Heart },
  { id: "events", label: "Events", Icon: CalendarDays },
  { id: "gallery", label: "Gallery", Icon: Images },
  { id: "move", label: "How to move", Icon: TramFront },
];

const themeDefs = [
  { id: "skyline", label: "Skyline and river" },
  { id: "churches", label: "Churches" },
  { id: "palaces", label: "Palaces and museums" },
  { id: "bridges", label: "Bridges and water" },
  { id: "parks", label: "Parks and gardens" },
  { id: "night", label: "After dark" },
];
const skylineNames = new Set([
  "Frauenkirche",
  "Brühl’s Terrace",
  "Canaletto-Blick",
  "Königsufer",
  "Hausmannsturm",
  "Palaisgarten",
  "Radebeuler Weinberge",
  "Elbwiesen",
]);
const bridgeNames = new Set([
  "Augustusbrücke",
  "Blaues Wunder",
  "Marienbrücke",
  "Carolabrücke",
  "Albertbrücke",
  "Terrassenufer",
  "Pillnitz Ferry",
]);
function buildGalleryThemes() {
  const buckets = new Map<string, GalleryItem[]>(
    themeDefs.map((t) => [t.id, []]),
  );
  for (const p of places) {
    if (!p.photos?.length) continue;
    for (const photo of p.photos) {
      const text = `${photo.file} ${photo.caption}`.toLowerCase();
      let id: string;
      if (/nacht|night|abend|evening|dusk|dämmerung|illuminat|beleuchtet|beleuchtung|after dark/.test(text)) {
        id = "night";
      } else if (skylineNames.has(p.name)) {
        id = "skyline";
      } else if (p.cat === 6) {
        id = "churches";
      } else if (bridgeNames.has(p.name)) {
        id = "bridges";
      } else if (p.cat === 2 || p.cat === 8) {
        id = "parks";
      } else {
        id = "palaces";
      }
      const label = themeDefs.find((t) => t.id === id)!.label;
      buckets.get(id)!.push({ name: p.name, theme: label, photo, icon: p.icon });
    }
  }
  return themeDefs.map((t) => ({
    id: t.id,
    label: t.label,
    items: buckets.get(t.id)!,
  }));
}
const galleryThemes = buildGalleryThemes();

function kindLabel(p: Place) {
  return p.cat === -1
    ? "District"
    : p.cat === -2
      ? "Street"
      : p.cat === -3
        ? "Transit stop"
        : p.cat === -4
          ? "Event"
          : categories[p.cat];
}

function App() {
  const [settings, set] = useState<Settings>(() => ({
    ...initial,
    layers: [...initial.layers],
    modes: [...initial.modes],
    transport: { ...initial.transport },
    saved: load(),
  }));
  const {
    night,
    motion,
    saved,
    selected,
    transport,
    eventMonth,
    highlight,
  } = settings;
  const patch = (s: Partial<Settings>) => set((v) => ({ ...v, ...s }));
  const [site, setSite] = useState<SiteSection>("welcome");
  const [active, activate] = useState(0);
  const [savedTab, tab] = useState(false);
  const [collapsed, collapse] = useState(innerWidth < 760);
  const [query, search] = useState("");
  const [cursor, setCursor] = useState(0);
  const [message, say] = useState("");
  const [info, showInfo] = useState(false);
  const [status, setStatus] = useState("");
  const [activeItinerary, setActiveItinerary] = useState<string | null>(null);
  const [openCollection, setOpenCollection] = useState<string | null>(null);
  const [galleryTheme, setGalleryTheme] = useState(
    galleryThemes.find((t) => t.items.length)?.id || "skyline",
  );
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [dirFrom, setDirFrom] = useState("Frauenkirche");
  const [dirTo, setDirTo] = useState("Semperoper");
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [routeLoading, setRouteLoading] = useState<string | null>(null);
  const base = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Atlas | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, XY>());
  const dragged = useRef(false);
  const timer = useRef(0);
  const widePanel = site !== "map" && !collapsed;

  const notify = (text: string) => {
    say(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => say(""), 3800);
  };
  const term = normalize(query.trim());
  const rank = (p: Place) =>
    (normalize(p.name) === term ? 3 : normalize(p.name).startsWith(term) ? 2 : 1) *
      10 +
    (p.cat === -2 ? 0 : p.cat === -1 ? 1 : 2);
  const results = term
    ? index
        .filter((p) => normalize(p.name + " " + (p.alias || "")).includes(term))
        .sort((a, b) => rank(b) - rank(a))
        .slice(0, 9)
    : [];
  const clear = () => {
    search("");
    setCursor(0);
    input.current?.blur();
  };
  const topPanel = () => scroll.current?.scrollTo(0, 0);

  useEffect(() => {
    const atlas = (engine.current = new Atlas(
      base.current!,
      overlay.current!,
      settings,
      setStatus,
    ));
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      atlas.zoom(
        Math.exp(
          -Math.max(
            -280,
            Math.min(280, e.deltaY * (e.deltaMode === 1 ? 16 : 1)),
          ) * 0.0028,
        ),
        e.clientX,
        e.clientY,
      );
      activate(-1);
    };
    const el = base.current!;
    el.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("resize", atlas.resize);
    return () => {
      atlas.destroy();
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("resize", atlas.resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => engine.current?.update(settings), [settings]);
  useEffect(() => {
    engine.current?.setWide(widePanel);
  }, [widePanel]);
  useEffect(() => {
    topPanel();
  }, [selected, site, activeItinerary]);

  function choose(p: Place) {
    engine.current?.highlight(null);
    const extra: Partial<Settings> = { selected: p };
    if (p.cat >= 0) extra.layers = [true, ...settings.layers.slice(1)];
    if (p.cat === 4) extra.foodLayer = true;
    if (highlight && p.cat >= 0 && !highlight.names.includes(p.name))
      extra.highlight = null;
    if (p.eventId) {
      const meta = events.find((e) => e.id === p.eventId);
      extra.eventsOn = true;
      if (eventMonth !== null && meta && !meta.months.includes(eventMonth))
        extra.eventMonth = null;
    }
    const [x, y] = p.pos;
    const targetZ =
      p.zoom ??
      (p.cat === -1
        ? 0.23
        : p.cat === -2
          ? 0.45
          : Math.max(0.34, engine.current?.view.z ?? 0.34));
    engine.current?.fly({ x, y, z: targetZ });
    patch(extra);
    activate(-1);
    clear();
    showInfo(false);
    collapse(false);
    tab(false);
    topPanel();
  }
  function openPlaceByName(name: string) {
    const p = places.find((x) => x.name === name);
    if (p) choose(p);
    else notify("Place not found in the local guide");
  }
  function goSection(s: SiteSection) {
    patch({ selected: null, highlight: null });
    showInfo(false);
    setSite(s);
    collapse(false);
    if (s === "itineraries") setActiveItinerary(null);
    if (s === "collections") setOpenCollection(null);
    clear();
  }
  function view(i: number) {
    engine.current?.highlight(null);
    engine.current?.fly(preset(i));
    activate(i);
    patch({ selected: null, highlight: null, route: null });
    setRouteInfo(null);
    setSite("map");
    tab(false);
    clear();
    if (innerWidth < 760) collapse(true);
  }
  function reset() {
    engine.current?.stop();
    engine.current?.highlight(null);
    engine.current?.setWide(false);
    engine.current?.fly(preset(0));
    set({
      ...initial,
      layers: [...initial.layers],
      modes: [...initial.modes],
      transport: { ...initial.transport },
      saved,
    });
    setSite("map");
    activate(0);
    tab(false);
    showInfo(false);
    clear();
    setActiveItinerary(null);
    setOpenCollection(null);
    setGalleryTheme(galleryThemes.find((t) => t.items.length)?.id || "skyline");
    setLightbox(null);
    setDirFrom("Frauenkirche");
    setDirTo("Semperoper");
    setRouteInfo(null);
    setRouteLoading(null);
    collapse(innerWidth < 760);
    say("");
    topPanel();
  }
  function save(p: Place) {
    if (p.cat < 0) return;
    const next = saved.includes(p)
      ? saved.filter((v) => v !== p)
      : [...saved, p];
    patch({ saved: next });
    try {
      localStorage.setItem(key, JSON.stringify(next.map((v) => v.name)));
    } catch {
      notify("Saved for this session only");
    }
  }
  function locate() {
    const denied = () => {
      view(0);
      setSite("map");
      notify("Location unavailable · showing Old Town");
    };
    if (!navigator.geolocation) return denied();
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const [x, y] = project(coords.longitude, coords.latitude);
        if (Math.abs(x) > 24000 || y < -33000 || y > 20000) {
          view(0);
          setSite("map");
          notify("Outside Dresden · showing Old Town");
          return;
        }
        engine.current?.fly({ x, y, z: 0.29 });
        patch({ location: [x, y], selected: null, highlight: null });
        setSite("map");
        activate(-1);
      },
      denied,
      { timeout: 8000 },
    );
  }
  function zoom(f: number) {
    engine.current?.zoom(f, undefined, undefined, true);
    activate(-1);
  }
  function fitSaved() {
    if (!saved.length) return;
    engine.current?.fitPoints(saved.map((p) => p.pos), 0.35);
    tab(false);
    activate(-1);
    if (innerWidth < 760) collapse(true);
  }
  async function planWalk() {
    const from = places.find((p) => p.name === dirFrom);
    const to = places.find((p) => p.name === dirTo);
    if (!from || !to) {
      notify("Choose a start and a destination");
      return;
    }
    if (from.name === to.name) {
      notify("Choose two different places");
      return;
    }
    setRouteLoading("walk");
    engine.current?.setWide(false);
    flushSync(() => {
      setSite("map");
      tab(false);
      setActiveItinerary(null);
    });
    patch({
      selected: null,
      highlight: null,
      filter: -1,
      layers: [true, ...settings.layers.slice(1)],
      foodLayer: true,
    });
    topPanel();
    try {
      const res = await walkRoute(from.pos, to.pos, from.name, to.name);
      const nextRoute: RouteOverlay = {
        kind: "walk",
        points: res.points,
        direct: res.direct,
        stopPoints: [
          { name: from.name, pos: from.pos },
          { name: to.name, pos: to.pos },
        ],
        title: `${from.name} to ${to.name}`,
      };
      patch({ route: nextRoute, selected: null });
      setRouteInfo({
        kind: "walk",
        title: `${from.name} to ${to.name}`,
        distance: Math.round(res.distance),
        minutes: res.minutes,
        steps: res.steps,
        direct: res.direct,
        fromName: from.name,
        toName: to.name,
      });
      engine.current?.fitPoints(res.points, 0.4);
      activate(-1);
      if (innerWidth < 760) collapse(true);
      if (res.direct) notify("Straight-line guide shown · outside the central walking graph");
    } catch {
      notify("Could not build the walking route. Try another pair.");
    }
    setRouteLoading(null);
  }
  function clearRoute() {
    patch({ route: null });
    setRouteInfo(null);
  }
  function useForDirections(p: Place, as: "from" | "to") {
    if (as === "from") setDirFrom(p.name);
    else setDirTo(p.name);
    patch({ selected: null, route: null });
    setRouteInfo(null);
    tab(false);
    setSite("map");
    collapse(false);
    topPanel();
    notify(
      as === "from"
        ? `${p.name} is the start. Choose a destination.`
        : `${p.name} is the destination. Choose a start.`,
    );
  }
  async function showItinerary(it: Itinerary) {
    setRouteLoading(it.id);
    setActiveItinerary(it.id);
    flushSync(() => {
      setSite("map");
      tab(false);
    });
    patch({
      selected: null,
      highlight: null,
      filter: -1,
      layers: [true, ...settings.layers.slice(1)],
      foodLayer: true,
    });
    topPanel();
    try {
      const stops = it.stops
        .map((s) => places.find((p) => p.name === s.place))
        .filter(Boolean) as Place[];
      const parts: { points: XY[]; direct: boolean }[] = [];
      let total = 0,
        mins = 0,
        anyDirect = false;
      const all: XY[] = [];
      for (let i = 1; i < stops.length; i++) {
        const a = stops[i - 1],
          b = stops[i];
        const res = await walkRoute(a.pos, b.pos, a.name, b.name);
        parts.push({ points: res.points, direct: res.direct });
        total += res.distance;
        mins += res.minutes;
        anyDirect = anyDirect || res.direct;
        if (i === 1) all.push(...res.points);
        else all.push(...res.points.slice(1));
      }
      const nextRoute: RouteOverlay = {
        kind: "itinerary",
        points: all,
        parts,
        direct: anyDirect,
        stopPoints: stops.map((s) => ({ name: s.name, pos: s.pos })),
        title: it.name,
      };
      patch({ route: nextRoute, selected: null });
      setRouteInfo({
        kind: "itinerary",
        title: it.name,
        distance: Math.round(total),
        minutes: mins,
        steps: [],
        direct: anyDirect,
        fromName: stops[0]?.name,
        toName: stops[stops.length - 1]?.name,
        itineraryId: it.id,
      });
      engine.current?.fitPoints(all, 0.36);
      activate(-1);
      if (innerWidth < 760) collapse(true);
      notify(
        anyDirect
          ? "Route drawn · dashed parts are direct sketches"
          : "Route drawn on real streets",
      );
    } catch {
      notify("Could not build this itinerary. Try again.");
    }
    setRouteLoading(null);
  }
  function showCollection(c: Collection) {
    const ps = c.places
      .map((x) => places.find((p) => p.name === x.name))
      .filter(Boolean) as Place[];
    if (!ps.length) return;
    engine.current?.setWide(false);
    flushSync(() => {
      setSite("map");
      tab(false);
      setActiveItinerary(null);
    });
    patch({
      highlight: { id: c.id, name: c.name, names: ps.map((p) => p.name) },
      selected: null,
      filter: -1,
      layers: [true, ...settings.layers.slice(1)],
      foodLayer: true,
      route: null,
    });
    setRouteInfo(null);
    activate(-1);
    engine.current?.fitPoints(ps.map((p) => p.pos), 0.34);
    if (innerWidth < 760) collapse(true);
    topPanel();
  }
  function showEvent(e: CityEvent) {
    const ep = eventPlaces.find((p) => p.eventId === e.id);
    if (!ep) {
      notify("This event has no fixed public spot. Use the list instead.");
      return;
    }
    flushSync(() => {
      setSite("map");
      tab(false);
      setActiveItinerary(null);
    });
    const extra: Partial<Settings> = {
      selected: ep,
      eventsOn: true,
      highlight: null,
      layers: [true, ...settings.layers.slice(1)],
      route: null,
    };
    if (eventMonth !== null && !e.months.includes(eventMonth))
      extra.eventMonth = null;
    patch(extra);
    setRouteInfo(null);
    activate(-1);
    engine.current?.highlight(null);
    engine.current?.fly({
      x: ep.pos[0],
      y: ep.pos[1],
      z: ep.zoom ?? 0.17,
    });
    clear();
    showInfo(false);
    collapse(false);
    topPanel();
  }
  function showEventsOnMap() {
    const list = eventPlaces.filter((ep) => {
      const meta = events.find((e) => e.id === ep.eventId);
      return meta && (eventMonth === null || meta.months.includes(eventMonth));
    });
    engine.current?.setWide(false);
    flushSync(() => {
      setSite("map");
      tab(false);
      setActiveItinerary(null);
    });
    patch({
      selected: null,
      eventsOn: true,
      highlight: null,
      route: null,
      filter: -1,
      layers: [true, ...settings.layers.slice(1)],
    });
    setRouteInfo(null);
    activate(-1);
    clear();
    if (list.length) engine.current?.fitPoints(list.map((p) => p.pos), 0.26);
    else engine.current?.fly(preset(0));
    if (innerWidth < 760) collapse(true);
    topPanel();
  }
  function showPhotoPlace(name: string) {
    setLightbox(null);
    const p = places.find((x) => x.name === name);
    if (!p) return;
    setSite("map");
    tab(false);
    setActiveItinerary(null);
    choose(p);
  }
  function setMonthFilter(month: number | null) {
    patch({ eventMonth: month, selected: null });
  }
  function setTransport(key: TransportKey, value: boolean) {
    patch({ transport: { ...transport, [key]: value } });
  }
  const eventCount = eventPlaces.filter((ep) => {
    const meta = events.find((e) => e.id === ep.eventId);
    return meta && (eventMonth === null || meta.months.includes(eventMonth));
  }).length;

  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape") {
        if (lightbox) {
          setLightbox(null);
          return;
        }
        if (query || document.activeElement === input.current) {
          clear();
          return;
        }
        if (info) {
          showInfo(false);
          return;
        }
        if (selected) {
          patch({ selected: null });
          return;
        }
        if (cursor > 0 && results.length) setCursor(0);
        if (site !== "map") {
          patch({ selected: null });
          setSite("map");
          return;
        }
        collapse(true);
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key === "/") {
        e.preventDefault();
        flushSync(() => {
          collapse(false);
          setSite("map");
          tab(false);
          patch({ selected: null });
          showInfo(false);
        });
        input.current?.focus();
      }
      if (e.key === "+" || e.key === "=") zoom(1.5);
      if (e.key === "-") zoom(1 / 1.5);
      if (e.key.toLowerCase() === "d") patch({ night: !night });
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  });
  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pts = pointers.current;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    dragged.current = pts.size > 1;
    engine.current?.stop();
    clear();
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const a = engine.current!,
      pts = pointers.current,
      x = e.clientX,
      y = e.clientY,
      last = pts.get(e.pointerId);
    if (!last) {
      const p = a.pick(x, y, !selected);
      a.highlight(p);
      e.currentTarget.style.cursor = p ? "pointer" : "grab";
      return;
    }
    const dx = x - last[0],
      dy = y - last[1];
    if (!dragged.current && Math.hypot(dx, dy) < 4) return;
    dragged.current = true;
    activate(-1);
    a.highlight(null);
    if (pts.size === 2) {
      const other = [...pts.values()].find((p) => p !== last)!;
      const dist = (u: number, v: number) =>
        Math.hypot(other[0] - u, other[1] - v);
      a.zoom(
        dist(x, y) / Math.max(1, dist(...last)),
        (x + other[0]) / 2,
        (y + other[1]) / 2,
      );
    }
    a.pan(dx / pts.size, dy / pts.size);
    pts.set(e.pointerId, [x, y]);
    e.currentTarget.style.cursor = "grabbing";
  }
  function up(e: PointerEvent<HTMLCanvasElement>) {
    pointers.current.delete(e.pointerId);
    e.currentTarget.style.cursor = "grab";
    if (dragged.current) return;
    const p = engine.current!.pick(e.clientX, e.clientY, !selected);
    if (p) choose(p);
    else {
      patch({ selected: null });
      showInfo(false);
      if (innerWidth < 760) collapse(true);
    }
  }

  return (
    <main
      className={
        (night ? "night " : "") +
        (motion ? "" : "still ") +
        (collapsed ? "closed " : "") +
        (site !== "map" ? "wide" : "")
      }
    >
      <canvas
        ref={base}
        aria-label="Interactive street map of Dresden"
        onPointerDown={down}
        onPointerMove={move}
        onPointerLeave={() => engine.current?.highlight(null)}
        onPointerUp={up}
        onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
        onDoubleClick={(e) =>
          engine.current?.zoom(1.7, e.clientX, e.clientY, true)
        }
      />
      <canvas className="moving" ref={overlay} />
      <div className="grain" />
      {collapsed ? (
        <button
          className="paper open"
          onClick={() => {
            collapse(false);
            patch({ selected: null });
          }}
        >
          <PanelLeftOpen size={18} /> Dresden <Search size={17} />
        </button>
      ) : (
        <aside
          className={
            "paper guide " +
            (selected ? "with-card " : "") +
            (site !== "map" ? "wide-panel" : "")
          }
        >
          <header>
            <button
              className="fold"
              title="Collapse guide"
              onClick={() => collapse(true)}
            >
              <PanelLeftClose size={17} />
            </button>
            <h1>Dresden</h1>
            <p>A city guide for Dresden</p>
            <img src={skyline} alt="" />
          </header>
          <div className="sitenav" role="navigation" aria-label="Guide sections">
            {navItems.map(({ id, label, Icon }) => (
              <button
                key={id}
                className={site === id ? "current" : ""}
                aria-current={site === id ? "page" : undefined}
                onClick={() => goSection(id)}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
          <div className="finder">
            <Search size={18} />
            <input
              ref={input}
              placeholder="Search places, streets, districts…"
              value={query}
              aria-label="Search Dresden"
              onChange={(e) => {
                search(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  clear();
                  return;
                }
                if (!results.length) return;
                if (e.key === "Enter") choose(results[cursor]);
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor(
                    (cursor +
                      (e.key === "ArrowDown" ? 1 : -1) +
                      results.length) %
                      results.length,
                  );
                }
              }}
            />
            {query ? (
              <button onClick={clear} title="Clear search">
                <X size={16} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
            {term && (
              <div className="results paper">
                {results.length ? (
                  results.map((p, i) => (
                    <button
                      key={p.name + p.cat + i}
                      className={cursor === i ? "chosen" : ""}
                      onMouseEnter={() => setCursor(i)}
                      onClick={() => choose(p)}
                    >
                      <MapPin size={15} />
                      <span>{p.name}</span>
                      <small>{kindLabel(p)}</small>
                    </button>
                  ))
                ) : (
                  <p>No matches in the local guide.</p>
                )}
              </div>
            )}
          </div>
          <div ref={scroll} className="scroll">
            {selected ? (
              <PlaceCard
                place={selected}
                saved={saved.includes(selected)}
                night={night}
                onSave={save}
                onClose={() => {
                  patch({ selected: null });
                  if (innerWidth < 760) collapse(true);
                }}
                onOpenSaved={() => {
                  patch({ selected: null });
                  tab(true);
                  setSite("map");
                  topPanel();
                }}
                onUseDirections={useForDirections}
              />
            ) : site === "welcome" ? (
              <WelcomeSection
                onExplore={() => goSection("map")}
                onItineraries={() => goSection("itineraries")}
                onEvents={() => {
                  patch({ eventMonth: 12 });
                  goSection("events");
                }}
                onCollections={() => goSection("collections")}
                onGallery={() => goSection("gallery")}
                onMove={() => goSection("move")}
                onClose={() => goSection("map")}
              />
            ) : site === "itineraries" ? (
              <ItinerariesSection
                activeId={activeItinerary}
                setActiveId={setActiveItinerary}
                onOpenPlace={openPlaceByName}
                onShowItinerary={showItinerary}
                loadingId={routeLoading}
              />
            ) : site === "collections" ? (
              <CollectionsSection
                openId={openCollection}
                setOpenId={setOpenCollection}
                onOpenPlace={openPlaceByName}
                onShowCollection={showCollection}
                activeCollectionId={highlight?.id ?? null}
              />
            ) : site === "events" ? (
              <EventsSection
                month={eventMonth}
                setMonth={setMonthFilter}
                onShowEvent={showEvent}
                onClearHighlight={() => patch({ highlight: null })}
                onShowAllEventsLayer={showEventsOnMap}
              />
            ) : site === "gallery" ? (
              <GallerySection
                themes={galleryThemes}
                activeTheme={galleryTheme}
                setTheme={setGalleryTheme}
                night={night}
                onOpen={setLightbox}
              />
            ) : site === "move" ? (
              <MoveSection
                transport={transport}
                setTransport={setTransport}
                onOpenMap={() => goSection("map")}
              />
            ) : (
              <ExplorePanel
                settings={settings}
                patch={patch}
                savedTab={savedTab}
                setSavedTab={tab}
                routeInfo={routeInfo}
                onClearRoute={clearRoute}
                onOpenItinerary={(id) => {
                  setActiveItinerary(id);
                  setSite("itineraries");
                  patch({ selected: null, route: null });
                  setRouteInfo(null);
                  activate(-1);
                  tab(false);
                  collapse(false);
                  topPanel();
                }}
                dirFrom={dirFrom}
                dirTo={dirTo}
                setDirFrom={setDirFrom}
                setDirTo={setDirTo}
                onSwapDir={() => {
                  setDirFrom(dirTo);
                  setDirTo(dirFrom);
                }}
                onPlan={planWalk}
                routeLoading={routeLoading === "walk"}
                onFitSaved={fitSaved}
                onOpenSavedPlace={(p) => {
                  choose(p);
                  setSite("map");
                }}
                eventCount={eventCount}
                onClearHighlight={() => patch({ highlight: null })}
              />
            )}
          </div>
          <footer>
            <ShieldCheck size={14} /> No account · No tracking · Offline map,
            online photos
          </footer>
        </aside>
      )}
      <div className="top">
        <div className="paper">
          <Clock />
          <button
            title={night ? "Day mode (D)" : "Night mode (D)"}
            onClick={() => patch({ night: !night })}
          >
            {night ? <Sun /> : <Moon />}
          </button>
        </div>
        <button className="paper" title="Reset to first view" onClick={reset}>
          <RotateCcw />
        </button>
      </div>
      <div className="controls">
        <button
          className="paper compass"
          title="Return to Old Town"
          onClick={() => {
            setSite("map");
            view(0);
          }}
        >
          <b>N</b>
          <svg width="24" height="30" viewBox="0 0 24 30">
            <path fill="var(--rust)" d="M12 0L20 17 12 14 4 17Z" />
            <path fill="var(--ink)" d="M12 30L4 17 12 14 20 17Z" />
          </svg>
        </button>
        <div className="paper">
          <button title="Zoom in (+)" onClick={() => zoom(1.5)}>
            <Plus />
          </button>
          <button title="Zoom out (-)" onClick={() => zoom(1 / 1.5)}>
            <Minus />
          </button>
        </div>
        <button className="paper" title="My location" onClick={locate}>
          <LocateFixed />
        </button>
      </div>
      <div className="presets paper">
        {presets.map(([n], i) => (
          <button key={n} aria-pressed={i === active} onClick={() => view(i)}>
            {n}
          </button>
        ))}
      </div>
      {(message || status) && (
        <div className="toast paper" role="status">
          {message || status}
        </div>
      )}
      <div className="credit">
        <a href="https://openfreemap.org/">OpenFreeMap</a> ©{" "}
        <a href="https://openmaptiles.org/">OpenMapTiles</a> ©{" "}
        <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
        <button title="Map information" onClick={() => showInfo(!info)}>
          <Info size={13} />
        </button>
      </div>
      {info && (
        <div className="paper info">
          <button onClick={() => showInfo(false)} title="Close">
            <X size={16} />
          </button>
          <h2>Dresden</h2>
          <p>
            Drag to pan, scroll or pinch to zoom. Select a drawing or district
            name for its story. Open a place, café, event or stop from the
            search, the gallery or the guide sections.
          </p>
          <p>
            Local OpenStreetMap data (ODbL). Grouped district boundaries via
            Offenes Dresden, based on Kommunale Statistikstelle Dresden. Areas
            are approximate. Walking directions follow real streets and
            footpaths in the central city from OpenStreetMap. Outside that
            area the route is a labelled straight-line guide. The Carolabrücke
            is blocked. Transit, S-Bahn, roads, ferries and lifts are drawn
            from local data and are not live service. Photos come from
            Wikimedia Commons and load from its servers only.
          </p>
          <p>/ Search · + / - Zoom · D Theme · Esc Close</p>
          <p>
            <Navigation size={14} /> Location stays on your device.
          </p>
        </div>
      )}
      <GalleryLightbox
        item={lightbox}
        night={night}
        onClose={() => setLightbox(null)}
        onShowPlace={showPhotoPlace}
      />
    </main>
  );
}
export default App;
