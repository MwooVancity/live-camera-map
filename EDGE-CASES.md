# Edge cases: God's Atlas

Every edge case named in a reply goes here the same turn (owner 12-13). Open first. Each line: what breaks | guard or fix | status.

## Open
- AISStream (engine worldwide ships): key is set (secret 11-27, present in deploy-gev-1), but a test websocket from the server opens then closes 1006 with no message (12-13). Guess: key invalid or expired. | Owner: log in at aisstream.io, check or regenerate the key; then `gh secret set AISSTREAM_API_KEY` and redeploy the server | open (owner)
- Acartia (engine whale layer) states no data licence on acartia.io/about. | Ask Acartia; until then it rests on gev/DATA_SOURCES.md:57 | open (owner)
- iNaturalist: the engine asks /api/inaturalist/*; our server answers 403 because that route also serves CC BY-NC (non-commercial) records, and ads are planned (plan item 6). iNat email 12-08: "Please abide by the licenses of the data and photos". | Checked 12-13: an exact filter is impossible: the engine asks iNat for each PHOTO's licence but not the record's (engine server/providers/inaturalist/client.js:21-28). Owner 12-13 chose A: keep our filtered ga-inat, engine route stays blocked | closed
- Whale panel shows "iNaturalist HTTP 403" to visitors. | Kept: honest status of a source we block on purpose (owner chose A) | accepted
- Browser run: 3 of 8 shards hit the 40-min limit (run 49125793107). | Re-run only failed layers with --only, or 12 shards | open
- Licence rows resting on gev/DATA_SOURCES.md only: OSM, Wikidata, USGS, EMODnet re-read at source 12-13; NASA terms page answered 403. | Rest are US federal (public domain) | partly open
- Rebuild chain stops if a waiting run is cancelled. | GitHub's daily cron restarts it | accepted
- Truth hook lets the second attempt through (stop_hook_active). | Prevents hook loops | accepted
- Earthquakes are one engine primitive: the browser test cannot click a single quake. | Test zooms at screen centre for that layer | accepted

- Truth hook: a claim worded in a way the CLAIM regex misses still passes. | Add the word when one slips | accepted

## Closed 12-13
- 44 remaining ga- layers vs engine: 0 to switch (helper, spot-checked).
- milair, fires, whales moved to engine layers (0aba47e), seen drawing on live.godsatlas.com.
