# SPEC: God's Atlas (what the finished site is)

Owner 12-20: "We are literally just the engine. With some extra benefits." Changes only with owner approval. Order of work: plan.md. How it is built: ARCHITECTURE.md. Every rule has an id and a guard (test or "todo"). Camera, road, place, guide and status pages were removed 12-20.

## Product
- **S1** The open-source engine, hosted free on the web: what is happening on Earth now on a real 3D globe, plus a plain page per layer. Guard: owner sign-off (S40).
- **S2** Visitors: people searching "earthquake map", "wildfire map" and the like, and map lovers. Guard: none (Search Console after go-live).
- **S3** At least as good as godseyeview.ai, godsviewai.com and Argos Atlas on what they share. Guard: owner look-and-tick.
- **S4** Excellent at launch: earthquakes, wildfires, severe weather warnings, flights. Guard: owner look-and-tick.
- **S5** First screen: one main action (open the globe), one line saying what it is. No sign-up, no pop-up. Guard: site/tests/spec-guards.test.mjs S5.
- **S6** A stranger finds a subject or place without technical names (search + topic list). Guard: spec-guards S6.
- **S42** Visitors stay (owner 12-16): each page answers the search in the first screen, looks good on a phone, and offers one obvious next step. Check: phone + desktop screenshots beside engine screenshots, judged by a fresh critic ("brutal visitor: would you stay?"). Guard: tests/browser/layer-pages.browser.mjs; critic todo.

## Pages
- **S7** Page types, one intent each, unique title and H1: home, topic hubs, one page per layer, /map/, /globe/, sources, about, privacy, the Argos comparison. Guard: site tests (titles, canonicals).
- **S8** A layer page is useful without the globe: what it shows, data time, a list or summary, source and licence, one "Open on the 3D globe" button for that layer. Guard: spec-guards S8.
- **S9** Only pages with real content are indexed; noindex until the owner says "go live". Guard: noindex and sitemap tests.

## The globe (the real engine)
- **S10** The engine is never edited (gev/ immutable), updated daily by gev-update.yml and never blocked (owner 12-16: only a build or start failure holds an update; everything else ships, turns red, is fixed the same day). Guard: tests/immutability, layer-looks test.
- **S11** Every layer opens in the engine from its page in one click, drawn with the right shape. Guard: browser run (S41).
- **S12** Every engine layer has a legend and a card on tap: name, numbers with units, data time, source link. Guard: none, engine limit (no image field).
- **S13** Each layer shows its data time. Never fake history. Guard: R6 freshness.
- **S14** Every layer is drawn by the engine; exceptions carry a reason. No second globe on pages. Guard: NOT_IN_ENGINE_MAX ratchet.
- **S15** A quiet layer page stays up and says why there is little or nothing now. Guard: site/tests/quiet-pages.test.mjs, empty-layers.test.mjs.

## Phone
- **S16** Works at 390 px: no sideways scroll, 44 px targets. Guard: phone checks; engine on phone via S41.
- **S17** Layer pages load fast on any phone; no WebGL = the page says so, the list still works. Guard: owner real phone.

## Data
- **S18** Every layer has a named source and a licence row allowing our use. Non-commercial sources only with an owner approval that ends when ads start (data/owner-approvals.json). Guard: licensing + exclusion tests.
- **S19** No 0,0 or off-globe points, no duplicates, values in range (out of range = blanked). Guard: R5, value-ranges test.
- **S20** Old data never shown as current: slow data kept up to 30 days, dated; live parts hide when stale, with a reason. Guard: R6, site/tests/ago.test.mjs.
- **S21** Polite to upstream: published limits, one Overpass query at a time, no retry on 429/403, calls never grow with visitors (per-visitor nginx limit on quota routes). Guard: R8, scale tests.
- **S22** Credits on page and card; privacy page names every media host. Guard: rich-cards and privacy tests.

## Running it
- **S23** If a data job fails, the site stays up, says what is unavailable, keeps the last good data. Guard: quiet-pages, layers-retry, empty-layers tests.
- **S24** Rollback by docs/deploy/runbook.md, tried once. Guard: rollback-drill.yml.
- **S25** Daily deploy under 30 min, hand-started deploy under 10 min; one daily rebuild (owner 12-17). Guard: ops/budget/check.mjs on real runs; tests/deploy/quick-deploy.test.mjs.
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
