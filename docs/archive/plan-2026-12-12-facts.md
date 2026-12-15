# plan.md facts moved out 2026-12-12 (T11, 4 KB cap)
- Gap tracker 12-08: 38 candidates licence-allowed, 106 unknown (check after). emsc-lastquake, us-drought marked built.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, Windy).
- 12-10 live check (curl godsatlas.com): noindex on; NO2, sea ice, GBIF, ports, snow depth, nuclear layers live; cameras AZ 678, WI 461, AK 658, MB 47, NB 66.

- ChatGPT 12-08 licence audit: 22 allowed, 2 not, 13 need permission, 69 unverified. 12-08: NIFC ON (licenseInfo only a disclaimer); OpenAQ keep ON with written yes, but its terms bar "substantially duplicate or directly compete" use of the hosted API: owner aware.
- 12-12 T09: packet 2 answer saved in 2026-12-11-parity-and-refactor.md; rows Q1-Q16 (9 todo). Verdict: not near parity; browser-prove every layer first.
- 12-12 T15 (P9): data/host-limits.json spaces requests; H3: verify iNat, adsb.lol, EIA, NWS, 511.
- 12-10 OSM: viewpoints from our planet pass (cron 2nd monthly, ops/deploy/osm-monthly.sh); parks from Wikidata (OSM outlines need >1.7 GB RAM); trails/power lines cut. ODbL layers offered at /data/odbl/.
- 12-12 T2: browser run 48928016910: 132/132 ok. +6 engine layers drawn live (run 48934432910): aqhi caalerts news powerplants tides viewpoints. airquality 0 rows; T02 fix: live check pending.
- 12-12 T01: 27 once-empty ids live (deploy 48962457321); live /map/ map-empty={} so no reason banner to show. T19: no unpushed hook commit in repo.
- 2026-12-12 14b done live (deploy 49041481386): eonet lib=00, volcano lib=01, NSW 252, whales 59, milair 51 from engine copies (200 OK), wildfire 2 near CA pages by design, legends in map bundle index-DmCIierR.js, an= pin in map-params JS.
- 2026-12-12 source totals (4 agents, one request each): known airports? by-design 5282; gvp 1209=live; jmacams 95=live; tides 239=live; coral 214=live; heritage 3345 (fixed to 3336 b93a48f); alerts 761 vs 514 grouped; dwdwarn moves hourly; airquality/evocm/npscams/nukeout need keys; by-design filters: borderwait eonet(30 days) faastatus safecast meteors phenocam wmowarn bolides airspace.
- 2026-12-13 full browser run 49073528207: card on 46 of 85 layers (both views), 0 broken; zoom-in layers 10/10 views ok (49073262626) after server-deploy 49073040702. Deploy 34 min (49065345839) was build variance: 694 s vs 513 s next run, same code; a build cache measured locally 248 s with and without, not shipped.

- 12-12 T12: Q9 Q10 source-time.test.mjs (time = card line 1, LineString).
- 12-12 R4c: live alerts/floodeng/jmawarn have Polygon/MultiPolygon (T11 read). P6 left: `video` field, live shot.

- 12-13 Tested 12-13: P7 near-dupes 2,015 same-name pairs within ~1 km, mostly real OSM points, merge rejected; PortWatch off; guides match SPEC.
- 12-13 Done: S5 S6 S16 S19 S20 S23 S24 S25 S29 S30, review rows 27 -> 2 (P6 NPS video, P11 real phone). Server map now auto-redeploys when it lacks an entry (433a5c3).

- 12-12 SPEC approved by owner. Speed plan (2026-12-12-speed-plan.md) a-f done 12-12 (deploy 21 min, browser 11 min); g health schedule skipped: hand deploys already reuse health (production.yml:98). Then docs/chatgpt-prompts/actions.json rows in SPEC order.
- 12-12 T11: layers.spec.json 78 rows: 73 engine-linked (59 library + 14 native), 5 none; 70 have a page. Test layers-spec 78 OK.
- 12-12 T11 (P11) phone: emulator Android 15 (API 35) Chrome 124, SwiftShader. Cold: /layers/hazards/ load 1.3 s, preview globe 2.4 s; /map/ load 0.4-8.9 s; engine page load 3.7-4.8 s; Cesium globe BLACK at 70 s. Real phone needed.
- 12-12 T09: engine draws aurora spacewx drought (one-card datasets) + gbif tiles (CSP: api.gbif.org only); ratchet 1. Left: heat (every GIBS fire layer is .mvt, read 12-12); browser proof of the 4.

## plan Next as of 2026-12-13 (before cleanup)
## Next (top to bottom; the Stop hook reads this heading)
HOW: ops/harness/hard-rules.json (16 rules, test hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof. Review rows: docs/chatgpt-prompts/actions.json.
1. OWNER 2026-12-13 look-and-tick checklist on staging (phone + desktop; P11 real phone), then ChatGPT GO. Launch 12-19; no mid-work deploys.
2. OWNER: keys/logins: BODS, Network Rail, opentransportdata.swiss, ECMWF, Estonia DATEX, TDX, 511NY, UCDP, Fuel UK, Roundshot, Sweden, Ontario 511 (engine loader ready).
2b. OWNER 12-13: 5 Gmail drafts (IAEA, GBIF, TrafficWatchNI, Global Fishing Watch, Gatineau) HELD until item 13 passes. Freesound: their form. Analytics popup is the law with Google Analytics: keep, or switch to cookieless Cloudflare Web Analytics (no popup).
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: no new layers until scoreboard UNKNOWN is 0. (S21) trails + power lines: data/reference/osm-lines.json has LU 482 routes, 429 power lines.
9. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.
3. WAITING 2026-12-09 on: agency replies (permission-requests.json). OWNER 12-11: Freesound wants its form freesound.org/contact/; Traffic Scotland: Data Hub sign-up; Edmonton: call 780-496-5656.


10. WAITING 2026-12-13 on: a share picture with open-licence imagery (live globe shot shows Esri/Maxar imagery, reuse not cleared).
11. WAITING 2026-12-13 on: launch 12-19 (feature freeze). After: engine extras: UCS satellite info (build-static-map.mjs:20), plane/ship photos, camera health on map cards (:247), map in visitor language, no reload on layer change. Esri imagery: owner-approved 11-24, 'Powered by Esri' credit seen on map 12-13; re-read Esri terms before ads.
13. WAITING 2026-12-13 on: next daily deploy. Then re-walk nuclear, wildlife, map, home as an agency would (phone + desktop): card shows facts, GBIF credit, layer title; then drafts go. Fix probe: 'card' must need a facts line.
14. OWNER 2026-12-13 licences: 11 high-value checked, none cleared (notes in gap-candidates.json). Need signed agreements: 511NY, Michigan, Panomax. No terms (ask): MN 511, COtrip, AISStream. eBird likely no. 36 low-value parked. Test licence-email-sync guards emailed yeses.
15. TODO S14 2026-12-13 transit: engine MBTA has 381 vehicles vs our 305 Boston buses (live.godsatlas.com 12-13); give the engine transit layer a one-click route (site/src/lib/layer-looks.mjs ENGINE) and keep ours only for SEPTA trolleys (engine has no SEPTA feed). Last engine-deviations todo.
16. WAITING 2026-12-13 on: next deploy (screenshots must show the deployed layer). R16 backlog: 65 layers we supply need a design row in data/our-drawn.json (engine searched, why ours, design, screenshot phone + desktop, date); lower BACKLOG_MAX in tests/registry/our-drawn.test.mjs as each is done.



## Moved from plan.md 2026-12-14
- 12-13 teaser fix re-run 49166895665: 12 of 14 layers now open cards on phone + desktop; parks-all/viewpoints-all logged in EDGE-CASES.md.
- 12-13 claim re-audit: 11 overlap pairs read in engine code (0aba47e: milair, fires, whales now engine layers; rows news, ships, volcanoes, wind_us, ports, powerplants+EIA; nuclear corrected). Other 44 ga- layers: 0 to switch. Licences re-read at source: OSM, Wikidata, USGS, EMODnet; Acartia states none.
- 12-13 browser re-run 49131458480 (finder c1723c8): nuclear zoom+card OK; earthquakes are one primitive; Stories teaser = engine gevStoriesPopSeen, hidden in embed=1.
- 12-13 rebuild: GitHub's schedule fires ~1x/day; rebuild-chain.yml restarts production 3 h after each start. Run 49139673656 = 33 min (health 886 s, build 538 s, feeds 375 s).
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13). R14 guard site-ci.test.mjs. R3 guard mapping-contract.test.mjs.

## Moved from plan.md 2026-12-14
- 12-14 audit of every review file: master prompts 14/15 done (P11 real phone = item 4); W6 owner, W7 after launch; EDGE-CASES stale rows closed. Phone checklist sent to Mike.
- 12-14 drought refilled (rebuild 49171692496, week 12-08); layers cache saved (layers-49171692496), restore unproven until a source fails. -all zoom dots open no card: after launch (EDGE-CASES.md).
