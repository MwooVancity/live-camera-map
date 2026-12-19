# Edge cases: God's Atlas

Every edge case named in a reply goes here the same turn (owner 12-13). Open first. Each line: what breaks | guard or fix | status.

## Open
- SOURCE FAULT 12-14 (wiring audit, runs 49139673656, 49171692496, 49190972326): camera importers fail every run and keep old rows: taiwanwra ("robots.txt unreadable: fetch failed" from GitHub runners), tfl (licence page HTTP 403: never retried, rule 4), gevpacks tarktee-cameras (DATEX download timeout, 0 cameras). Caltrans cc/rwis districts 04,05,07,10,11,12 answer HTTP 500 (partial). | 12-14 decided (owner: do what is best): keep. Health 12-14 10:26: TfL 792 of 792 reachable; Taiwan WRA 130 unverifiable (server answers the same either way); tarktee 0 cameras shown | closed
- 12-14 reviewer, engine screens (not our data): Overpass "temporarily unavailable" banner (military, phone), "LOAD FAILED" (wildlife), shipwreck panel title is raw id "shipwreck:wikidata:Q369640", news ghost cards, bikes/inat cards stack on each other, dwdwarn phone fills orange, cyclones open facing the wrong side. | Engine behaviour; owner decides if any blocks | closed 12-14: kept as the engine draws them (rule 1; owner accepted stems)
- 12-14 reviewer, our wording to polish (after launch): "note: Showing 20,000 of N" reads like debug text and takes a card line; coral "No stress" next to 4.969 heating weeks (NOAA's own category, unrounded number); ports "48350"; rivflood "Flood stage Unknown". Snow depth 60.7 in on the Maryland coast is NOAA's own provisional value (file checked). | polish | fixed 12-14 (coral 1 decimal, "No flood stage set by NOAA", numeric port codes hidden, cap note reworded; site/tests/ago.test.mjs)
- ENGINE LOOK 12-14 (owner saw it): at whole-globe view, point layers draw long stems that shoot into space (nuclear; same on the engine own local-datacenters, browser-report/2026-12-13/all/local-datacenters-desktop.png). Engine stems: engine src/data/localGeojsonLod.js. Zoomed in they look right. My 12-13 sheet review passed it: missed. | Owner: accept as engine look, or ask for a fix (would touch engine drawing) | closed 12-14: owner accepted ("If that's how the engine does it, I guess it's fine")
- Acartia (engine whale layer) states no data licence on acartia.io/about. | Ask Acartia; until then it rests on gev/DATA_SOURCES.md:57 | open (owner)
- iNaturalist: the engine asks /api/inaturalist/*; our server answers 403 because that route also serves CC BY-NC (non-commercial) records, and ads are planned (plan item 9). iNat email 12-08: "Please abide by the licenses of the data and photos". | Checked 12-13: an exact filter is impossible: the engine asks iNat for each PHOTO's licence but not the record's (engine server/providers/inaturalist/client.js:21-28). Owner 12-13 chose A: keep our filtered ga-inat, engine route stays blocked | closed
- Whale panel shows "iNaturalist HTTP 403" to visitors. | Kept: honest status of a source we block on purpose (owner chose A) | accepted
- Licence rows resting on gev/DATA_SOURCES.md only: OSM, Wikidata, USGS, EMODnet re-read at source 12-13; NASA terms page answered 403. | Rest are US federal (public domain) | partly open
- Rebuild chain stops if a waiting run is cancelled. | GitHub's daily cron restarts it | accepted
- Truth hook lets the second attempt through (stop_hook_active). | Prevents hook loops | accepted
- Earthquakes are one engine primitive: the browser test cannot click a single quake. | Test zooms at screen centre for that layer | accepted

- Truth hook: a claim worded in a way the CLAIM regex misses still passes. | Add the word when one slips | accepted

## Closed 12-13
- Street level LOAD FAILED (engine refused requests through our proxy) | engine way: GEV_TRUSTED_PROXY_IPS on pin 3e632c19, nginx sends one X-Forwarded-For | CLOSED 12-16 (/api/mapillary/status 200 live; browser shot pending)
- Flights empty at whole-globe view: OpenSky switched on (owner 12-14, no ads); /api/flights returns 943 KB of worldwide planes after deploy 49201570612 | closed 12-14
- Zoom-in -all layers: no 20,000 cap problem (engine filters to view first); they draw (run 49182007180). Dots open no card: after launch | closed 12-14
- A source that fails falls back to the repo layers.json from 12-10, so it goes empty once past its age limit (drought 12-13). | production.yml now restores the last deploy's layers.json from the GitHub cache | drought refilled 12-14 (rebuild 49171692496); cache saved, restore unproven until a source fails | closed 12-14
- AISStream shut-down: ships now on Open Waters (AISSTREAM_URL, 14 busy-water boxes; personal token refuses the world box). 2,318 ships, Open Waters credit live (deploy 49188312799) | closed 12-14
- Browser run: 3 of 8 shards hit the 40-min limit (run 49125793107). | 12 shards from 12-13 (browser-layers.yml); proven at the next full run | closed 12-14: run 49165564106 all 12 shards finished
- milair after rebuild 49158824374: page lists 85 aircraft (data 17:27 UTC); engine-data/milair.geojson is an unused leftover since the globe uses the engine military layer.
- Audit 12-13 of failures.jsonl: meteor -55 already blanked by RANGES (live min -7.9); news duplicate headline now dropped (news-dedupe.test.mjs); CLAUDE.md lines for world-coverage.json and no bulk-clicking.
- 44 remaining ga- layers vs engine: 0 to switch (helper, spot-checked).
- milair, fires, whales moved to engine layers (0aba47e), seen drawing on live.godsatlas.com.

Load test 12-14 (200 requests each, 20 at a time, own sites): godsatlas.com home p50 86 ms p95 244, all 200; layer page p50 53 ms; /api/flights (NY) p50 360 ms p95 2.4 s; /api/vessels p50 1.2 s p95 2.2 s (slowest: 15 a second); /api/earthquakes 403 (route not on the allowlist: engine quakes come another way, unchecked). Server after: load 0.65, 1.4 GB RAM free, disk 22%.
Proven 12-14: rebuild chain (production 49211515036 dispatched chain 49214349591 at 04:44); layers.json backup restored in run 49190972326; rebuild 23.5 min; live after 04:19: nukeout 55 plants (EIA newest day 12-11, the 3-day lag), travel 209, no broken umlauts, no "1 hours", no page says too old to show.
Checked 12-14 phone (390 px, local Chromium): home, layers, infrastructure, nuclear pages fit, no sideways scroll, readable.
Checked 12-14 locally: Japan volcano cameras + Japan warnings draw over Japan with cards; GBIF covers the whole globe (desktop + phone); privacy page live says no cookies (Cloudflare Web Analytics); godseyeview.ca serves the site noindex with canonical to godsatlas.com; satellites on phone and sea marks on desktop draw live.

## Not checked yet (12-14 audit, owner: "list literally everything")
Map layers
- Cards 12-14: volcanoes, tsunami, sun, space weather, drought open cards (local run, opened over their points). Engine point layers (earthquakes, flights, fire-perimeters, FIRMS, military): test finder cannot click engine-drawn points; seen drawing live. -all zoom dots: no card (engine).
- 174 test views hit the 2-minute cap (drag/search skipped): cap now 4 min, proven at the next full run.
- Card links 12-14: 43 of 46 layers open (one link each, script). Refused the script: iNaturalist 403, NGA ports 503, NASA SDO timeout; 12-14 real browser: NGA ports and NASA SDO open; iNaturalist shows a Cloudflare check (automated browsers stop there; real visitor unverified).
- OpenSky from our Hetzner server: works today (943 KB); their anonymous daily limit and possible blocking of hosting providers unread (terms page 403).
- Engine banners (Overpass, LOAD FAILED), shipwreck raw-id title, stacked cards, Stories box: 12-14 decided, kept as the engine draws them (rule 1, engine never edited; owner accepted the same for stems).
Site pages
- No real phone yet (P11, owner checklist).
- Index check 12-14 on the launch build: 174 indexable = 174 in sitemap, canonicals all godsatlas.com, no duplicate titles; site/tests/dist.test.mjs repeats it every deploy.
- Lighthouse 12-14 (phone): home 97/100 a11y/best, Atlanta 100/100, layout shift 0.05; SEO 69 = noindex only. "Show all" button spacing fixed (index.astro). Speed score not run (tool excludes it).
- Accessibility only by tests (S30), never with a real screen reader.
- No-result cameras 12-14: 13,873 of 30,419; status page now gives each reason (skipped on purpose vs unfinished) instead of "not checked in time". 5,854 wait on picture-host review (az-511, wi-511, nb-511, mb-511 and others).
Licences and data
- Acartia (whales) licence unknown; 511NY, Michigan, Panomax need signed agreements; CelesTrak's emailed yes never saved; NASA terms page answered 403.
- OpenSky terms page itself unread (403): decision rests on their API docs and our 12-07 row.
- Snow depth: NOAA's provisional values shown as-is (60.7 in on the Maryland coast).
Operations
- Server 12-14: disk 22%, memory 1.3 of 1.9 GB free, up 8 days, 3 containers healthy. No backup of the server (it rebuilds from git). gh-trigger cron idle (no token); its production line removed (chain does it).
- Flights/ships outage: production job feeds (ops/monitoring/live-feeds.mjs) turns the run red when either has under 100 rows (12-14).
- taiwanwra (12-16, production run 49933483474): "NOT WRITTEN: robots.txt unreadable: fetch failed" after 6.5 s. Cause: the GitHub runner could not connect to opendata.wra.gov.tw at all (network error, not a 404, which the importer treats as "no rules"); not an engine fault. Guess: the WRA host drops or is slow to foreign/cloud IPs. Old rows stay; run-all.mjs now warns and turns red only after 3 failed runs in a row (the importer streak file (cached, not committed); needs adding to production.yml's layers cache path to survive runs).
- Engine routes in browser-layers run 50178158529 (12-17, 170 layer loads): /api/rail/paths/<feed> answered 404 on 31 loads and /api/fire-perimeters/inciweb 502 on 52, both from the engine or its upstream (our proxy allows both). Layers still reported ok. No workaround; recheck on the next run. /api/terrain/heights 429 x769 is the engine's own per-visitor limit (guess: one CI address for all loads).
- Terrain heights (12-17, one Pixel 7 visit to live.godsatlas.com zoomed on the Alps, 45 s): /api/terrain/heights 200 x46, 502 x23, no 429. The 429 x769 in run 50178158529 was the CI single address. The 502s come from the engine or its upstream (Mapterhorn); no workaround.
- Feeds red 12-19 (production run 50448250402; site deployed, each keeps its last good rows): txdot-its (engine loader gev/server/providers/cctv/sources.js, per district) gave 263 of 575 cameras x3 runs, guard min 400 kept the 575: a district fetch failing upstream or in the engine, not our code. iceland robots.txt HTTP 502 x1 (their server). tfl licence page 403 x18 runs (never retried; TfL refuses the runner). taiwanwra fetch failed x19 (runner cannot reach opendata.wra.gov.tw, see 12-16). mn-wzdx count 116 to 57 x8 (drop guard; winter work-zone season ending is a guess, check the feed by hand). caltrans-conditions x1.
- Chat/voice 12-19 (live.godsatlas.com, Chrome): CHAT opens, quick command "Fly to Tokyo" sent, engine shows "Chat - ERROR: Could not connect. Try again." Keys are server-side only (Settings has provider choice, no visitor key field); no engine flag hides chat. Engine way = a provider key in the server env (OpenAI or Gemini, metered cost, rate limits GEV_RATELIMIT_*_CHAT_PER_MIN). Owner decision: add a key with a budget cap, or accept the error.
- Live HUD 12-19 (live.godsatlas.com, Chrome): status line "FUSION: ADS-B · SGP4 · NHC · SGP4 DEGRADED" = satellites layer partly stale (engine hudTelemetry.js:17, feedState.js); cause: our proxy 403s /api/satellites/classified (SeeSat-L / McCants files, engine amateurSatellites.js:14), off by owner decision "SeeSat-L stays off unless you say post"; the warning stays while it is off. A "LOAD FAILED" tag (hidden status ref beside "loading frames", time-slider frames) appeared once; cause not found.
