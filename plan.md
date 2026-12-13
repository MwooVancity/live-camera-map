# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Deploy once per batch, at the end. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof. Review rows: docs/chatgpt-prompts/actions.json.
1. OWNER 2026-12-13 look-and-tick checklist on staging (phone + desktop; P11 real phone), then ChatGPT GO. Launch 12-19; no mid-work deploys.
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
15. WAITING 2026-12-13 on: the final server deploy (no mid-work deploys). Then open /api/gbfs + /api/inaturalist on the proxy allowlist (ops/proxy/nginx.allowlist.conf), add transit's one-click route, and measure bikes, inat, transitus vs ours (engine-deviations todo, TODO_MAX 3). Measured 12-13: tides, powerplants, airquality, flights, cityplanes, trainsus.
16. WAITING 2026-12-13 on: next deploy (screenshots must show the deployed layer). R16 backlog: 65 layers we supply need a design row in data/our-drawn.json (engine searched, why ours, design, screenshot phone + desktop, date); lower BACKLOG_MAX in tests/registry/our-drawn.test.mjs as each is done.

## Facts to keep
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. T05: R3 guard mapping-contract.test.mjs. T07: bg hook.

