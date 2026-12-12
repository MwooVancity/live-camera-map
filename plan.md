# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. WAITING 2026-12-12 on: wf_d78bd0bd. (S40) Round-2 left 12-12: T03 commit atlas-gap guard + report from run 48955903239; T02 airquality 0 rows (read deploy log); T06 T07 T08 T10 edits blocked by GEV-first hook in subagents; T08 parity rows+commit; T19 hook commit unpushed; T16 waits T20; T17 390 px; Q3 12 broken views; heat route.
1b. WAITING 2026-12-12 on: wf_d78bd0bd. (S40) Verifier refuted (edge tests not in commit): T04 T05 T09 T11 T13; T03 T02 T19 no commit.
2. OWNER: finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX; sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login; FAA WeatherCams email
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: overpass-api.de queue (502 08:5x). (S21) trails + power lines: Overpass run 12-12 08:47 UTC wrote data/reference/osm-lines.json (LU: 429 power-line ways, 0 hiking routes: query fixed to out body geom). Rerun when Overpass has room, then add layers + screenshots.
8. OWNER 2026-12-11: approve SPEC.md (8 PROPOSED decisions at its end). Building paused, except S10 below. Then work docs/chatgpt-prompts/actions.json rows in SPEC order.
12. WAITING 2026-12-12 on: workflow wf_d78bd0bd-c5b (sole writer). (S11) master prompts (2026-12-10-be-like-gev-master-answer.md), one per batch: P6 P11(phone) (P5 OWNER).
13. WAITING 2026-12-12 on: wf_d78bd0bd. (S40) T18 ChatGPT attack done (2026-12-12-round2-attack.md). Round 3 = trust audit, not broad rerun: A1 A2 A7 A8.
9. WAITING 2026-12-11 on: calcscrape and this session closing. Then move calcscrape, live-camera-map, tank-royale-* (+worktrees) to Desktop/Claude projects; rename ~/.claude/projects dirs. Keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.

## Facts to keep
- 12-12 T11: layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T11 (P11) phone: emulator Android 15 (API 35) Chrome 124, SwiftShader. Cold: /layers/hazards/ load 1.3 s, preview globe 2.4 s; /map/ load 0.4-8.9 s; engine page load 3.7-4.8 s; Cesium globe BLACK at 70 s (3.8 fps, tiles fetched). Real phone needed.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. Rebuilt dist open-globe 4/4; visual-parity +run 48940846115. T05: R3 guard mapping-contract.test.mjs. T07: one-background hook.
- 12-12 T01: 27 ids empty in run 48918226412 have live features (deploy 48962457321).
- 12-12 T12: Q9 Q10 source-time.test.mjs (time = card line 1, LineString).
- 12-12 T13: Q14 done (gev-parity pin adced13, complete, +54 file rows, 19 gone upstream: excl.). Q1 waits S14 (preview labelled). Q3: run 48955903239 146/158, broke eonet whales transitus bikes no2 seaice.
- 12-12 T14: Q5 Q7 S11 done. T17 Q16 redone.
- 12-12 T15: H3 done (data/host-limits.json). Left: quebec511 403.
- 12-12 T06 (R4c): alerts floodeng jmawarn keep outlines; engine `photo` guarded (T10, M9); P6 left: `video` field (hook blocked), live shot. Live engine-data alerts/floodeng/jmawarn = Points (layers.json 12-10 has no rings): rerun + shot.
