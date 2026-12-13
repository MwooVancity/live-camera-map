# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Deploy once per batch, at the end. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
0. WAITING 2026-12-12 on: site.yml + deploy after e4bba79 (one batch: quiet pages, S14 one globe, scoreboard, heritage, T13). (S40) Then check live: 8 ex-404 pages, /scoreboard.json. Next gaps: alerts 514/761, nuclear 373/383. Reopened A1 A2 P1 A8 P8.
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. TODO 2026-12-12 No mid-work deploys (owner 12-12): daily auto deploy only, final deploy before go-live. (S40) Launch 12-19. Owner defaults: S2 S4 S13 S17 S27 S28. Done 12-12: S20 S23 S6 (search, c7d05fc), S5 home count. Mine: S12 legend/card (probe fix d41d1a5), S16 S17 phone, S5 S6 first screen, S19 ranges, S29 events, S30 a11y, S24 rollback, S25 heartbeat. Then owner checklist + ChatGPT GO.
1b. WAITING 2026-12-12 on: browser run 49048924740 (5 layers, new overlay-paint detector 7d77081). (S40) A8 card proof: 34 of 83 layers no card in run 48985466628; probe guesses screen points (tests/browser/engine-layers.browser.test.mjs:72). Use the engine's own pick (gev/src/render/cesium/nativeClick.js). T05 390 px shot.
2. OWNER: finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX; sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login; FAA WeatherCams email
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: no new layers until scoreboard UNKNOWN is 0. (S21) trails + power lines: data/reference/osm-lines.json has LU 482 routes, 429 power lines.
12. WAITING 2026-12-12 on: a CI run with the NPS key (does isStreaming give a stream URL?). (S11) P6: only radio + npscams carry stream data. P11 P5 OWNER.
9. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.


## Facts to keep
- 12-12 SPEC approved by owner. Speed plan (2026-12-12-speed-plan.md) a-f done 12-12 (deploy 21 min, browser 11 min); g health schedule skipped: hand deploys already reuse health (production.yml:98). Then docs/chatgpt-prompts/actions.json rows in SPEC order.
- 12-12 T11: layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T11 (P11) phone: emulator Android 15 (API 35) Chrome 124, SwiftShader. Cold: /layers/hazards/ load 1.3 s, preview globe 2.4 s; /map/ load 0.4-8.9 s; engine page load 3.7-4.8 s; Cesium globe BLACK at 70 s. Real phone needed.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. T05: R3 guard mapping-contract.test.mjs. T07: bg hook.
- 12-12 T12: Q9 Q10 source-time.test.mjs (time = card line 1, LineString).

- 12-12 R4c: live alerts/floodeng/jmawarn have Polygon/MultiPolygon (T11 read). P6 left: `video` field, live shot.
