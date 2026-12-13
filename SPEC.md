# SPEC: God's Atlas (what the finished site is)

Status: DRAFT 2026-12-11, owner approval pending. Changes only when the owner approves. Order of work lives in plan.md; how it is built in ARCHITECTURE.md; per-layer detail in layers.spec.json. Every requirement has an id, a check, and a guard (test or "todo"). PROPOSED = Claude's default for an owner question; the owner confirms or changes it.

## 1. Product
- **S1** God's Atlas is a free live-world atlas: what is happening on Earth now (hazards, weather, sky, sea, transport, infrastructure, road cameras) on a real 3D globe, with a plain page for each layer and place. Check: owner can say it in one sentence. Guard: owner sign-off (S40).
- **S2** Visitors: people searching Google for a live map of one thing ("earthquake map", "wildfire map", "road cameras near X") and map lovers who explore. PROPOSED. Guard: todo.
- **S3** Bar: for a visitor, at least as good as godsviewai.com and Argos Atlas on what they share (layers on a 3D globe, cards, time), and better on free access, sources shown, and nearby road cameras. Check: parity table (packet 2026-12-11-parity-and-refactor). Guard: todo.
- **S4** The five launch experiences that must be excellent (PROPOSED, owner confirms): earthquakes, wildfires, severe weather warnings, flights, road cameras near a place. Guard: todo.

## 2. First minute
- **S5** The first screen shows the product (globe or live map) plus one main action and one line saying what it is. No sign-up, no pop-up before content. Guard: todo (browser test).
- **S6** A stranger finds a subject or place without knowing technical names (search + topic list). Guard: todo.

## 3. Pages
- **S7** Page types, each with one search intent, unique title and one H1: home, topic hubs (/layers/<topic>/), one page per layer (/layers/<topic>/<layer>/), the globe (/map/), camera lists by country/region/road, place pages, guides, sources, privacy, status. Guard: existing site tests (titles, canonicals, nofollow).
- **S8** A layer page is useful without the globe: what it shows, how current (time of the data), a list or summary, source and licence, nearby cameras where they exist, and one "Open on the 3D globe" button that opens that exact layer. Guard: todo (browser proof).
- **S9** Only pages with real content are indexed; no thin or empty pages; noindex until the owner says "go live". Guard: existing noindex and sitemap tests.

## 4. The globe (the real engine)
- **S10** The globe is the open-source God's Eye View engine, never edited (gev/ immutable); our layers are added at build time. A homemade globe never counts as the globe; if kept on pages it is labelled a preview. Guard: tests/immutability, tests/registry/layer-looks.test.mjs.
- **S11** Every layer opens in the engine from its page with one click and is drawn there with the right shape: points, lines, areas, pictures or charts, as the data allows (layers.spec.json geometry). Guard: R1 built; R2 browser proof todo.
- **S12** Every engine layer has a legend that says what colour or size means, and a card on tap with: name, key numbers with units, data time, source with link, and the picture or video when the source offers one (CLAUDE.md Media rule). Guard: todo (photos: the engine's Data Library manifest has no image field).
- **S13** Time: each layer shows the time of its data. PROPOSED default: last-updated time for all; history or playback only where the source keeps history (owner confirms per layer in layers.spec.json "time"). Never fake history. Guard: R6 built (freshness); per-layer time todo.
- **S14** Every layer is drawn by the engine (owner 12-12: "Isn't that what the engine does?"); exceptions are listed in layers.spec.json with the reason (today 1: heat, a count table linking to the engine fire layer; ratchet NOT_IN_ENGINE_MAX). Layer pages carry no second globe.
- **S15** A layer page never disappears on a quiet day: under 10 items it says so in words (or why there is nothing) and stays indexed: "nothing in force right now" is the answer the visitor searched for (owner 12-12: "keep them up"; noindex dropped the same day). Guard: site/tests/quiet-pages.test.mjs. Guard: site/tests/empty-layers.test.mjs (R13).

## 5. Phone
- **S16** Works at 390 px: no sideways scroll, 44 px targets, panels usable by touch. Guard: existing phone checks; engine on phone todo.
- **S17** Minimum phone experience (PROPOSED, owner confirms): layer pages load fast and fully on any phone; the globe opens on a mid-range Android phone; with no WebGL the page says so and the list still works. Guard: todo (real phone, named device).

## 6. Data
- **S18** Every layer comes from a named source with a licence row that allows commercial use; unknown, paid, non-commercial or no-reuse = off. Guard: licensing tests, R7.
- **S19** Data is checked before publishing: no 0,0, no off-globe points, no duplicates, values in range. Guard: R5 built; value ranges tests/conditions/value-ranges.test.mjs (out of range = blanked, row kept).
- **S20** Old data is never shown as current; a failed fetch keeps the last good data and shows its age. Guard: R6 built; layer pages show the data's own time and the check time (site/tests/quiet-pages.test.mjs S20).
- **S21** Upstream servers are treated politely: published limits, Overpass one query at a time with RATE-OK (owner 12-12), no retry on 429/403, calls never grow with visitors. Guard: R8 built, scale tests.
- **S22** Licences and credits are shown on the page and the card; the privacy page names every media host. Guard: rich-cards and privacy tests.

## 7. Reliability, speed, operations
- **S23** If the engine or a data job fails, the site stays up, says what is unavailable, and keeps the last good data. Guard: site/tests/quiet-pages.test.mjs (pages stay up with the reason), tests/conditions/layers-retry.test.mjs (last good rows kept), site/tests/empty-layers.test.mjs (/map/ says why).
- **S24** A bad deploy or bad data can be rolled back by a written procedure (docs/deploy/runbook.md) that has been tried once. Guard: rollback-drill.yml (run 49064786417 OK).
- **S25** Deploy under 30 min; layer data refreshed on schedule even when GitHub drops scheduled runs (server trigger). Guard: CI time budget hook; heartbeat map-freshness.yml starts production if map data is over 9 h old and no run in 6 h.
- **S26** CI tells the truth: only job results count. Guard: R9 built.
- **S27** Recovery if the one server fails (PROPOSED): site and map unaffected (both on Cloudflare); OSM jobs may pause up to 7 days. Owner confirms. Guard: todo.

## 8. Trust, legal, privacy
- **S28** Brand is God's Atlas; never presented as God's Eye View; credit "built on the open-source God's Eye View". Trademark check of our naming and the rival comparison page: owner decides whether to get advice. Guard: brand test todo.
- **S29** Analytics only after consent; measure: search used, layer page opened, globe opened, layer switched on, card opened, source link followed, globe failed. Guard: consent test exists; events site_search, official_link_click, map_open, globe_failed (Base.astro, map/index.astro). Layer switch and card open happen inside the engine frame: not countable without editing it (S10).
- **S30** Accessibility: keyboard and screen reader reach every layer page and list without the 3D globe; focus visible; reduced motion respected. Guard: focus styles (site/tests/design.test.mjs), reduced motion in each animated component, globe frame named + list-page links before it (site/tests/privacy.test.mjs S30).

## 9. Non-goals
- **S31** No accounts, no paid tiers, no database or visitor backend, no new spending, no copying rival code, text, images, icons, colours or brand.

## 10. Release
- **S40** Launch only when: every S id is built or waived by the owner, the owner ticks the 17-item look-and-tick checklist on staging (phone + desktop; docs/chatgpt-prompts/2026-12-11-spec-and-infra-answer.md section 6), a fresh ChatGPT review says GO, and the owner says "go live". Guard: deploy-noindex gate exists.

## Owner decisions still open
S2 visitors, S4 the five launch experiences, S13 time per layer, S17 phone minimum, S27 recovery time, S28 trademark advice.
