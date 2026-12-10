# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth: graphify-out/graph.json + docs/chatgpt-prompts/2026-12-07-gev-feature-list.md. Port rows in order; each = licence row check, globe layer, test, commit.
2. OWNER (Chrome tabs open 12-08): finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX (tab reloaded 12-08: refill, tick terms, Register); sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login.; email FAA WeatherCams for permission
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". Consent box built 12-10. IAEA wants the nuclear page link (s.m.r.zaidi@iaea.org): reply with it. 511WI key in Gmail 12-07: gh secret set WI511_KEY.
6. WAITING 2026-12-11 on: Dresel (kontakt@dresel.systems) and Private.coffee replies (sent 12-10) for trails + power lines; Dresel test worked (Luxembourg 1,004 power-line ways, 731 hiking routes). If both say no, owner runs public Overpass from his home internet himself (his decision); Claude does not (hook blocks).
7. Build JMA volcano cameras (JMA: Public Data License 1.0, cite source, skip third-party images; page is JS, find its data file). OWNER free keys: EIA, OpenCellID, Open Charge Map, Swiss transit (packet 2026-12-10-candidates-sort.md).
3. WAITING 2026-12-09 on: agency replies (log each in data/permission-requests.json). HPWREN = no until their January policy.

## Facts to keep
- 12-10 deploy 48488359762: site tests 35 min, deploy 36 min (was 40); mountains, viewpoints, parks pages live; layer-data served brotli. Scheduled deploys skipped runs on 12-09: watch.
- 12-10 OSM: viewpoints from our planet pass (cron 2nd monthly, ops/deploy/osm-monthly.sh); parks from Wikidata (OSM outlines need >1.7 GB RAM); trails/power lines cut. ODbL layers offered at /data/odbl/.
- 12-10 live check (curl godsatlas.com): noindex on; NO2, sea ice, GBIF, ports, snow depth, nuclear layers live; cameras AZ 678, WI 461, AK 658, MB 47, NB 66.
- OSM verdict 12-10 (packet 2026-12-10-own-overpass.md): no Overpass, no new IP; own server passes only. Owner: no new spend.
- 12-08 candidates: FAA WeatherCams need FAA permission (API is Referer-gated; 674 of 999 sites third-party): owner email to 9-AJO-WCAM-IT@faa.gov. Mines built 12-08 (44,929 footprints). Peaks built 12-09 from Wikidata (87,573, CC0, normalized metres). Notable aircraft: enrich milair with plane-alert-db (ODbL), no civil private jets.
- 12-08 phone check (390 px frame in Chrome): Delaware live video plays (217 px wide beside Save), 44 px buttons, no sideways scroll on camera and radio pages.
- 12-08: rocket landing dots dropped: droneship landings have no coordinates in Launch Library (lat/lon null); launch cards already name the landing. Iceland Met Office webcams built 12-08 (positions from Wikidata places).
- ChatGPT 12-08 licence audit: 22 allowed, 2 not, 13 need permission, 69 unverified. Rechecked 12-08: NIFC keep ON (arcgis licenseInfo is only a disclaimer); OpenAQ keep ON with written yes, but its terms bar "substantially duplicate or directly compete" use of the hosted API: owner aware.
- 12-08: adsb.lol answered 429 to flights, cityplanes and milair after many local importer runs (old rows kept); watch production runs. Tides came back empty once.
- Production deploy 12-08 hit the 75-min limit: CI site tests 47+ min (build-spawning tests 4-8 min each) vs 8.5 min locally. Limit now 120. near() made 16x faster 12-08 (not the main cause: local build 31 s). Guess to check: --test-concurrency=4 on a 2-core CI runner.
- Gap tracker 12-08: 38 candidates licence-allowed, 106 unknown (check after). emsc-lastquake, us-drought marked built.
- Server (Hetzner) live since 12-06.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
