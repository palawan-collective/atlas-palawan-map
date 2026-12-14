# PALAWAN ESCAPE

A single-page, fully client-side travel guide for Palawan, Philippines — 25 curated
beaches, lagoons and stays across **Puerto Princesa, Port Barton, El Nido and Coron**,
with an interactive MapLibre atlas, a trip planner, and offline itinerary exports.

There is **no backend, no accounts and no API keys**. All data lives in the bundle and
in the visitor's own browser storage.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript 7 (strict) |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 |
| Animation | `motion` |
| Map | MapLibre GL JS (OpenFreeMap vector tiles, CARTO + Esri raster fallbacks) |
| Icons | `lucide-react` |
| Persistence | `localStorage` (trip + settings), IndexedDB (spot catalog + uploaded media) |
| Tests | Vitest |

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | `tsc --noEmit` in strict mode |
| `npm test` | Unit tests (Vitest) |
| `npm run check` | Typecheck + tests + build — run this before pushing |

### Deployment

The build is static and can be hosted on any file host (Vercel, Netlify, GitHub Pages,
Cloudflare Pages). Two details matter:

- **Sub-path hosting** (e.g. `https://user.github.io/atlas-palawan-map/`) works out of the
  box because asset and worker URLs are derived from Vite's `base`. Set
  `VITE_BASE_PATH=/atlas-palawan-map/` at build time if you need an explicit prefix.
- `public/` is served as-is; the MapLibre worker is copied into `dist/` by the build.

## Project layout

```
src/
├── App.tsx                 # app shell, state, filtering, persistence wiring
├── components/             # presentational + interactive UI
│   ├── PalawanMap.tsx      # imperative MapLibre lifecycle, pins, popups, fallback
│   ├── PalawanMapLazy.tsx  # lazy boundary keeping MapLibre off the critical path
│   ├── AdminBackOfficeModal.tsx  # no-login CRUD over the spot catalog
│   ├── SpatialAtlas.tsx    # filterable card list + sticky map
│   ├── AgentRegistryPanel.tsx    # provenance registry, GeoJSON, JSON-LD
│   └── ...
├── hooks/                  # useDialog (focus trap, Escape, scroll lock), useMediaSrc
├── data/palawanData.ts     # the catalog: hubs and spots
├── types/palawan.ts        # shared types (LatLng vs LngLat is explicit)
└── utils/
    ├── validate.ts         # untrusted-input sanitising for spots, trip and itinerary
    ├── spotStorage.ts      # IndexedDB catalog + media stores
    ├── offlineExports.ts   # HTML, ICS (RFC 5545), GeoJSON (RFC 7946), Schema.org
    ├── search.ts           # deterministic keyword + price search
    └── currency.ts         # single USD → PHP display conversion
```

## Data honesty policy

This matters if you contribute content:

- **Ratings and review counts are editorial** unless `verification.ratingSource` is set
  *and* `verification.ratingsVerified` is `true`. Unverified scores are shown in the UI
  with an "editorial" label and are **never** exported as `aggregateRating` in JSON-LD or
  as `rating` properties in GeoJSON.
- Every spot carries a `verification` block: authority, registry kind, coordinate source,
  last-checked month and a field note.
- New locations added through the Back Office start as `Community-Curated Entry` with
  unverified ratings.
- Photos must show the place they are attached to. A spot without a correct photograph
  leaves `imageUrl` empty and renders curated artwork instead. To add one, use a
  Wikimedia Commons file (see `wikiImg()` in `src/data/palawanData.ts`).

## Privacy

Itineraries, trip settings, catalog edits and uploaded photos/videos stay in the browser
(`localStorage` / IndexedDB). Nothing is transmitted anywhere. Uploads are capped at
8 MB (images) and 24 MB (video) and are stored outside the catalog record so a large file
cannot corrupt the spot list.

## Licence

Apache-2.0 © Palawan Collective. Map data © OpenStreetMap contributors; imagery ©
OpenFreeMap, CARTO and Esri as attributed in the app.
