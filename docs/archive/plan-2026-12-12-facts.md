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
