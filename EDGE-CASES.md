# Edge cases: God's Atlas

Every edge case named in a reply goes here the same turn (owner 12-13). Open first. Each line: what breaks | guard or fix | status.

## Open
- ENGINE LIMIT 12-13: all five -all zoom layers (mines 44,929, peaks 87,573, parks 87,535, viewpoints 90,281, powerplants 44,309 points) can never show all points: the engine reads a GeoParquet file whole and keeps the top 20,000 by rank worldwide (engine library/formats.js:177 ranked.slice(0, maxFeatures)); only the arcgis format loads by visible area. Proven with the engine own readGeoParquetFeatures: parks has 271 points near Seattle, none drawn. Earlier "mines-all and peaks-all draw" was wrong (0 points near Seattle; the icons were the base map). | Owner decides: drop the five -all layers (main layers keep 20,000 spread points), or split each into regional files of up to 20,000 | open (owner)
- A source that fails falls back to the repo layers.json from 12-10, so it goes empty once past its age limit (drought 12-13). | production.yml now restores the last deploy's layers.json from the GitHub cache | fixed, proven at the next rebuild
- AISStream (engine worldwide ships) SHUTS DOWN 2026-12-31 (aisstream.io/documentation: "will be deprecated and shut down on December 31, 2026 (UTC)"). Our key also gets closed 1006 today. | Find a licensed replacement: plan item 1 | emailed Open Waters + Datalastic 12-13; Kystverket open stream does not connect | open
- Acartia (engine whale layer) states no data licence on acartia.io/about. | Ask Acartia; until then it rests on gev/DATA_SOURCES.md:57 | open (owner)
- iNaturalist: the engine asks /api/inaturalist/*; our server answers 403 because that route also serves CC BY-NC (non-commercial) records, and ads are planned (plan item 9). iNat email 12-08: "Please abide by the licenses of the data and photos". | Checked 12-13: an exact filter is impossible: the engine asks iNat for each PHOTO's licence but not the record's (engine server/providers/inaturalist/client.js:21-28). Owner 12-13 chose A: keep our filtered ga-inat, engine route stays blocked | closed
- Whale panel shows "iNaturalist HTTP 403" to visitors. | Kept: honest status of a source we block on purpose (owner chose A) | accepted
- Browser run: 3 of 8 shards hit the 40-min limit (run 49125793107). | 12 shards from 12-13 (browser-layers.yml); proven at the next full run | fixed, unproven
- Licence rows resting on gev/DATA_SOURCES.md only: OSM, Wikidata, USGS, EMODnet re-read at source 12-13; NASA terms page answered 403. | Rest are US federal (public domain) | partly open
- Rebuild chain stops if a waiting run is cancelled. | GitHub's daily cron restarts it | accepted
- Truth hook lets the second attempt through (stop_hook_active). | Prevents hook loops | accepted
- Earthquakes are one engine primitive: the browser test cannot click a single quake. | Test zooms at screen centre for that layer | accepted

- Truth hook: a claim worded in a way the CLAIM regex misses still passes. | Add the word when one slips | accepted

## Closed 12-13
- milair after rebuild 49158824374: page lists 85 aircraft (data 17:27 UTC); engine-data/milair.geojson is an unused leftover since the globe uses the engine military layer.
- Audit 12-13 of failures.jsonl: meteor -55 already blanked by RANGES (live min -7.9); news duplicate headline now dropped (news-dedupe.test.mjs); CLAUDE.md lines for world-coverage.json and no bulk-clicking.
- 44 remaining ga- layers vs engine: 0 to switch (helper, spot-checked).
- milair, fires, whales moved to engine layers (0aba47e), seen drawing on live.godsatlas.com.
