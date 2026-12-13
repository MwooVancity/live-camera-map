# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Deploy once per batch, at the end. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
1. OWNER 2026-12-13 look-and-tick checklist on staging (phone + desktop), then ChatGPT GO. Launch 12-19; no mid-work deploys.
2. OWNER: keys/logins: BODS, Network Rail, opentransportdata.swiss, ECMWF, Estonia DATEX, TDX, 511NY, UCDP, Fuel UK, Roundshot, Sweden, Ontario 511 (engine loader ready).
2b. OWNER 12-13: 5 Gmail drafts (IAEA, GBIF, TrafficWatchNI, Global Fishing Watch, Gatineau) HELD until item 13 passes. Freesound: their form. Amsterdam cameras + Barcelona bikes: keep or off. Analytics popup is the law with Google Analytics: keep, or switch to cookieless Cloudflare Web Analytics (no popup).
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: no new layers until scoreboard UNKNOWN is 0. (S21) trails + power lines: data/reference/osm-lines.json has LU 482 routes, 429 power lines.
9. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.


10. WAITING 2026-12-13 on: a share picture with open-licence imagery (live globe shot shows Esri/Maxar imagery, reuse not cleared).
11. WAITING 2026-12-13 on: launch 12-19 (feature freeze). After: engine extras: UCS satellite info (build-static-map.mjs:20), plane/ship photos, camera health on map cards (:247), map in visitor language, no reload on layer change. Esri imagery: owner-approved 11-24, 'Powered by Esri' credit seen on map 12-13; re-read Esri terms before ads.
13. WAITING 2026-12-13 on: next daily deploy. Then re-walk nuclear, wildlife, map, home as an agency would (phone + desktop): card shows facts, GBIF credit, layer title; then drafts go. Fix probe: 'card' must need a facts line.
14. OWNER 2026-12-13 licences: 11 high-value checked, none cleared (notes in gap-candidates.json). Need signed agreements: 511NY, Michigan, Panomax. No terms (ask): MN 511, COtrip, AISStream. eBird likely no. 36 low-value parked. Test licence-email-sync guards emailed yeses.
15. TODO S14 2026-12-13 engine-usage audit after item 14: Data Library entries vs gev/docs/DATA-LIBRARY.md; map embed + popups vs embed.js/firstRunExperience.js; our importers vs engine sources. Each finding needs gev file:line + the engine's own function run on real data.

## Facts to keep
- 12-12 SPEC approved by owner. Speed plan (2026-12-12-speed-plan.md) a-f done 12-12 (deploy 21 min, browser 11 min); g health schedule skipped: hand deploys already reuse health (production.yml:98). Then docs/chatgpt-prompts/actions.json rows in SPEC order.
- 12-12 T11: layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T11 (P11) phone: emulator Android 15 (API 35) Chrome 124, SwiftShader. Cold: /layers/hazards/ load 1.3 s, preview globe 2.4 s; /map/ load 0.4-8.9 s; engine page load 3.7-4.8 s; Cesium globe BLACK at 70 s. Real phone needed.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. T05: R3 guard mapping-contract.test.mjs. T07: bg hook.

