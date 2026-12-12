I checked all 78 parts in `ops/importers/layers.mjs`, every `ops/importers/*.mjs` importer, and `ops/deploy/gev-snapshots.mjs` against the engine. 12 of our parts already use the engine, 5 jobs should switch to it, 26 overlap with an engine version, and 68 have nothing in the engine. Overpass needs fixing first.

How I matched: I searched `gev/server` and `gev/src` for each of our source hosts. For the main sources I also opened the engine files. I read the Overpass files in full (constants, transport, cache). For OpenAQ, iNaturalist, bikes, flights, ships, rail, FIRMS, wrecks and library I only read the limit and setting lines. Where I put NONE, no engine file names that host; I did not read every engine file line by line. Nothing was edited.

## Overpass: why we got banned
- **The engine never uses public Overpass by default.** It only queries servers the operator lists in the `OVERPASS_UPSTREAMS` setting, up to 8 (`overpass/constants.js:49`). With none set, it answers "not configured" with a 503 and no retry (`transport.js:overpassNotConfigured`).
- **It forbids the exact query we send.** It treats "everything inside a country area" queries as the abuse case and rejects them (`constants.js:OVERPASS_AREA_ELEMENT_RE`, used at `query.js:144`). Ours is `way["power"="line"](area.a)` over a whole country (`osm-lines.mjs:20`).
- **Its other limits:** boxes at most 12 degrees, query timeout at most 30 s, 6 requests at once. Visitor requests are rate-limited at 90 a minute per visitor and 300 overall (`overpass.js:57`).
- **It backs off when refused.** A 429/406 or a "rate_limited" message puts that server on cooldown. It honours Retry-After, otherwise waits 30 s doubling up to 5 min (`transport.js:retryDelay`). Rate-limited and error answers are never cached.
- **It caches hard.** Answers are kept 24 h in memory, 7 days on disk and 30 days for boundaries, with an old copy served when servers fail (`cache.js`).
- **Its feature search** (`/api/osm/features`) is limited to 4 square degrees, 1,000 results and 12 requests a minute, and also uses no area filter.
- **Our side:** `osm-lines.mjs:16` posts to public overpass-api.de with country area queries and a 180 s timeout. It does stop on any refusal, but every run still asks the public server again; the engine never does that.
- **Fix:** keep our job (the engine has no hiking or power-line layer). Use only a server set by the operator, the way the engine does, and query in small boxes (4 square degrees or less) instead of whole countries. If no server is set, skip the job; never fall back to a public instance.

## Table
"MAP+" means our part already reads a static copy of the engine's own route, made by `gev-snapshots.mjs`. Line numbers in the "our fetch" column are in `ops/importers/layers.mjs` unless another file is named.

| id | our fetch | engine equivalent | how the engine fetches | verdict | risk |
|---|---|---|---|---|---|
| wind, fires, heat, launches, stations, airspace, wrecks, cyclones, news, radio | :118-171, MAP+ | windProxy, firePerimetersProxy, firmsProxy, launch-library, celestrak, droneAirspace, shipwrecks, cyclones, news, radio | Server with cache. FIRMS: 30 min, one refresh at a time, old copy on failure, needs `FIRMS_MAP_KEY`. Wrecks: daily refresh, 30/min per visitor. CelesTrak: 1 per 2 h | USE ENGINE (already) | Wind serves only the default view (gev-snapshots:19) |
| dams, datacenters | :619-620, engine's own files | `src/data/local_data/*` | Shipped files | USE ENGINE (already) | none |
| whales | :163, calls acartia.io directly | `acartia.js` acartiaProxy, already in SNAPSHOTS | Server cache with cooldown | USE ENGINE: point at MAP+acartia/sightings | Two jobs hit the same host today |
| milair | :328, calls adsb.lol/v2/mil directly | `aircraft/adsb-lol.js:81` /api/military | 12 s cache, 30 s cooldown after a 429, 5-120 s backoff | USE ENGINE: add a snapshot route | Low |
| airquality | :193, loadOpenAq with our key | `openAq.js`, `openAqBudget.js` | Key `OPENAQ_API_KEY`, budget of 1,800 calls an hour, a quarter kept for map views, backoff per station | USE ENGINE: snapshot the route | Needs the key in CI; our budget logic gets deleted |
| inat | :615, up to INAT_PAGES pages, own spacing | `inaturalist/client.js`, `queue.js` | 1 request a second, 60 a minute, daily budget (`INATURALIST_DAILY_BUDGET`), 60 s cooldown, 2-day window | USE ENGINE: snapshot | The engine samples by grid, not every page: check the count |
| wildfire.mjs | NIFC WFIGS, direct | firePerimetersProxy (already MAP+) | Server cache | USE ENGINE: read MAP+fire-perimeters | Keep our near-city filter |
| quakes | :85, USGS 2.5_day | `src/layers/earthquakes/source.js:3`, all_day | Browser fetches USGS directly | MERGE: engine layer on the globe, ours only for page text | Low |
| alerts, nws.mjs, nws-marine-centres | :87, api.weather.gov | library entry `nws-active-alerts.json` | /api/library server, 30/min per visitor, 600 overall | MERGE | Library route needs a server |
| eonet, gvp, tides, gbif | :255, :278, :266, :596 | library entries for NASA EONET, GVP, NOAA tide stations, GBIF density tiles | Library server; GBIF as tiles | MERGE: our tides part also fetches predictions, the engine only the station list | Low |
| powerplants | :436, from our saved OSM file | library entries for EIA and WRI power plants | Library server | MERGE: the WRI CSV is global and CC BY | Licence row needed |
| bikes | :241, Urban Sharing and publicbikesystem | `gbfs.js:145` plus `src/layers/bikeshare/registry.js` | Server; approved host list, station endpoints only, 5 MB cap, rate limit per visitor | MERGE: engine registry, our city list | Needs a server, or keep our snapshot |
| flights, cityplanes | :184, :195, adsb.lol point queries round 5 hubs | `aircraft/opensky.js:394`, /api/flights | Server; one 250 nm adsb.lol query around the visitor's view, cached | MERGE: the engine route is per view, so ours stays as the static fallback | Per visitor = needs our server |
| trains, trainsus, transitus | :215-230; Digitraffic, MBTA JSON, SEPTA | `src/data/railFeeds.js:581,605` (GTFS-RT .pb), `rail.js:256`, `transit.js:8` | Server decodes protobuf | MERGE | Server only; static keeps ours |
| camera importers: caltrans, tfl, drivebc, toronto, calgary, hongkong, iceland, austin, a22, nsw, digitraffic, quebec, taiwan | `ops/importers/*.mjs` | `cctv/sources.js` packs (constants for each; HK at :2282) | Engine catalog loaders, frame throttle in cctv.js:65 | MERGE: move into `gevpacks.mjs`, which already runs the engine loaders | Engine caps (Taiwan 2000); our extra fields |
| ships | :174, Digitraffic AIS without a key | `vessels/ais-live.js`, AISStream | Server websocket, needs `AISSTREAM_API_KEY` | KEEP OURS | none |
| osm-lines | `osm-lines.mjs:16`, public overpass-api.de | none for these lines; the generic Overpass proxy forbids this query | see above | KEEP OURS, but use the engine's rules | **High: this is what got the IP banned** |
| aqhi, emscfelt, drought, aurora, caalerts, volcanoes (HANS), tsunami, floodeng, airports, safecast, pegel, sondes, dwdwarn, heritage, nuclear, fuelfr, meteors, wmowarn, rivflood, coral, spacewx, evde, evfr, sun, phenocam, rivercams, mines, viewpoints, parks, peaks, imocams, evocm, nukeout, jmacams, jmawarn, borderwait, faastatus, travel, bolides, wind_us, argo, buoycams, epic, no2, seaice, ports, snowdepth, npscams | :103-609 | NONE (seaice and no2 use NASA GIBS, which the engine only offers as base imagery) | none | KEEP OURS | Wikidata SPARQL parts (heritage, nuclear) share the host with the engine's wrecks: keep one query at a time |
| singapore, taiwanwra, iowa, ohgo, georgia, madrid, medellin, brla, citalu, ibi511, mdchart | `ops/importers/*.mjs` | NONE | none | KEEP OURS | none |
| caltrans-conditions, fi-roads, tfl-roads, drivebc events, mn-wzdx, iem | `ops/importers/*.mjs` | NONE (the engine only has the cameras for these agencies) | none | KEEP OURS | none |
| places.mjs | copies the engine's Natural Earth file | same file | Shipped file | already engine | none |

## Counts
- **USE ENGINE, already:** 12 (10 snapshot parts plus dams and datacenters).
- **USE ENGINE, switch now:** 5 (whales, milair, airquality, inat, wildfire). Each is a snapshot route in `gev-snapshots.mjs`, so our own fetch code can be deleted.
- **MERGE:** 26 (13 layer parts, counting nws.mjs and nws-marine with alerts, plus 13 camera importers).
- **KEEP OURS:** 68 (49 layer parts including ships, 18 importers, and osm-lines).

## What static hosting can't do (needs our own engine server)
- Flights by the visitor's view (/api/flights): our 5-hub snapshot is the only static option.
- The Overpass proxy and OSM feature search.
- The data library route (NWS alerts, EONET, GVP, tides, power plants as entries).
- GBFS bike proxy, live rail and transit (GTFS-RT protobuf decoding), AIS ships (key plus a websocket that stays open).
- Camera frames that need throttling or a frame time from a header (`cctv.js` /api/cctv), and Street View (Google key).
- Wind models other than GFS, because the engine checks the answer matches its query (gev-snapshots:19).
- OpenAQ per-view sampling, iNaturalist per-view grids, and nowCOAST weather (`weather.js`): only a snapshot of the default view works statically.

Next step: fix osm-lines so it only uses an operator-set Overpass server in small boxes, then add the five switch-now routes to `gev-snapshots.mjs` and delete our own fetches for them.

Files:
- C:\Users\mwoo7\Desktop\live-camera-map\ops\importers\osm-lines.mjs
- C:\Users\mwoo7\Desktop\live-camera-map\ops\importers\layers.mjs
- C:\Users\mwoo7\Desktop\live-camera-map\ops\deploy\gev-snapshots.mjs
- C:\Users\mwoo7\Desktop\live-camera-map\gev\server\providers\overpass\constants.js
- C:\Users\mwoo7\Desktop\live-camera-map\gev\server\providers\overpass\transport.js
- C:\Users\mwoo7\Desktop\live-camera-map\gev\server\providers\overpass\cache.js