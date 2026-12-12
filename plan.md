# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
0. WAITING 2026-12-12 on: browser run 48985466628. (S40) PLAN = data/scoreboard.json (unknown never green). 20k cap: spread over globe (bc212c2); next: 1-layer GeoParquet partition prototype (engine DATA-LIBRARY.md). No new layers until UNKNOWN is 0. Reopened A1 A2 P1 A8 P8.
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. WAITING 2026-12-12 on: deploy 48984080545. (S40) Left 12-12: A1 importer caps deleted (1014b64, 75c3397), live after next deploy; T13 heat engine route; P6 video: engine card has no media key (library manifest DISPLAY_KEYS line 200), so video goes on our layer pages; T06 T07 T08 T10 UI edits not done.
1b. WAITING 2026-12-12 on: browser run 48982664901. (S40) Proof gaps: A8 browser card proof (data/browser-proof.json); T05 390 px reason shot.
2. OWNER: finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX; sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login; FAA WeatherCams email
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: no new layers until scoreboard UNKNOWN is 0. (S21) trails + power lines: data/reference/osm-lines.json has LU 482 routes, 429 power lines.
12. WAITING 2026-12-12 on: a CI run with the NPS key (does isStreaming give a stream URL?). (S11) P6: only radio + npscams carry stream data. P11 P5 OWNER.
13. WAITING 2026-12-12 on: browser run 48982664901. (S40) Trust audit rows A1 A8 (items 1, 1b).
9. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.

14. WAITING 2026-12-12 on: deploy 49024041457. (S11) Engine-way refactor (ARCHITECTURE.md data rule). a) then check whales milair wildfire read engine copies.
14b. (S11) Next: c) 13 MERGE layers (audit file); d) R3 R5 R6 R8, gev:view, an=, sl=; e) terms, 20 UNKNOWN cameras. Cameras stay ours 12-12: GEV loaders give raw codes as names, no road, no licence recheck (Toronto checked); caltrans tfl austin calgary GEV-capped.

## Facts to keep
- 12-12 SPEC approved by owner. Speed plan (2026-12-12-speed-plan.md) a-f done 12-12 (deploy 21 min, browser 11 min); g health schedule skipped: hand deploys already reuse health (production.yml:98). Then docs/chatgpt-prompts/actions.json rows in SPEC order.
- 12-12 T11: layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T11 (P11) phone: emulator Android 15 (API 35) Chrome 124, SwiftShader. Cold: /layers/hazards/ load 1.3 s, preview globe 2.4 s; /map/ load 0.4-8.9 s; engine page load 3.7-4.8 s; Cesium globe BLACK at 70 s. Real phone needed.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. T05: R3 guard mapping-contract.test.mjs. T07: bg hook.
- 12-12 T01: 27 once-empty ids live (deploy 48962457321); live /map/ map-empty={} so no reason banner to show. T19: no unpushed hook commit in repo.
- 12-12 T12: Q9 Q10 source-time.test.mjs (time = card line 1, LineString).

- 12-12 R4c: live alerts/floodeng/jmawarn have Polygon/MultiPolygon (T11 read). P6 left: `video` field, live shot.
