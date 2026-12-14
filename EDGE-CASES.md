# Edge cases: God's Atlas

Every edge case named in a reply goes here the same turn (owner 12-13). Open first. Each line: what breaks | guard or fix | status.

## Open
- ENGINE LIMIT 12-14: flights look empty at whole-globe view. OpenSky (worldwide feed) is blocked on purpose (non-commercial licence); the engine then asks adsb.lol only around the view centre (57.9,-102, northern Canada: 196 bytes). Zoomed on New York: live flights (DAL784). Global /api/flights = 502 "OpenSky proxy error". | Owner: accept (zoom in to see planes) or find a licensed worldwide feed | open (owner)
- 12-14 reviewer, engine screens (not our data): Overpass "temporarily unavailable" banner (military, phone), "LOAD FAILED" (wildlife), shipwreck panel title is raw id "shipwreck:wikidata:Q369640", news ghost cards, bikes/inat cards stack on each other, dwdwarn phone fills orange, cyclones open facing the wrong side. | Engine behaviour; owner decides if any blocks | open (owner)
- 12-14 reviewer, our wording to polish (after launch): "note: Showing 20,000 of N" reads like debug text and takes a card line; coral "No stress" next to 4.969 heating weeks (NOAA's own category, unrounded number); ports "48350"; rivflood "Flood stage Unknown". Snow depth 60.7 in on the Maryland coast is NOAA's own provisional value (file checked). | polish | open
- ENGINE LOOK 12-14 (owner saw it): at whole-globe view, point layers draw long stems that shoot into space (nuclear; same on the engine own local-datacenters, browser-report/2026-12-13/all/local-datacenters-desktop.png). Engine stems: engine data/localGeojsonLod.js. Zoomed in they look right. My 12-13 sheet review passed it: missed. | Owner: accept as engine look, or ask for a fix (would touch engine drawing) | open (owner)
- Acartia (engine whale layer) states no data licence on acartia.io/about. | Ask Acartia; until then it rests on gev/DATA_SOURCES.md:57 | open (owner)
- iNaturalist: the engine asks /api/inaturalist/*; our server answers 403 because that route also serves CC BY-NC (non-commercial) records, and ads are planned (plan item 9). iNat email 12-08: "Please abide by the licenses of the data and photos". | Checked 12-13: an exact filter is impossible: the engine asks iNat for each PHOTO's licence but not the record's (engine server/providers/inaturalist/client.js:21-28). Owner 12-13 chose A: keep our filtered ga-inat, engine route stays blocked | closed
- Whale panel shows "iNaturalist HTTP 403" to visitors. | Kept: honest status of a source we block on purpose (owner chose A) | accepted
- Licence rows resting on gev/DATA_SOURCES.md only: OSM, Wikidata, USGS, EMODnet re-read at source 12-13; NASA terms page answered 403. | Rest are US federal (public domain) | partly open
- Rebuild chain stops if a waiting run is cancelled. | GitHub's daily cron restarts it | accepted
- Truth hook lets the second attempt through (stop_hook_active). | Prevents hook loops | accepted
- Earthquakes are one engine primitive: the browser test cannot click a single quake. | Test zooms at screen centre for that layer | accepted

- Truth hook: a claim worded in a way the CLAIM regex misses still passes. | Add the word when one slips | accepted

## Closed 12-13
- Zoom-in -all layers: no 20,000 cap problem (engine filters to view first); they draw (run 49182007180). Dots open no card: after launch | closed 12-14
- A source that fails falls back to the repo layers.json from 12-10, so it goes empty once past its age limit (drought 12-13). | production.yml now restores the last deploy's layers.json from the GitHub cache | drought refilled 12-14 (rebuild 49171692496); cache saved, restore unproven until a source fails | closed 12-14
- AISStream shut-down: ships now on Open Waters (AISSTREAM_URL, 14 busy-water boxes; personal token refuses the world box). 2,318 ships, Open Waters credit live (deploy 49188312799) | closed 12-14
- Browser run: 3 of 8 shards hit the 40-min limit (run 49125793107). | 12 shards from 12-13 (browser-layers.yml); proven at the next full run | closed 12-14: run 49165564106 all 12 shards finished
- milair after rebuild 49158824374: page lists 85 aircraft (data 17:27 UTC); engine-data/milair.geojson is an unused leftover since the globe uses the engine military layer.
- Audit 12-13 of failures.jsonl: meteor -55 already blanked by RANGES (live min -7.9); news duplicate headline now dropped (news-dedupe.test.mjs); CLAUDE.md lines for world-coverage.json and no bulk-clicking.
- 44 remaining ga- layers vs engine: 0 to switch (helper, spot-checked).
- milair, fires, whales moved to engine layers (0aba47e), seen drawing on live.godsatlas.com.
