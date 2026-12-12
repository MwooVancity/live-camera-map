# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth for HOW to build: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. WAITING 2026-12-12 on: hook fix (worktree engine pin blocks commits). Gaps T01-T26: data/gap-report.json.
2. OWNER: finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX; sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login.; email FAA WeatherCams for permission
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". Consent box built 12-10. IAEA wants the nuclear page link (s.m.r.zaidi@iaea.org): reply with it.
6. WAITING 2026-12-12 on: overpass-api.de queue (502 at 07:5x UTC; retry by hand later). (S21) trails + power lines: ops/importers/osm-lines.mjs + monthly osm-lines.yml (Luxembourg only), overpass-api.de (owner 12-12). Next: run it once, then add trails/powerlines layers, screenshots.
6. NOW (S21) trails + power lines: Overpass run 12-12 08:47 UTC wrote data/reference/osm-lines.json (LU: 429 power-line ways, 0 hiking routes; count query said 483 routes, so the relation parse in ops/importers/osm-lines.mjs rowsOf() has a bug). Fix it, then add layers + screenshots.
8. OWNER 2026-12-11: approve SPEC.md (8 PROPOSED decisions at its end). Building paused, except S10 below. Then work docs/chatgpt-prompts/actions.json rows in SPEC order.
12. WAITING 2026-12-12 on: workflow run wf_ced2f86e-41a (sole writer). (S11) master prompts (2026-12-10-be-like-gev-master-answer.md), one per batch: P6 P11 P12 P14 (P5 OWNER).
13. WAITING 2026-12-12 on: workflow run wf_ced2f86e-41a. (S40) run .claude/workflows/atlas-finish.js until its critic finds nothing.
9. WAITING 2026-12-11 on: calcscrape and this session closing. Then: move calcscrape(+wt1/wt2, worktree repair), live-camera-map(+worktrees, backup), tank-royale-* to Desktop/Claude projects; rename matching ~/.claude/projects dirs. Keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.

## Facts to keep
- 12-12 T11: P2+D1 matrix = layers.spec.json, test layers-spec. 70/78 linked; 14 native = engine's own fetch.
- 12-12 T2: browser run 48928016910: 132/132 ok. +6 engine layers drawn live (run 48934432910): aqhi caalerts news powerplants tides viewpoints. airquality 0 rows; T02 fix: live check pending.
- 12-12 T03: +eonet transitus whales bikes + no2 seaice (GIBS tiles) in engine; ratchet 5. Left: aurora spacewx drought need chart route; heat (GIBS fire = .mvt); gbif (map CSP test bans api.gbif.org); browser proof.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard ops/harness/site-ci.test.mjs (map clone, gate reads job). T05: R3 guard tests/registry/mapping-contract.test.mjs. T07: one-background hook.
- 12-12 T15 (P9): data/host-limits.json spaces requests; H3: verify iNat, adsb.lol, EIA, NWS, 511.
- 12-12 T12: P3 data/engine-runtime-inventory.json; G15 cameras->engine; G8 line unproven, time blocked.
- 12-12 T09: packet 2 answer saved in 2026-12-11-parity-and-refactor.md; rows Q1-Q16 (9 todo). Verdict: not near parity; browser-prove every layer first.
- 12-10 OSM: viewpoints from our planet pass (cron 2nd monthly, ops/deploy/osm-monthly.sh); parks from Wikidata (OSM outlines need >1.7 GB RAM); trails/power lines cut. ODbL layers offered at /data/odbl/.
- 12-12 T06 (R4c): alerts floodeng jmawarn keep outlines; engine features carry `photo`, card photo patch in gev-static.vite.config.mjs. Left: deploy + live screenshot; wmowarn feed has no polygons.
- ChatGPT 12-08 licence audit: 22 allowed, 2 not, 13 need permission, 69 unverified. 12-08: NIFC ON (licenseInfo only a disclaimer); OpenAQ keep ON with written yes, but its terms bar "substantially duplicate or directly compete" use of the hosted API: owner aware.
