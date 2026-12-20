# Edge cases: God's Atlas

Every edge case named in a reply goes here the same turn (owner 12-13). Each line: what breaks | guard or fix | status. Closed ones were removed 12-20 (git history has them).

## Engine or upstream faults (no workaround, rule 1)
- Chat and voice show "Could not connect": the engine wants an AI key in the server env. | Owner decision (plan.md) | open
- HUD says "SGP4 DEGRADED": our proxy refuses /api/satellites/classified (SeeSat-L, off by owner decision). | Stays while it is off | accepted
- /api/rail/paths/<feed> 404 x31 and /api/fire-perimeters/inciweb 502 x52 in browser run 50178158529. Layers still drew. | Recheck on the next run | open
- /api/terrain/heights 502 x23 of 69 on one phone visit (12-17). | Engine's upstream; recheck | open
- "LOAD FAILED" tag appeared once beside the time-slider frames; cause not found. | Watch the browser run | open
- Overpass "temporarily unavailable" banner, shipwreck panel titled with a raw id, stacked cards, long stems at whole-globe view. | Kept as the engine draws them (owner 12-14) | accepted
- Whale panel shows "iNaturalist HTTP 403": that route also serves non-commercial records, so we refuse it; whales come from Acartia only. | accepted
- Earthquakes are one engine primitive: the browser test cannot click a single quake. | Test zooms at screen centre | accepted
- Air quality shows one or two stations after 20 s (live, 12-20: 4 of 47 to 435 read per look): the free OpenAQ key is limited. | No page for it; the layer stays in the globe | accepted
- Austin cameras empty: the engine's address (data.austintexas.gov/api/views/b4k4-adkb/rows.json) answers 410 Gone; the city's /resource/b4k4-adkb.json answers 200 (both read 12-20). | Upstream fix; reporting it on their GitHub needs Mike's yes. /sources/ says a network can be empty | open
- Military aircraft blank on the live globe (12-20 08:30 UTC): /api/military answers 502 after 12 s, twice; api.adsb.lol/v2/mil answered 200 in 0.8 s from another address. Cause between our server and adsb.lol not found. | Re-test once after the next server deploy; if still 502, read the server log, then take the page out | open
- Looked at 12-20, all 27 layer links on the live globe: 25 drew data, hurricanes had none to draw (feed: 0 storms), military failed (line above). | Weekly browser run | accepted

## Ours
- A network the engine drops or that stops answering leaves the globe until it is back. | Engine behaviour; count in /api/cctv/sources after each engine update | accepted
- Old camera, road, guide, hub and list addresses: they redirect; none was ever indexed (noindex). | site/public/_redirects, checked live after each deploy | open until the live check
- OpenSky free flights from one server address: their daily limit for us is unread (terms page 403). | Red run when flights have under 100 rows | open
- Chrome or phone without WebGL: the page says so and keeps its text. | tests/browser/no-webgl.test.mjs; a real phone not yet (P11) | open
- No backup of the server. | It rebuilds from git | accepted
- Truth hook: a claim worded in a way its pattern misses still passes, and a second attempt is let through. | Add the word when one slips | accepted

- Every layer now depends on the engine's own route: if one fails, its page opens an empty globe. | The engine shows its own state; weekly browser run (browser-layers.yml) | accepted
- Our old share links (?lib=...) open the globe without a layer. | None was ever indexed | accepted
- The visitor loses our extra layers (weather warnings outside the US, volcano cameras, EV chargers and others, about 55). | Owner chose host-only 12-20; git 142fdf39 has them | accepted

## Licences
- The old public test copy (mwoovancity.github.io) showed the banned brand; unpublished 12-20, its cache may answer for a while. | Check it answers 404 | open
- The weekly browser run put an Esri picture on the home page; step removed 12-20. | tests/ci/workflow-audit.test.mjs | accepted
- Acartia (engine whale layer) states no data licence. | Ask Acartia; rests on gev/DATA_SOURCES.md until then | open
- NASA terms page answers our script 403. | US federal, public domain | accepted
- Open-Meteo and OpenSky: free only while we run no ads. | data/owner-approvals.json ends when ads start | open
