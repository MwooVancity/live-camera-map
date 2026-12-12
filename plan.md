# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
0. WAITING 2026-12-12 on: owner pick A/B/C for the 20k cap + browser run 48980453048. (S40) THE PLAN = data/scoreboard.json (PASS only if coverage, browser, card, licence pass; unknown never green). 12-12: PASS 0, FAIL 3, PARTIAL 6, UNKNOWN 69. No new layers until UNKNOWN is gone. Reopened A1 A2 P1 A8 P8.
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. WAITING 2026-12-12 on: deploy 48980888853. (S40) Left 12-12: A1 importer caps deleted (1014b64, 75c3397), live after next deploy; T13 heat engine route; P6 video: engine card has no media key (library manifest DISPLAY_KEYS line 200), so video goes on our layer pages; T06 T07 T08 T10 UI edits not done.
1b. WAITING 2026-12-12 on: browser run 48982664901. (S40) Proof gaps: A8 browser card proof (data/browser-proof.json); T05 390 px reason shot.
2. OWNER: finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX; sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login; FAA WeatherCams email
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: no new layers until scoreboard UNKNOWN is 0. (S21) trails + power lines: data/reference/osm-lines.json has LU 482 routes, 429 power lines.
8. (S11) SPEC approved by owner 12-12. Speed plan agreed (2026-12-12-speed-plan.md): a one build, b browser shards, c layer state file, d done-check, e parity to CI, f deploy SHA gate, g health schedule. Then docs/chatgpt-prompts/actions.json rows in SPEC order.
12. (S11) master prompts P6 (video on layer pages) P11 (phone, OWNER) P5 (OWNER).
13. WAITING 2026-12-12 on: browser run 48982664901. (S40) Trust audit rows A1 A8 (items 1, 1b).
9. WAITING 2026-12-11 on: calcscrape and this session closing. Then move calcscrape, live-camera-map, tank-royale-* (+worktrees) to Desktop/Claude projects; rename ~/.claude/projects dirs. Keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.

## Facts to keep
- 12-12 T11: layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T11 (P11) phone: emulator Android 15 (API 35) Chrome 124, SwiftShader. Cold: /layers/hazards/ load 1.3 s, preview globe 2.4 s; /map/ load 0.4-8.9 s; engine page load 3.7-4.8 s; Cesium globe BLACK at 70 s. Real phone needed.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. T05: R3 guard mapping-contract.test.mjs. T07: bg hook.
- 12-12 T01: 27 once-empty ids live (deploy 48962457321); live /map/ map-empty={} so no reason banner to show. T19: no unpushed hook commit in repo.
- 12-12 T12: Q9 Q10 source-time.test.mjs (time = card line 1, LineString).
- 12-12 T13: Q14 done (gev-parity pin adced13, complete, +54 file rows, 19 gone upstream: excl.). Q1 waits S14; M11 done (built-page label test). Q3: 146/158; T12: 6 broken = live bundle stale: server-deploy dies on compose YAML (fixed); geometry gaps 0.
- 12-12 T14: Q5 Q7 S11 done. T17 Q16 redone.
- 12-12 T15: H3 done (data/host-limits.json). Left: quebec511 403.

- 12-12 R4c: live alerts/floodeng/jmawarn have Polygon/MultiPolygon (T11 read). P6 left: `video` field, live shot.