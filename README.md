# Gurdeep Saini — Portfolio & Travel Log

A hand-built personal site and an interactive travel atlas, running as **one Next.js 16 app on two
domains**. No UI kit, no CSS framework, no map library — the comic design system, the SVG world map
and the state-by-state map of India are all written from scratch.

**Live:** [gurdeepsaini.com](https://www.gurdeepsaini.com) · [travel.gurdeepsaini.com](https://travel.gurdeepsaini.com)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)
![App Router](https://img.shields.io/badge/App%20Router-RSC-0a0a0a)
![d3-geo](https://img.shields.io/badge/d3--geo-projections-f9a03c)
![TopoJSON](https://img.shields.io/badge/TopoJSON-boundaries-4c9a2a)
![CSS](https://img.shields.io/badge/CSS-hand--written-264de4?logo=css3&logoColor=white)

---

## Why this repo is worth a look

It is a small dependency list doing a lot of work. Five runtime packages — `next`, `react`,
`react-dom`, `d3-geo`, `topojson-client` — and everything else is written by hand:

| | |
|---|---|
| **Two sites, one deployment** | `travel.gurdeepsaini.com` is served from `app/travel/*` in the same build. A Next 16 proxy rewrites the subdomain's paths and 308-redirects `/travel/*` on the main host, so there is exactly one copy of every page and one canonical URL. |
| **Maps rendered on the server** | Country, state and district outlines are projected with `d3-geo` **at build time**. The browser receives finished SVG `d` strings — never a GeoJSON file, never a tile request, never a map SDK. |
| **Boundary data that never ships** | India's district boundaries — 1.8 MB, one file per state — are loaded only by the state pages, one state at a time, behind a `server-only` fence that fails the build if a client component ever imports them. They reach no browser bundle at all. |
| **Data-driven content** | Adding a job, a project or a whole city guide means appending one object to a data file. Pages, sitemaps, JSON-LD and OG images all derive from it. |
| **Build-time validation** | The travel data file throws on unknown categories, bad ISO codes, reserved slugs and privacy leaks — a broken build instead of a silently broken page. |
| **SEO done properly** | Per-route metadata, two independent sitemaps and robots files, `Person` / `BreadcrumbList` / place JSON-LD, and OG images generated as React components at build time. |
| **Custom pan/zoom** | Drag, pinch and ⌘/Ctrl-scroll on a server-rendered SVG, written against the Pointer Events API. Transforms are written straight to the DOM through refs, so panning never re-renders the geometry. |

---

## Tech stack

**Framework** — Next.js 16 (App Router), React 19, React Server Components by default, JavaScript
with ES modules.

**Rendering** — Static generation for every route (`generateStaticParams` + `dynamicParams = false`).
Exactly six components carry `'use client'` — the map viewport, the spot filter, the nav shell, the
theme and sound toggles with the click sound, the hero typewriter and the scroll-reveal observer. The map components
themselves stay on the server and hand finished geometry to the client viewport.

**Geospatial** — `d3-geo` (`geoNaturalEarth1` for the world, `geoConicConformal` for India),
`topojson-client`, and two Node build scripts that fetch, filter, simplify and quantise the source
boundaries with `mapshaper`.

**Styling** — ~1,300 lines of hand-written CSS: a comic design system of custom properties, bold
outlines, halftone fields and hard offset shadows, with a full light/dark palette and a pre-hydration
theme script that kills the first-paint flash.

**Graphics** — Inline SVG throughout. Icons, the phone mock and the APK-size bar chart are
components, not assets, so they inherit the theme and cost nothing extra to download.

**Metadata** — Next Metadata API, `next/og` `ImageResponse`, `sitemap.js` / `robots.js` conventions,
plus a route handler for the travel host's `robots.txt`.

**Audio/haptics** — A synthesised mechanical-keyboard click built with the Web Audio API (filtered
noise over a low triangle-wave "thock") and `navigator.vibrate`, so the click feedback ships as zero
bytes of audio. A speaker button beside the theme toggle switches it off, and it starts off for
visitors who prefer reduced motion.

---

## How it fits together

### One app, two hosts

```
travel.gurdeepsaini.com/bengaluru   →  rewrite  →  /travel/bengaluru   (URL stays clean)
www.gurdeepsaini.com/travel/...     →  308      →  travel.gurdeepsaini.com/...
```

[`proxy.js`](proxy.js) — Next 16's renamed `middleware.js` — reads the `Host` header and picks a
branch. In development `travel.localhost:3000` resolves to 127.0.0.1 in Chrome and Firefox, so the
subdomain behaves exactly as it does in production without touching `/etc/hosts`.

Because the travel pages are reachable at two path depths, the travel shell takes its active nav item
as a prop rather than reading `usePathname()` — the rewritten path would otherwise hydration-mismatch.

### The map pipeline

```
Natural Earth (India POV)            Survey of India (via DataMeet, CC0)
        │                                        │
scripts/build-world-map.mjs          scripts/build-india-map.mjs
  filter · dissolve · simplify         states + per-state districts
        ▼                                        ▼
app/lib/world-countries.json         app/lib/india-states.json  ·  districts/<lgd>.json
        │                                        │
   app/lib/world.js                    app/lib/india.js  ·  india-districts.js   (server only)
        │   geoNaturalEarth1                     │   geoConicConformal, parallels 12°/32°
        ▼                                        ▼
            SVG path strings + projected pin coordinates
                              ▼
        MapViewport  (client: pan, pinch-zoom, speech balloons)
```

Details worth knowing about:

- **Projection choice.** Natural Earth for the world so Greenland doesn't dwarf Africa; Lambert
  conformal conic with parallels either side of India so Ladakh isn't stretched against Kerala.
- **Borders.** Both datasets use India's official point of view, so the world map and the India map
  agree on the same border rather than contradicting each other.
- **Precision as a budget.** Path coordinates are rounded to one decimal — integers halve the bytes
  but visibly step at 8× zoom.
- **Which state is a city in?** Derived from the coordinates already in the data via `geoContains`,
  with a nearest-vertex fallback (~11 km) because 0.3% simplification shaves coastal tips —
  Kanyakumari otherwise lands outside every state. There is no state field to keep in sync.
- **Where the zoom controls sit.** Computed per map by walking every projected vertex and picking the
  emptiest corner, because no single corner works for India *and* all 36 states and UTs.
- **Every map fills its frame.** Each state gets its own projection fitted to itself, padded so
  non-scaling strokes aren't sliced in half at the viewBox edge.

### Content as data

| File | Drives |
|---|---|
| [`app/data/profile.js`](app/data/profile.js) | Hero, stats, panels, skills, experience, education, the project list and the featured ones' write-up pages, JSON-LD, OG images |
| [`app/data/travel.js`](app/data/travel.js) | Pins, city pages, category grouping, status lines, sitemap, OG cards |

`travel.js` also validates itself at import time and fails the build on: an unknown spot category, a
`countryId` that isn't ISO 3166-1 numeric, an unknown status, a slug that collides with a real route,
and — a deliberate privacy rule — "where I stayed" or "neighbourhoods I lived in" entries on the city
currently lived in.

---

## Project structure

```
app/
├─ layout.js                 root metadata, Person JSON-LD, pre-hydration theme script
├─ not-found.js              the 404 page for both sites
├─ page.js                   home — hero, impact stats, comic panels, featured work
├─ about/ experience/ contact/
├─ projects/                 all projects; [slug]/ is a write-up page + OG card per featured one
├─ globals.css               the comic design system (tokens, light + dark)
├─ opengraph-image.js        OG card generated with next/og
├─ sitemap.js  robots.js
├─ components/
│  ├─ portfolio-shell.js     nav, mobile drawer
│  ├─ site-chrome.js         footer + social links, shared by both shells
│  ├─ comic-chrome.js        theme + sound toggles, Web Audio click
│  ├─ reveal.js              IntersectionObserver scroll reveal
│  ├─ typewriter-text.js     hero typewriter
│  ├─ json-ld.js             escaped JSON-LD <script>
│  ├─ project-card.js        one card: write-up link if featured, else GitHub
│  ├─ icons.js illustrations.js   inline SVG: icons, phone mock, APK chart
│  └─ travel/
│     ├─ map-viewport.js     pointer-driven pan/zoom, ref-written transforms
│     ├─ world-map.js  india-map.js  state-map.js
│     ├─ map-pin.js  spot-card.js  spot-filter.js  travel-shell.js
├─ data/                     profile.js · travel.js · theme.js (OG image palette)
├─ lib/
│  ├─ world.js               world projection + path strings
│  ├─ india.js               state projection, slugs, name fixes, point→state
│  ├─ india-districts.js     server-only; loads one state's districts on demand
│  ├─ india-places.js        ties travel data to the India map
│  ├─ districts/             generated, one district file per state + manifest
│  └─ *.json                 generated world and state boundaries
└─ travel/
   ├─ page.js                the world map + every pin as a plain list
   ├─ [slug]/                city guide + its OG card
   ├─ india/                 India by state
   │  └─ [state]/            one page per state, districts drawn in
   ├─ sitemap.js  robots.txt/route.js
proxy.js                     host-based rewrite / redirect
scripts/                     build-world-map.mjs · build-india-map.mjs
tests/                       Vitest: data, maps, proxy, every page's HTML, share images, components
```

---

## Running it locally

Requires **Node.js 20.9+** (Next.js 16).

```bash
npm install
npm run dev
```

- Portfolio → <http://localhost:3000>
- Travel site → <http://travel.localhost:3000> (Chrome and Firefox resolve it automatically)

```bash
npm run build    # static generation for every route
npm start        # serve the production build
```

```bash
npm test             # unit tests (Vitest), a few seconds
npm run test:watch   # re-run on save
npm run test:coverage
```

The tests need Node 22.22+, 24.15+ or 26+, newer than the site itself does.

Override the canonical URLs at build time with `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_TRAVEL_URL`.

### Adding a city to the travel map

Append one object to `places` in [`app/data/travel.js`](app/data/travel.js):

```js
{
  slug: 'jaipur',
  city: 'Jaipur',
  country: 'India',
  countryId: '356',          // ISO 3166-1 numeric — not 'IN'
  coords: [75.7873, 26.9124], // [lng, lat] — d3 order, not lat/lng
  status: 'visited',          // lived | visited | transit | wishlist
  since: '2024-11',
  blurb: 'A long weekend of forts and kachori.',
  spots: [
    { name: 'Amber Fort', category: 'landmarks', area: 'Amer', note: '…', rating: 5, mapUrl: null, photo: null },
  ],
}
```

The pin, the city page, the state colouring on the India map, the sitemap entry and the OG card all
follow from it.

### Regenerating the boundary data

Only needed when the upstream sources or the simplification settings change — both scripts hit the
network and pull a build-only dependency that is deliberately kept out of `package.json`:

```bash
npm i --no-save mapshaper@0.7.61 7zip-min
node scripts/build-world-map.mjs
node scripts/build-india-map.mjs
```

---

## Performance & SEO notes

- **Static by default.** Every route is generated at build time; the client bundle carries the
  viewport interactions and the chrome, not the geometry.
- **Map weight.** The world outlines land at roughly 30 KB brotli of path strings; India's states at
  about 26 KB. Districts are simplified per state to ~0.8px of a 1000px-wide map, so a tiny UT stays
  sharp and a large state stays light — and none of it ships to the browser as JSON.
- **No layout flash.** The saved theme is applied to `<body>` before React hydrates.
- **Accessible fallbacks.** Every pin on the map also exists as a plain link in a list, so keyboards,
  screen readers and crawlers get the same content the map does.
- **Structured data.** `Person` on the portfolio, `BreadcrumbList` on travel pages, and schema.org
  types per spot category (`Brewery`, `Park`, `Museum`, `BodyOfWater`, …).
- **Generated OG images.** Five `next/og` routes render share cards as React components using the
  same design tokens as the site.

---

## Data & credits

- World outlines — [Natural Earth](https://www.naturalearthdata.com/) 1:10m admin-0, India point of
  view (public domain).
- India states and districts — Survey of India boundaries, republished as CC0 by
  [ramSeraph/indian_admin_boundaries](https://github.com/ramSeraph/indian_admin_boundaries); please
  attribute DataMeet and the Survey of India.
- Simplification and topology by [mapshaper](https://github.com/mbloch/mapshaper).

---

## Contact

**Gurdeep Saini** — SDE-2, Mobile (Android & iOS) at MoneyView, Bengaluru.
Kotlin · Jetpack Compose · Kotlin Multiplatform · Server-Driven UI.

[Website](https://www.gurdeepsaini.com) · [GitHub](https://github.com/casper2341) ·
[LinkedIn](https://www.linkedin.com/in/gurdeep-saini-349a2227b/) · [Email](mailto:codegurdeep@gmail.com)

> The code is public so you can see how it's built. The writing, résumé and photographs are mine —
> please don't republish the site as your own.
