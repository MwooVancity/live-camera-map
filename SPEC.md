# SPEC: God's Atlas (what the finished site is)

Owner 12-20: "We are literally just the engine. With some extra benefits." Changes only with owner approval. Order of work: plan.md. How it is built: ARCHITECTURE.md. Every rule has an id and a guard (test or "todo"). Every page, list and layer of our own was removed 12-20.

## Product
- **S1** The open-source engine, hosted free on the web: what is happening on Earth now on a real 3D globe, plus a plain page per layer. Guard: owner sign-off (S40).
- **S2** Visitors: people searching "earthquake map", "wildfire map" and the like, and map lovers. Guard: none (Search Console after go-live).
- **S3** The same globe as godseyeview.ai, free, with no install. Guard: owner look-and-tick.
- **S4** Excellent at launch: earthquakes, fires, storms, flights. Guard: owner look-and-tick.
- **S5** First screen: one main action (open the globe), one line saying what it is. No sign-up, no pop-up. Guard: site/tests/spec-guards.test.mjs S5.
- **S6** A stranger finds a subject or place without technical names (search + topic list). Guard: spec-guards S6.
- **S42** Visitors stay (owner 12-16): each page answers the search in the first screen, looks good on a phone, and offers one obvious next step. Check: phone + desktop screenshots beside engine screenshots, judged by a fresh critic ("brutal visitor: would you stay?"). Guard: tests/browser/layer-pages.browser.mjs; critic todo.

## Pages
- **S7** Page types, one intent each, unique title and H1: home, all layers, one page per layer, /map/, /globe/, sources, about, privacy, the Argos comparison. Guard: site tests (titles, canonicals).
- **S8** A layer page says what the layer shows, what it does not, who provides the data, and has one "Open on the 3D globe" button and the same layer in a frame. Guard: site/tests/open-globe.test.mjs.
- **S9** Only pages with real content are indexed; noindex until the owner says "go live". Guard: noindex and sitemap tests.

## The globe (the real engine)
- **S10** The engine is never edited (gev/ immutable), updated daily by gev-update.yml and never blocked (owner 12-16: only a build or start failure holds an update; everything else ships, turns red, is fixed the same day). Guard: tests/immutability.
- **S11** Every layer page opens that layer in the engine in one click. Guard: tests/registry/layer-links-engine.test.mjs, browser run (S41).
- **S14** Every layer is the engine's own; legends, cards, data times and empty states are the engine's. We add no layer.
- **S43** User first (owner 12-20): a layer is ready only when a person used it as a visitor, every button and view, on phone and desktop, beside the engine's own site, and it worked and looked right. Guard: hook-truth.mjs, ops/reports/layer-walk.mjs (hard rule R15), ops/reports/side-by-side.mjs, plus the journey check after each deploy.

## Phone
- **S16** Works at 390 px: no sideways scroll, 44 px targets. Guard: phone checks; engine on phone via S41.
- **S17** Layer pages load fast on any phone; no WebGL = the page says so, the text still works. Guard: owner real phone.

## Data
- **S18** Every layer has a named source and a licence row allowing our use. Non-commercial sources only with an owner approval that ends when ads start (data/owner-approvals.json). Guard: licensing + exclusion tests.
- **S21** Polite to upstream: the engine's own limits and cache, a per-visitor nginx limit on quota routes, no retry on 429/403. Guard: R8.
- **S22** Credits in the engine's "Data attribution" list and on /sources/; the privacy page names every media host. Guard: privacy tests.

## Running it
- **S23** If the map server is down, the pages stay up and say so.
- **S24** Rollback by docs/deploy/runbook.md, tried once. Guard: rollback-drill.yml.
- **S25** A deploy takes under 10 min. Guard: ops/budget/check.mjs on real runs; tests/deploy/quick-deploy.test.mjs.
- **S26** CI tells the truth: only job results count. Guard: R9.
- **S27** One server (Hetzner) runs the map behind Cloudflare and restarts itself; no backup map (owner 12-16). Pages on Cloudflare stay up if it fails. Uptime alert = owner item. Guard: Docker health checks.
- **S41** Proof is a picture (owner 12-16): a layer, page or engine update works only when its phone and desktop screenshots of the live site were looked at and show the data with no error label. A picture fail beats a machine pass. Guard: browser run saves shots; review step todo.

## Trust, legal, privacy
- **S28** HARD RULE (owner 12-16): we are God's Atlas; no page or map ever shows "God's Eye". Credit: "an open-source 3D engine (MIT)" linking the repo. Guard: site/tests/spec-guards.test.mjs, ops/deploy/map-smoke.mjs, rename rules in ops/deploy/rebrand-dist.mjs.
- **S29** Analytics without cookies or a banner: Cloudflare Web Analytics only. Guard: site/tests/privacy.test.mjs.
- **S30** Keyboard and screen reader reach every layer page without the globe; focus visible; reduced motion respected. Guard: design and privacy tests.
- **S31** No accounts, paid tiers, visitor database, new spending, or copying rival code, text, images or brand.

## Release
- **S40** Launch when every S id is built or waived, the owner ticks the look-and-tick list on the live site (phone + desktop), a fresh ChatGPT review says GO, and the owner says "go live". Guard: deploy noindex gate.
