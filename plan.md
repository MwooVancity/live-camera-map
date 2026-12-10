# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth: graphify-out/graph.json + docs/chatgpt-prompts/2026-12-07-gev-feature-list.md. Port rows in order; each = licence row check, globe layer, test, commit.
1. WAITING 2026-12-08 on: next scheduled production deploy (first without the duplicate test run, 3b751b8): time it, then check live pages for NO2, sea ice, GBIF, ports, snow depth, nuclear plants and the AZ/WI/MB/NB/AK 511 cameras; noindex kept. Email-yes sources all built 12-08 except ones needing owner keys or accounts (line 2).
2. OWNER (Chrome tabs open 12-08): finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX (tab reloaded 12-08: refill, tick terms, Register); sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login.; email FAA WeatherCams for permission
3. WAITING 2026-12-09 on: agency replies (log each in data/permission-requests.json). HPWREN = no until their January policy.
4. WAITING 2026-12-10 on: server parks job (ops/deploy/osm-parks.sh, 2 planet passes, /root/osm/parks.status). Then: parks layer + page. Viewpoints built 12-10; monthly points job in cron. Trails and power lines cut: a dot is useless and real lines need more memory than the 1.9 GB server. Thin peaks/viewpoints files (18-19 MB).
5. WAITING 2026-12-08 on: the next production run (none since 14:56 UTC). Deploy speed: its timings timings (gate fixed 60ce540); then merge the two site builds (~3.6 min) and move the map build to its own parallel job (~3.7 min); set timeout 60.

## Facts to keep
- OSM verdict 12-10 (packet 2026-12-10-own-overpass.md): no Overpass, no new IP; own server passes only. Owner: no new spend.
- 12-08 candidates: FAA WeatherCams need FAA permission (API is Referer-gated; 674 of 999 sites third-party): owner email to 9-AJO-WCAM-IT@faa.gov. Mines built 12-08 (44,929 footprints). Peaks built 12-09 from Wikidata (87,573, CC0, normalized metres). Notable aircraft: enrich milair with plane-alert-db (ODbL), no civil private jets.
- 12-08 decision (owner unsure, Claude decided): keep topic pages. Single-layer pages (volcanoes, launches, fireballs) only after go-live, if Search Console shows those searches.
- 12-08 phone check (390 px frame in Chrome): Delaware live video plays (217 px wide beside Save), 44 px buttons, no sideways scroll on camera and radio pages.
- 12-08: rocket landing dots dropped: droneship landings have no coordinates in Launch Library (lat/lon null); launch cards already name the landing. Iceland Met Office webcams built 12-08 (positions from Wikidata places).
- AVO photos 12-08: staff photos public domain, third-party ones marked only on each details page (that page gave HTTP 500), so AVO photos stay off.
- ChatGPT 12-08 licence audit: 22 allowed, 2 not, 13 need permission, 69 unverified. Rechecked 12-08: NIFC keep ON (arcgis licenseInfo is only a disclaimer); OpenAQ keep ON with written yes, but its terms bar "substantially duplicate or directly compete" use of the hosted API: owner aware.
- 12-08: adsb.lol answered 429 to flights, cityplanes and milair after many local importer runs (old rows kept); watch production runs. Tides came back empty once.
- Production deploy 12-08 hit the 75-min limit: CI site tests 47+ min (build-spawning tests 4-8 min each) vs 8.5 min locally. Limit now 120. near() made 16x faster 12-08 (not the main cause: local build 31 s). Guess to check: --test-concurrency=4 on a 2-core CI runner.
- Gap tracker 12-08: 38 candidates licence-allowed, 106 unknown (check after). emsc-lastquake, us-drought marked built.
- Bike share: AMBici (CC0) not added; nextbike system id unknown (gbfs.nextbike.net list 404 on 12-07).
- Server (Hetzner) live since 12-06.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
