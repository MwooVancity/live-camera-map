# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth: graphify-out/graph.json + docs/chatgpt-prompts/2026-12-07-gev-feature-list.md. Port rows in order; each = licence row check, globe layer, test, commit.
1. WAITING 2026-12-08 on: next scheduled production deploy (first without the duplicate test run, 3b751b8): time it, then check live pages for NO2, sea ice, GBIF, ports, snow depth, nuclear plants and the AZ/WI/MB/NB/AK 511 cameras; noindex kept. Email-yes sources all built 12-08 except ones needing owner keys or accounts (line 2).
2. OWNER (Chrome tabs open 12-08): finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX (tab reloaded 12-08: refill, tick terms, Register); sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login.
3. WAITING 2026-12-09 on: agency replies (log each in data/permission-requests.json). HPWREN = no until their January policy.
4. NEXT BUILDS (fresh debate 12-08, skeptic-checked, best first): other agencies with HLS streams, same Live button as DelDOT (built 12-08, ac078a8); Radio Browser per-station dots with a play button (https streams, straight from station); France chargers from the current Base nationale IRVE (data.gouv dataset 5448d3e0c751df01f85d0572, Licence Ouverte; 168k points, 116 MB: dedupe by station).
4b. Then: USGS HANS volcano photos (volcano_image_url, USGS = public domain); new camera layers allowed by quote: PhenoCam (CC BY 4.0), IMO Iceland webcams, NASA SDO sun, USGS HIVIS (USGS-owned only); ll2-landings; mark HKO weather photos OFF (non-commercial); close stale bikeshare tracker row.
5. Deploy speed: next production run timings (gate fixed 60ce540); then merge the two site builds (~3.6 min) and move the map build to its own parallel job (~3.7 min); set timeout 60.
6. Not yet seen in a browser: buoy, park webcam and iNaturalist card photos (hosts answer 200 with no cross-origin block); launch cards. Volcano photo card checked 12-08 (desktop only). Fireball NASA pictures cannot be shown (CORP same-origin).

## Facts to keep
- ChatGPT 12-08 licence audit: 22 allowed, 2 not, 13 need permission, 69 unverified. Rechecked 12-08: NIFC keep ON (arcgis licenseInfo is only a disclaimer); OpenAQ keep ON with written yes, but its terms bar "substantially duplicate or directly compete" use of the hosted API: owner aware.
- 12-08: adsb.lol answered 429 to flights, cityplanes and milair after many local importer runs (old rows kept); watch production runs. Tides came back empty once.
- Day-night line 12-08: critic PASS; phone width not checked (Chrome would not resize).
- Production deploy 12-08 hit the 75-min limit: CI site tests 47+ min (build-spawning tests 4-8 min each) vs 8.5 min locally. Limit now 120. near() made 16x faster 12-08 (not the main cause: local build 31 s). Guess to check: --test-concurrency=4 on a 2-core CI runner.
- Gap tracker 12-08: 38 candidates licence-allowed, 106 unknown (check after). emsc-lastquake, us-drought marked built.
-  built 12-07; appear on first production run with OPENAQ_API_KEY (held).
- Bike share: AMBici (CC0) not added; nextbike system id unknown (gbfs.nextbike.net list 404 on 12-07).
- Never rerun ops/audit/build-inventory.mjs blind: diff by id first. Server (Hetzner) live since 12-06.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
