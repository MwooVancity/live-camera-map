# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Deploy once per batch, at the end. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. OWNER 2026-12-13 look-and-tick checklist on staging (phone + desktop), then ChatGPT GO. Launch 12-19; no mid-work deploys. Done: S5 S6 S16 S19 S20 S23 S24 S25 S29 S30, review rows 27 -> 2 (P6 NPS video, P11 real phone). Server map now auto-redeploys when it lacks an entry (433a5c3).
2. OWNER: keys/logins: BODS, Network Rail, opentransportdata.swiss, ECMWF, Estonia DATEX, TDX, 511NY, UCDP, Fuel UK, Roundshot, Sweden, Ontario 511 (engine loader ready).
2b. OWNER emails 12-13: Gmail DRAFTS ready (owner says send): IAEA page link, GBIF reply, TrafficWatchNI ask; FAA asked twice, no third mail.
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: no new layers until scoreboard UNKNOWN is 0. (S21) trails + power lines: data/reference/osm-lines.json has LU 482 routes, 429 power lines.
9. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.


10. WAITING 2026-12-13 on: a share picture with open-licence imagery (live globe shot shows Esri/Maxar imagery, reuse not cleared). Tested 12-13: P7 near-dupes 2,015 same-name pairs within ~1 km, mostly real OSM points, merge rejected; PortWatch off; guides match SPEC.
11. WAITING 2026-12-13 on: launch 12-19 (feature freeze). After: engine extras: UCS satellite info (build-static-map.mjs:20), plane/ship photos, camera health on map cards (:247), map in visitor language, no reload on layer change. Esri imagery: owner-approved 11-24, 'Powered by Esri' credit seen on map 12-13; re-read Esri terms before ads.
12. OWNER 2026-12-13 licence check of 82 unknown sources: 13 allowed, 11 no, 58 unknown (quotes in gap-candidates.json notes). Live ones resting on your 11-24 yes with no named licence: Amsterdam camera positions ('openbaar, tenzij anders aangegeven'), Barcelona bikes (feed states no licence; City CC BY copy needs a token). Say keep or off.
13. WAITING 2026-12-13 on: next daily deploy, then re-walk. Agency walkthrough: hold the 5 drafts until deployed + re-walked. Engine card = 2 non-empty display.fields (formats.js:104): 'facts' added (status, capacity). Probe 'card' counts this label, so card proof shows a label, not facts. Legends: GBIF publishes no colour scale (none drawn). Stems are the engine design.

## Facts to keep
- 12-12 SPEC approved by owner. Speed plan (2026-12-12-speed-plan.md) a-f done 12-12 (deploy 21 min, browser 11 min); g health schedule skipped: hand deploys already reuse health (production.yml:98). Then docs/chatgpt-prompts/actions.json rows in SPEC order.
- 12-12 T11: layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T11 (P11) phone: emulator Android 15 (API 35) Chrome 124, SwiftShader. Cold: /layers/hazards/ load 1.3 s, preview globe 2.4 s; /map/ load 0.4-8.9 s; engine page load 3.7-4.8 s; Cesium globe BLACK at 70 s. Real phone needed.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. T05: R3 guard mapping-contract.test.mjs. T07: bg hook.

