# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth: graphify-out/graph.json + docs/chatgpt-prompts/2026-12-07-gev-feature-list.md. Port rows in order; each = licence row check, globe layer, test, commit.
1. NOW: ISS live video (tap-to-load on space page, screenshot review), then build the other helper-ALLOWED rows from gap-candidates field helper12_08 (20; re-read each quote on its page first; WA Coast Cam and readsb quotes need a full re-read). RESTRICTED: SkylineWebcams, Ticketmaster, OSRM stay off. Later: picture overlay on the globe (unlocks NO2 from GIBS TROPOMI tiles).
2. OWNER: approve Iceland webcam pictures; go-live word; London buses need a BODS account; GloFAS needs EWDS account + licence acceptance; approve NASA pictures on cards (EPIC photos; storm-card photos already show unapproved); OpenAQ terms forbid products that "directly compete" with OpenAQ: keep the PM2.5 globe?; keys: 511NY, AISStream; UCDP token; Fuel UK; Roundshot partnership; Sweden login.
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
