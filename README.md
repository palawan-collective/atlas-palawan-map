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

## Hero imagery

Hero photographs live in `public/media/` and are referenced through
`HERO_IMAGES`, so they are served from the site's own origin.

**The copy never sits directly on the photograph.** A full-bleed wash dark enough
to carry body text also erases the image, so the editorial block (kicker,
headline, subcopy) sits in its own light glass panel — `bg-[#080E1C]/32` with a
soft blur — while the photo keeps full colour beside, below, and visibly through
it. The panel starts below the sticky-header fade so the two dark layers never
stack into a black box; text shadows, not extra ink, carry contrast over bright
water. The island-hub chips and filter console use denser glass (`/60` and
`/55`) because their type is smaller. Only two light fades remain: one under the
sticky header and one where the plate meets the page.

Filenames carry a `-v2` version suffix. Overwriting an image in place leaves
browsers showing a cached copy at the same URL, which is exactly what made a
correctly-deployed photo look unchanged. Every replacement gets a new name.
Each hub has a 16:9 crop for tablet/desktop and a 4:5 crop for phones, so a
portrait screen never receives a landscape sliver of sky. It previously
pointed at a Wikimedia `Special:FilePath` URL, which fails when the CDN blocks the
referrer and leaves the hero as a flat gradient. A regression test in
`SiteChrome.test.tsx` asserts the rendered hero is a local `/media/` image and is
never a `wikimedia` URL.

## Footer & legal

The site footer is a four-column layout (brand + tagline, explore, contact,
follow) above a legal band and a bottom utility bar. It ships with the full
disclaimer, copyright, mailing address and OpenStreetMap/CARTO credits as
defaults. Every string — tagline, email, address, disclaimer, copyright,
credits, and each social URL — is edited in **Back Office → Footer & Legal**
and stored alongside the other editorial content.

Social icons are transparent Lucide glyphs at the shared 18px / 1.75 stroke
(`instagram`, `facebook`, `linkedin`, `globe`); TikTok, which Lucide does not
ship, uses a monochrome Simple-Icons-style path. A social entry only renders
once its URL is filled in, so unfinished profiles never ship as dead links.

## Responsive layout system

The header, hero, curated grid and map share one breakpoint contract:

| Region | Mobile (<640px) | Tablet (640–1023px) | Desktop (≥1024px) |
| --- | --- | --- | --- |
| Header | wordmark · currency · Admin icon · Trip · Menu | adds 4 nav links | full row |
| Island hubs | horizontal snap track, next card peeking | 3-column grid | 4-column grid |
| Curated cards | 1 column | 2 columns | 3 columns |
| Spatial Atlas | cards above a stacked map | 2-column cards + map | cards beside a sticky map |

Icons are Lucide only, at 16px (`ICON_META`) for metadata and chips and 18px
(`ICON_ACTION`) for actions, all at a 1.75 stroke (`ICON_STROKE`). Monochrome
brand SVGs in `BrandIcons.tsx` cover third-party platform marks that Lucide does
not ship. No emoji is used in any label, badge, button or copy — a regression
test in `SiteChrome.test.tsx` fails the build if one appears.

### Browsing on a phone

The atlas has a sticky `Map · List · Saved` console below the header. **Map** is the
default and shows pins only; **List** shows a grouped, paginated view (Lagoons &
beaches / Places to stay / Food & guides, three cards per page, with a "group by
type" toggle); **Saved** lists the trip. From `lg` the console disappears and cards
sit beside a sticky map. Every long list elsewhere (curated grid, registry stays)
pages in small increments instead of rendering the whole catalog.

## Card & drawer interface

All chrome comes from one token module, `src/components/ui/glass.ts`
(`SURFACE`, `PANEL`, `TILE`, `SQUIRCLE`, `STAT_CHIP`, `CTA_CRIMSON`, `CTA_WHITE`,
`CTA_GLASS`, `BADGE_GOLD`, `BADGE_GLASS`, `SECTION_LABEL`, `uniqueLabels`).
Surfaces are `#090F1D`/85 with `backdrop-blur-xl`, a white/12 hairline border and a
deep drop shadow plus an inset top highlight. Ivory `#F8FAFC` is body text, slate
`#94A3B8` is metadata, gold `#F59E0B` is reserved for stars and curated badges, and
conversion CTAs are crimson or solid white. Nothing non-interactive wears button
chrome: highlights are check rows or stat chips, links are `rounded-xl` tiles, and
socials are uniform 38px squircles.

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

The editor also renders a **live preview** built from the same `SpotCard` and
`SpotDetailDrawer` the public site uses, so the admin view cannot drift from what
travellers see. Duplicate tags are collapsed by `uniqueLabels`/`getKnowledgeList`,
which compares on letters and digits only, so "Wi-Fi" and "wifi" count as one.
Everything is saved to IndexedDB and reflected immediately in the cards, the map
pins and the drawer — no reload required.

## Project layout

```
src/
├── App.tsx                 # app shell, state, filtering, persistence wiring
├── components/             # presentational + interactive UI
│   ├── PalawanMap.tsx      # imperative MapLibre lifecycle, pins, popups, fallback
│   ├── PalawanMapLazy.tsx  # lazy boundary keeping MapLibre off the critical path
│   ├── ui/glass.ts         # design tokens shared by every surface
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
