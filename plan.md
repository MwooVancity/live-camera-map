# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth: graphify-out/graph.json + docs/chatgpt-prompts/2026-12-07-gev-feature-list.md. Port rows in order; each = licence row check, globe layer, test, commit.
1. NOW: Build the email-yes sources not yet built: GBIF species map (needs 2-tile overlay, EPSG:4326 tiles), US snow depth (NOHRSC said public domain; find a point or picture feed), IAEA PRIS nuclear plants (no API: one snapshot from pris.iaea.org with their citation). Done 12-08: World ports, AZ/WI/MB/NB 511 (Alaska waits on its CI run).
2. OWNER: go-live word; Iceland webcam pictures; keys: 511NY, NPS, Taiwan TDX (log in, copy Client Id+Secret; approved 12-08); accounts: London BODS, GloFAS EWDS, Network Rail, opentransportdata.swiss, Estonia DATEX II form (yes on file); replies: IAEA PRIS wants the page link, GBIF asks what "pictures" means; UCDP token; Fuel UK; Roundshot; Sweden login.
3. WAITING 2026-12-09 on: agency replies (log each in data/permission-requests.json). HPWREN = no until their January policy.

## Facts to keep
- ChatGPT 12-08 licence audit (chatgpt.com/c/6b17a666-ce88-83e8-a494-bdb730ea5bb9): 22 allowed, 2 not allowed, 13 need permission, 69 could not verify. It disputes NIFC (custom licence) and OpenAQ (no-compete clause; we hold a written yes): recheck both.
- irve-france: bornes-irve (odre) last modified 2019-09-20 and returned 0 chargers near Paris (12-08): too old to show; needs a current IRVE source.
- 12-08: adsb.lol answered 429 to flights, cityplanes and milair after many local importer runs (old rows kept); watch production runs. Tides came back empty once.
- Day-night line 12-08: critic PASS; phone width not checked (Chrome would not resize).
- Production deploy 12-08 hit the 75-min limit: CI site tests 47+ min (build-spawning tests 4-8 min each) vs 8.5 min locally. Limit now 120. near() made 16x faster 12-08 (not the main cause: local build 31 s). Guess to check: --test-concurrency=4 on a 2-core CI runner.
- Gap tracker 12-08: 38 candidates licence-allowed, 106 unknown (check after). emsc-lastquake, us-drought marked built.
-  built 12-07; appear on first production run with OPENAQ_API_KEY (held).
- Bike share: AMBici (CC0) not added; nextbike system id unknown (gbfs.nextbike.net list 404 on 12-07).
- Never rerun ops/audit/build-inventory.mjs blind: diff by id first. Server (Hetzner) live since 12-06.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
