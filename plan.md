# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth for HOW to build: ops/harness/hard-rules.json (16 rules, test ops/harness/hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
2. OWNER: finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX; sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login.; email FAA WeatherCams for permission
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". Consent box built 12-10. IAEA wants the nuclear page link (s.m.r.zaidi@iaea.org): reply with it.
6. WAITING 2026-12-12 on: Overpass importer agent building it now. (S21) trails + power lines from overpass-api.de: 12-12 test query OK (Luxembourg: 621 power-line ways, 483 hiking routes; Dresel gave 1,004/731, compare). Build monthly importer, 1 query at a time, RATE-OK, stop on 429/403.
7. OWNER: GitHub drops our schedules (24 h: health 2/48, freshness 1/24, deploy 1/8). Server cron now triggers them (ops/deploy/gh-trigger.sh) once the owner puts a fine-grained token (Actions read+write, this repo) in /root/.gh-dispatch-token.
8. OWNER 2026-12-11: approve SPEC.md (8 PROPOSED decisions at its end). Building paused, except S10 below. Then work docs/chatgpt-prompts/actions.json rows in SPEC order.
12. WAITING 2026-12-12 on: workflow run wf_ced2f86e-41a (sole writer). (S11) master prompts (2026-12-10-be-like-gev-master-answer.md), one per batch: P1 P4 P6 P9 P11 P12 P14 (P5 OWNER).
13. WAITING 2026-12-12 on: workflow run wf_ced2f86e-41a. (S40) run .claude/workflows/atlas-finish.js until its critic finds nothing.
9. WAITING 2026-12-11 on: calcscrape and this session closing. Then: move calcscrape(+wt1/wt2, worktree repair), live-camera-map(+worktrees, backup), tank-royale-* to Desktop/Claude projects; rename matching ~/.claude/projects dirs. Keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.

## Facts to keep
- 12-12 T11: P2+D1 matrix = layers.spec.json (url feeds fields card done.route), test layers-spec. 70/78 linked; 14 native = engine's own fetch.
- 12-12 T2: browser run 48928016910: 132/132 ok. +6 engine layers drawn live (run 48934432910 after server-deploy 48934116839): aqhi caalerts news powerplants tides viewpoints. airquality in engine but 0 rows.
- 12-12 T03: +eonet transitus whales in engine (terms pages read, ratchet 8). Left: bikes (Bicing+BiciMAD terms pages not found); aurora drought heat spacewx gbif no2 seaice need a chart/tile route; no browser proof yet.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13). T08: R14 guard ops/harness/site-ci.test.mjs (map clone, gate reads job).
- 12-12 T12: P3 data/engine-runtime-inventory.json; G15 cameras->engine (ga-cameras.mjs, live after deploy); G8 line unproven, time blocked.
- 12-12 T09: packet 2 answer saved in 2026-12-11-parity-and-refactor.md; rows Q1-Q16 (9 todo). Verdict: not near parity; browser-prove every layer first.
- 12-10 OSM: viewpoints from our planet pass (cron 2nd monthly, ops/deploy/osm-monthly.sh); parks from Wikidata (OSM outlines need >1.7 GB RAM); trails/power lines cut. ODbL layers offered at /data/odbl/.
- OSM verdict 12-10 (packet 2026-12-10-own-overpass.md): no Overpass, no new IP; own server passes only. Owner: no new spend.
- ChatGPT 12-08 licence audit: 22 allowed, 2 not, 13 need permission, 69 unverified. Rechecked 12-08: NIFC keep ON (arcgis licenseInfo is only a disclaimer); OpenAQ keep ON with written yes, but its terms bar "substantially duplicate or directly compete" use of the hosted API: owner aware.
