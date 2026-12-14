# PALAWAN ESCAPE

A single-page, fully client-side travel guide for Palawan, Philippines — 25 curated
beaches, lagoons and stays across **Puerto Princesa, Port Barton, El Nido and Coron**,
with an interactive MapLibre atlas, scannable location cards, a full detail
slide-over drawer, a trip planner, and offline itinerary exports.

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

## Card & drawer interface

Every location uses one shared component, `SpotCard`, in four variants
(`default`, `featured`, `compact`, `registry`), and one detail surface,
`SpotDetailDrawer`.

**The card stays scannable:** 16:10 hero image with gradient overlay, category pill,
curated badge, save toggle, name + verification tick, rating and ₱-tier, a two-line
curator note, three practical rows (location, live open/closed status, amenities),
an icon bar of contact/social links, and a primary CTA (`Directions` for attractions,
`Book now` for stays) beside `Details`.

**The drawer holds the depth:** photo gallery, quick facts, expandable opening hours,
curator note and insider tips, amenities, traveler notes, FAQs, booking links,
contact links, and the provenance record. It is a 460px right-hand panel on desktop
and a full-height bottom sheet on mobile.

Links are not hardcoded. `collectSpotLinks()` merges the legacy
`bookingLinks`/`socialLinks` fields with `contact` (phone, WhatsApp, Viber,
Messenger, email) and an arbitrary `extraLinks: SpotLink[]` list, so an admin can
attach a Klook tour, a YouTube review, or a new platform years later without a
schema change.

### Editing content

The Back Office (`Admin` in the navbar) can add, edit and delete any location and
edit: name, hub, category, coordinates, description, highlights, amenities, price
tier, curated badge, opening hours, insider tips, FAQs, traveler notes, gallery
images, contact channels, arbitrary extra links, OTA links and rating provenance.
Everything is saved to IndexedDB and reflected immediately in the cards, the map
pins and the drawer — no reload required.

## Project layout

```
src/
├── App.tsx                 # app shell, state, filtering, persistence wiring
├── components/             # presentational + interactive UI
│   ├── PalawanMap.tsx      # imperative MapLibre lifecycle, pins, popups, fallback
│   ├── PalawanMapLazy.tsx  # lazy boundary keeping MapLibre off the critical path
│   ├── SpotCard.tsx        # the single scannable card (4 variants)
│   ├── SpotDetailDrawer.tsx# full detail slide-over / mobile sheet
│   ├── LinkIcon.tsx        # Lucide + monochrome brand glyph resolver
│   ├── BrandIcons.tsx      # 16px monochrome social SVGs
│   ├── AdminBackOfficeModal.tsx  # no-login CRUD over the spot catalog
│   ├── SpatialAtlas.tsx    # filterable card grid + sticky map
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
    ├── spotDisplay.ts      # links, live status, price tiers, badges, CTAs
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
- `hours` drives a *computed* open/closed state; never hand-write "Open now" text.
- `extraLinks` are validated to https/mailto/tel URLs and de-duplicated by URL.

## Privacy

Itineraries, trip settings, catalog edits and uploaded photos/videos stay in the browser
(`localStorage` / IndexedDB). Nothing is transmitted anywhere. Uploads are capped at
8 MB (images) and 24 MB (video) and are stored outside the catalog record so a large file
cannot corrupt the spot list.

## Licence

Apache-2.0 © Palawan Collective. Map data © OpenStreetMap contributors; imagery ©
OpenFreeMap, CARTO and Esri as attributed in the app.
