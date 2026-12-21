# Dresden City Guide

Live demo: https://dresden-city-guide.pages.dev/

Dresden City Guide is an expanded visitor guide to Dresden. It combines a paper-style interactive map with local guide content: sights, food and drink, events, walking itineraries, themed collections, a photo gallery and notes on getting around the city. The map, guide text and route data are stored in the app, so no account, API key or backend is needed.

## Run locally

You need Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL that Vite prints in the terminal.

## Build

```bash
npm run build
```

The build writes the app to `dist/index.html` and copies the service worker to `dist/guide-worker.js`. To preview the production build, run `npm run preview`.

## Main features

- Interactive canvas map with pan, pinch and scroll zoom, city presets, place search, day and night modes and a reduced motion option.
- Guide entries across ten categories, including monuments, museums, parks, rivers and bridges, food, viewpoints, churches, palaces, places for children and sights outside the centre.
- Food and drink listings with price bands, category labels and short notes on what each place is known for.
- Twelve ready-made itineraries and sixteen themed collections, with walking routes drawn on the map.
- Walking directions from a local street and footpath graph for central Dresden. Outside that area the app draws a straight-line guide.
- Events calendar with month filters, event details and locations on the map.
- Photo gallery with Wikimedia Commons images, captions, authors and licence credits, grouped by theme.
- How to move section with tram, S-Bahn, regional rail, ferry, lift, steamer, cycle and road overlays built from local data.
- Saved places kept in the browser, all guides in one place, and a service worker that caches the app for offline use after the first visit.

## Project layout

- `src/` contains the React app, canvas map, guide data and local map data.
- `public/guide-worker.js` is the service worker.
- `scripts/` contains the data validation and data update scripts.

## Data and credits

Base map data comes from OpenStreetMap (ODbL), OpenFreeMap and OpenMapTiles. District outlines are based on grouped statistical districts from Offenes Dresden. Photos come from Wikimedia Commons and load only from `upload.wikimedia.org`; each photo shows its author and licence in the app. Transit, cycle, road, ferry and lift overlays use local data and are not live service information.
