# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth for HOW to build: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. WAITING 2026-12-12 on: hook fix (worktree engine pin blocks commits). Gaps T01-T26: data/gap-report.json.
2. OWNER: finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX; sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login.; email FAA WeatherCams for permission
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". Consent box built 12-10. IAEA wants the nuclear page link (s.m.r.zaidi@iaea.org): reply with it.
6. WAITING 2026-12-12 on: overpass-api.de queue (502 08:5x). (S21) trails + power lines: Overpass run 12-12 08:47 UTC wrote data/reference/osm-lines.json (LU: 429 power-line ways, 0 hiking routes: query fixed to out body geom). Rerun when Overpass has room, then add layers + screenshots.
8. OWNER 2026-12-11: approve SPEC.md (8 PROPOSED decisions at its end). Building paused, except S10 below. Then work docs/chatgpt-prompts/actions.json rows in SPEC order.
12. WAITING 2026-12-12 on: workflow run wf_ced2f86e-41a (sole writer). (S11) master prompts (2026-12-10-be-like-gev-master-answer.md), one per batch: P6 P11(phone) (P5 OWNER).
13. WAITING 2026-12-12 on: workflow wf_fa7afcc0-43b. (S40) Rerun atlas-finish until critic is empty; then ChatGPT attacks results.
9. WAITING 2026-12-11 on: calcscrape and this session closing. Then: move calcscrape(+wt1/wt2, worktree repair), live-camera-map(+worktrees, backup), tank-royale-* to Desktop/Claude projects; rename matching ~/.claude/projects dirs. Keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.

## Facts to keep
- 12-12 T11 (T05 corrected): layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T2: browser run 48928016910: 132/132 ok. +6 engine layers drawn live (run 48934432910): aqhi caalerts news powerplants tides viewpoints. airquality 0 rows; T02 fix: live check pending.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. Rebuilt dist open-globe 4/4; visual-parity +run 48940846115. T05: R3 guard mapping-contract.test.mjs. T07: one-background hook.
- 12-12 T15 (P9): data/host-limits.json spaces requests; H3: verify iNat, adsb.lol, EIA, NWS, 511.
- 12-12 T12: P3 engine-runtime-inventory.json; G15 cameras->engine; Q9 Q10 source-time.test.mjs: every feature has time (card line 1), LineString. Left: browser shot.
- 12-12 T13: Q14 done (gev-parity pin adced13, complete, +54 file rows, 19 gone-upstream excluded). Q1 waits S14 (preview labelled). Q3: run 48955903239 146/158, broken eonet whales transitus bikes no2 seaice.
- 12-10 OSM: viewpoints from our planet pass (cron 2nd monthly, ops/deploy/osm-monthly.sh); parks from Wikidata (OSM outlines need >1.7 GB RAM); trails/power lines cut. ODbL layers offered at /data/odbl/.
- 12-12 T06 (R4c): alerts floodeng jmawarn keep outlines; engine `photo` guarded (T10, M9); P6 left: `video` field (hook blocked), live shot. T05 12-12: godsatlas.com/engine-data/{alerts,floodeng,jmawarn}.geojson = Points only; data/conditions/layers.json (12-10) has no rings. Left: rerun + live screenshot; wmowarn no polygons.
