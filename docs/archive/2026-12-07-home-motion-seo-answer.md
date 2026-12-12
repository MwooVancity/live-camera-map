# Home page: motion + SEO build spec (fresh reviewer, 2026-12-07)

Inputs read: owner words (brief), CLAUDE.md (Page/SEO standard, motion rule), plan.md item 3, data/conditions/layers.json (generatedAt 2026-12-07T21:36Z), site/src/pages/index.astro headings, site/src/lib/layer-pages.mjs SILOS, our v4 home desktop screenshot, Argos hero + flights/ships screenshots. NOT viewed: the other 9 Argos shots, v10-world, v4 phone. NOT run: any recording, Lighthouse, or SERP check. All size and Web Vitals numbers below are targets to measure against, not measurements.

## 0. Verdict in one line
Our hero is already good (glowing globe). The gap is everything below it: Argos sells each layer with a big moving picture and live numbers. We have the data for about 8 good-looking sections. Build those, put cameras second-to-last (not removed: they are still our biggest unique asset and most search demand), and turn the home into the hub that links to every layer page.

## 1. Page structure (top to bottom)

Live counts below come from layers.json rows at build time (row count per part today in brackets). Each section = one `<section id="layer-x">` with: number label, H2 (real text), a 1-sentence lead, a moving visual (left/right alternating on desktop, full-width above text on phone), one floating "card" built from one real row (e.g. the strongest quake: magnitude, place, time ago, nearby camera count), 3-5 bullets with live numbers, link "See [layer] on the globe" (to /map/ deep link) AND "[Layer] page" (to /layers/slug/, plain anchor, crawlable).

| # | Section (H2 idea) | Layer page | Data today | Motion? |
|---|---|---|---|---|
| Hero | H1 + glowing globe (keep LayerGlobe) + 3 floating real cards (latest quake, busiest airport flights count, most-reported news story) + search + "Open the globe" | / | quakes 53, flights 232, news 171 | Live WebGL globe (already built), slow spin, pause button |
| Counts strip | 6 numbers, each a link: cameras, quakes past day, flights near 5 airports, ships around Finland (946), weather alerts (US 517 + Canada 224 areas), news stories (171). Each shows "checked N min ago" | - | yes | none (numbers only) |
| 01 | Weather now: radar, lightning, alerts, wind | /layers/weather/ | alerts 25 kinds/517, caalerts 224, wind 1 run | YES: wind particles + radar loop look best of all |
| 02 | Earthquakes and fires | /layers/hazards/ | quakes 53, emscfelt 27, fires 28 | YES but only as pulsing rings over a still globe (plan.md: only 3 of 71 quakes drawn at 300 px). Record wide (800+ px), not 300 |
| 03 | Hurricanes and typhoons | /layers/cyclones/ | 1 storm (asof 12-06) | Only when rows > 0; else hide section and show NASA storm photo of last storm with date. Never a stale "now" |
| 04 | Flights over five airports | /layers/flights/ | 232 | YES, zoomed on one airport (SEA or LHR), never a world view (232 planes look empty globally). Fix deep-link load first (plan.md: flights fail from deep link) |
| 05 | Ships and trains in Finland | /layers/ships/, /layers/trains/ | ships 946, trains 95 | YES, zoom to Helsinki/Gulf of Finland, sped-up time-lapse (label "x60") |
| 06 | Space: satellites and launches | /layers/space/ | stations 12, launches 29, aurora 2 | Aurora oval glow = yes; satellites as stars = no (plan.md). Show ISS orbit line moving + aurora |
| 07 | World news on the map | /layers/news/ | 171 | Light: dots appear one by one + headline card cycles (CSS on a still image). Headlines are publishers' words: show 1, link it |
| 08 | Road cameras (23,389) | /cameras/, country pages | yes | Real camera stills grid (current LiveWall), only where pictureDisplay allowed |
| 09 | Below the fold, still images only: Infrastructure (datacenters 4,352, dams 706), Sea (wrecks 7,971), Radio (750), Airspace (569), Air quality | each /layers/ page | yes | NO motion (static data). One still globe crop each, a compact 2-col grid of cards, not big sections |
| Foot | Countries, roads, cities (existing link lists), "How we check" (sources + check times) | - | | |

Order rule: most visually alive + most search demand first. Cameras moved to 08 per owner ("nobody wants to see cameras"); my pushback in one line: camera pages are our only proven unique inventory, so keep them on the home, just not first.

Phone (390 px): one column; visual 16:10 full width ABOVE heading; card overlaps visual bottom by 24 px; bullets max 3 (rest under "See all"); counts strip = 2x3 grid. Desktop: 2 columns 55/45, alternate sides, max width 1200 px.

## 2. Motion

Format: **MP4 (H.264) + WebM (VP9) loop in `<video muted playsinline loop preload="none" poster>`**, not GIF/animated WebP (WebP/GIF are 5-10x bigger for the same look). Only the hero stays live WebGL (already built, and only one WebGL context per page).

- Clip: 6 s loop (plan.md's 3 s at 20-26 KB was 300 px; that size was the reason for failures). Target 960x600 desktop, 640x400 phone (`<source media>`), 24 fps, CRF 32 (VP9) / 28 (H.264). Budget: <= 350 KB each desktop, <= 180 KB phone; whole page below the fold <= 2.5 MB total, nothing loaded before scroll.
- Poster: AVIF/WebP still from frame 1, <= 40 KB, explicit width/height (no CLS).
- Lazy: IntersectionObserver plays when 30% visible, pauses when off screen; max 2 videos playing at once.
- Pause: one visible "Pause motion" toggle in the counts strip (stores in localStorage) + each video pauses on tap. 44 px targets.
- `prefers-reduced-motion: reduce` = never autoplay; show poster with a play button. Also Save-Data header / `navigator.connection.saveData` = posters only.
- Web Vitals budget: LCP <= 2.5 s on Moto G-class (LCP element = H1 text, not the globe; globe canvas loads after first paint), CLS <= 0.05 (all media sized via aspect-ratio), INP <= 200 ms (no main-thread work on scroll; observer only).

Recording (new script `ops/previews/record-home-clips.mjs`, Playwright, our own /map/ only):
1. Launch chromium 1280x800 with `--use-angle=swiftshader` off (use GPU on the owner PC; headless WebGL is blurry), `recordVideo` off; instead capture frames via `page.screenshot` every 1/24 s OR use CDP `Page.startScreencast` (smoother).
2. Per clip: goto `/map/?layer=<id>&lat=..&lon=..&alt=..` (deep link), wait for a layer-ready signal (data count > 0 in the DOM/console; if none in 30 s, FAIL the clip, keep the old one).
3. Hide UI chrome via a query flag already supported by GEV, else crop; never edit gev/ (immutable rule) - crop in ffmpeg.
4. Camera path: slow orbit, heading +12 deg over 6 s, no zoom (zoom changes tiles = flicker). Wind/radar: still camera, let the data animate.
5. ffmpeg: frames -> webm + mp4 + poster; crossfade last 0.5 s to first for a seamless loop.
6. Write `site/public/home-clips/<layer>.{webm,mp4,avif}` + `home-clips/manifest.json` {layer, recordedAt, dataAsof, rowCount, bytes}. Captions on the page show "Recorded from our globe on <date>, data as of <asof>".
7. Run on the owner PC or the Hetzner server (GPU-less = check quality), daily, not in CI on every build (budget).

Look good moving: wind, radar, lightning, aurora, flights (zoomed), ships/trains (zoomed, sped up), quake rings. Will not: datacenters, dams, wrecks, airspace, radio (static points), satellites as dots, world-view flights, cyclones when 0 storms, air quality (15-ish stations). Show stills or counts for those.

## 3. SEO

- Title (58 chars): "Live World Map: Weather, Quakes, Flights and Road Cameras" - Meta (~150): "Free 3D globe with radar, earthquakes, hurricanes, flights, ships and 23,389 official road cameras. Every layer says its source and when it was checked." (numbers from build data, not hardcoded).
- H1: "The live world on one free globe" (keep one H1). Each section H2 names the layer as people search it ("Earthquakes and wildfires right now", "Live flights near five airports").
- All section text, bullets and numbers server-rendered by Astro (no JS needed). Each section links to its /layers/ page with natural anchor; layer pages link back.
- Structured data: keep WebSite; add nothing else on home (BreadcrumbList only on child pages). Optional VideoObject per clip ONLY if the clip is visible and has name/description/thumbnail/uploadDate; my advice: skip for now (no value; Google rarely shows video rich results for silent loops). No FAQPage.
- Video: no audio, so no transcript; give each `<video>` `aria-label` + a visible `<figcaption>` ("Wind forecast over North America, GFS run 2026-12-06 19:00 UTC, recorded from our globe"). Posters get real alt.
- Sitemap: no video sitemap. Image sitemap not needed.
- Beat Argos on information gain, not volume: (a) every number says source + "answered our check at HH:MM" (Argos shows "SYSTEM ONLINE", not per-layer freshness); (b) each card links the official source (USGS, NHC, NWS); (c) "what this does not show" line per layer (already in SILOS `not`); (d) road cameras near each event (our unique cross-link); (e) no account, no view limit. Copy their pattern only, none of their words, colours (their teal/cyan neon vs our #4cc2ff: keep ours flatter, no neon borders) or icons.

## 4. Edge cases (worst first) and tests
1. Stale data presented as now (layers.json has many parts asof 12-06 because deploys are held). Guard: section shows "data as of" and hides "now" wording if asof > 6 h; hide cyclones when 0 rows. Test: `site/tests/home-freshness.test.mjs` feeds asof = now-7h and expects no "now" text.
2. Empty layer (0 rows / feed missing). Guard: section collapses to the static grid tile with "No data in our latest check". Test: build with parts.cyclones.rows = [].
3. Clip shows different data than the bullets (recorded days ago). Guard: caption shows recordedAt; manifest older than 7 days = poster only + warn in health. Test: manifest date check in dist.test.mjs.
4. Recording breaks after a GEV/map deploy (deep link, layer id renamed). Guard: recorder fails per clip and keeps previous files; never writes a 0-byte/blank clip (check mean frame brightness + size > 30 KB). Test: run recorder with a bad layer id, expect old file untouched.
5. Slow phone / data saver. Guard: preload=none, posters only on saveData/reduced motion, max 2 playing. Test: Lighthouse mobile run, LCP <= 2.5 s, total bytes before scroll <= 600 KB.
6. Licence: clips show basemap tiles and layer data; each must be allowed for reuse in a recording (data/source-permissions.json). Test: manifest layer must map to a source row with commercial ON.
7. Windows vs Linux recorder (ffmpeg path, GPU). Guard: ffmpeg from PATH, fail loud.

## 5. GAP CHECK (ranked)
1. Real search demand per layer (Ahrefs/Search Console) - would reorder sections. Check: keyword tool for "earthquake map", "flight tracker", "traffic cameras".
2. Whether headless/server recording of Cesium looks good enough (plan.md says 300 px failed). Check: record one wind clip at 960 px and look at phone size.
3. Basemap imagery licence for redistribution in a video (Cesium ion / Bing / ESRI terms differ). Check the source-permissions row for the basemap.
4. Does GEV accept deep-link params for every layer, and a hide-UI flag? Check /map/ URLs.
5. Deploy hold: no fresh data on the live site means freshness labels will read old. Owner decision.
6. Phone screenshots of Argos sections not viewed by me; layout ratios are a guess.
Assumption most likely wrong: that moving clips are what drives ranking. They drive beauty and time on page; ranking for "live world map"-type queries depends more on layer pages and links. The home should be the hub, the layer pages must carry the search intent.
