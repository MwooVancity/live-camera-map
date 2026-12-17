# SPEC: God's Atlas (what the finished site is)

Approved by the owner 12-12; changes only with owner approval. Order of work: plan.md. How it is built: ARCHITECTURE.md. Per layer: layers.spec.json. Every rule has an id and a guard (test or "todo").

## 1. Product
- **S1** A free live-world atlas: what is happening on Earth now (hazards, weather, sky, sea, transport, infrastructure, road cameras) on a real 3D globe, with a plain page per layer and place. Guard: owner sign-off (S40).
- **S2** Visitors: people searching "earthquake map", "wildfire map", "road cameras near X", and map lovers. Guard: none (Search Console after go-live).
- **S3** At least as good as godsviewai.com and Argos Atlas on what they share (layers on a 3D globe, cards, time); better on free access, sources shown, nearby road cameras. Guard: owner look-and-tick.
- **S4** Excellent at launch: earthquakes, wildfires, severe weather warnings, flights, road cameras near a place. Guard: owner look-and-tick.

## 2. First minute and staying
- **S5** First screen: the product (globe or live map), one main action, one line saying what it is. No sign-up, no pop-up. Guard: site/tests/spec-guards.test.mjs S5.
- **S6** A stranger finds a subject or place without technical names (search + topic list). Guard: spec-guards S6.
- **S42** Visitors stay (owner 12-16): each page answers the search in the first screen, looks good on a phone, and offers an obvious next step (live globe, nearby camera, related layer). 
  Check: phone + desktop screenshots beside engine screenshots, judged by a fresh critic ("brutal visitor: would you stay?"; judges match to engine and function, never picks a look: engine first, deviation only with measured proof in DESIGN.md 2b); after go-live, one-page exits and time on page (Cloudflare analytics). A failing page is fixed before new pages are added. Guard: critic todo.

## 3. Pages
- **S7** Page types, one intent each, unique title and H1: home, topic hubs, one page per layer, /map/, camera lists by country/region/road, places, guides, sources, privacy, status. Guard: site tests (titles, canonicals).
- **S8** A layer page is useful without the globe: what it shows, data time, a list or summary, source and licence, nearby cameras, one "Open on the 3D globe" button for that layer. Guard: spec-guards S8.
- **S9** Only pages with real content are indexed; noindex until the owner says "go live". Guard: noindex and sitemap tests.

## 4. The globe (the real engine)
- **S10** The globe is the open-source God's Eye View engine, never edited (gev/ immutable), updated daily from upstream by gev-update.yml and never blocked (owner 12-16 hard rule: only a build or start failure holds an update; everything else ships, turns red, is fixed the same day); our layers are added at build time. Guard: tests/immutability, layer-looks test.
- **S11** Every layer opens in the engine from its page in one click, drawn with the right shape (layers.spec.json geometry). Guard: browser run (S41).
- **S12** Every engine layer has a legend and a card on tap: name, numbers with units, data time, source link, picture when offered. Guard: none, engine limit (no image field).
- **S13** Each layer shows its data time; history only where the source keeps it. Never fake history. Guard: R6 freshness; per-layer time todo.
- **S14** Every layer is drawn by the engine; exceptions in layers.spec.json with the reason. No second globe on pages. Guard: NOT_IN_ENGINE_MAX ratchet.
- **S15** A quiet layer page stays up and says why there is little or nothing now. Guard: site/tests/quiet-pages.test.mjs, empty-layers.test.mjs.

## 5. Phone
- **S16** Works at 390 px: no sideways scroll, 44 px targets, touch panels. Guard: phone checks; engine on phone via S41.
- **S17** Layer pages load fast on any phone; the globe opens on a mid-range Android; no WebGL = the page says so, the list still works. Guard: owner real phone.

## 6. Data
- **S18** Every layer has a named source and a licence row allowing our use. Non-commercial sources only with an owner approval that ends when ads start (today: OpenSky flights, Open-Meteo air model; data/owner-approvals.json). Guard: licensing + exclusion tests.
- **S19** No 0,0 or off-globe points, no duplicates, values in range (out of range = blanked). Guard: R5, value-ranges test.
- **S20** Old data never shown as current: slow data kept up to 30 days, dated; live parts hide when stale, with a reason. Guard: R6, site/tests/ago.test.mjs.
- **S21** Polite to upstream: published limits, one Overpass query at a time, no retry on 429/403, calls never grow with visitors (per-visitor nginx limit on quota routes). Guard: R8, scale tests.
- **S22** Credits on page and card; privacy page names every media host. Guard: rich-cards and privacy tests.

## 7. Reliability, speed, operations
- **S23** If a data job fails, the site stays up, says what is unavailable, keeps the last good data. Guard: quiet-pages, layers-retry, empty-layers tests.
- **S24** Rollback by docs/deploy/runbook.md, tried once. Guard: rollback-drill.yml.
- **S25** Daily deploy under 30 min, hand-started (code) deploy under 10 min; one daily rebuild (owner 12-17). Guard: ops/budget/check.mjs on real runs; tests/deploy/quick-deploy.test.mjs (nothing else starts production).
- **S26** CI tells the truth: only job results count. Guard: R9.
- **S27** One server (Hetzner) runs the map behind Cloudflare and restarts itself; no backup map (owner 12-16). Pages on Cloudflare stay up if it fails. Owner gets an uptime alert (owner item). Guard: Docker health checks.
- **S41** Proof is a picture (owner 12-16): a layer, page or engine update works only when its phone and desktop screenshots of the live site were looked at and show the data with no error label. A picture fail beats a machine pass. How: ARCHITECTURE.md. Guard: browser run saves shots; review step todo.

## 8. Trust, legal, privacy
- **S28** HARD RULE (owner 12-16): we are God's Atlas; no page or map ever shows "God's Eye". Credit: "an open-source 3D engine (MIT)" linking the repo. Guard: site/tests/spec-guards.test.mjs, ops/deploy/map-smoke.mjs (every server deploy and engine update), rename rules in ops/deploy/build-static-map.mjs.
- **S29** Analytics without cookies or a banner: Cloudflare Web Analytics only. Guard: site/tests/privacy.test.mjs.
- **S30** Keyboard and screen reader reach every layer page without the globe; focus visible; reduced motion respected. Guard: design and privacy tests.

## 9. Non-goals
- **S31** No accounts, paid tiers, visitor database, new spending, or copying rival code, text, images or brand.

## 10. Release
- **S40** Launch when every S id is built or waived, the owner ticks the look-and-tick list on the live site (phone + desktop), a fresh ChatGPT review says GO, and the owner says "go live". Guard: deploy noindex gate.
