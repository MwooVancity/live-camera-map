# Edge cases: God's Atlas

Every edge case named in a reply goes here the same turn (owner 12-13). Each line: what breaks | guard or fix | status. Closed ones were removed 12-20 (git history has them).

## Engine or upstream faults (no workaround without Mike's yes, rule 1)
- Chat and voice show "Could not connect": the engine wants an AI key in the server env. | Owner decision (plan.md) | open
- HUD says "SGP4 DEGRADED": our proxy refuses /api/satellites/classified (SeeSat-L, off by owner decision). | Stays while it is off | accepted
- /api/rail/paths/<feed> 404 x31 and /api/fire-perimeters/inciweb 502 x52 in browser run 50178158529. Layers still drew. | Recheck on the next run | open
- /api/terrain/heights 502 x23 of 69 on one phone visit (12-17). | Engine's upstream; recheck | open
- Overpass "temporarily unavailable" banner, shipwreck panel titled with a raw id, stacked cards, long stems at whole-globe view. | Kept as the engine draws them (owner 12-14) | accepted
- Whale panel shows "iNaturalist HTTP 403": that route also serves non-commercial records, so we refuse it; whales come from Acartia only. | accepted
- Earthquakes are one engine primitive: the browser test cannot click a single quake. | Test zooms at screen centre | accepted
- Air quality shows one or two stations after 20 s (live, 12-20: 4 of 47 to 435 read per look): the free OpenAQ key is limited. | No page for it; the layer stays in the globe | accepted
- Austin cameras empty: the engine's address (data.austintexas.gov/api/views/b4k4-adkb/rows.json) answers 410 Gone; the city's /resource/b4k4-adkb.json answers 200 (both read 12-20). | Upstream fix; reporting it on their GitHub needs Mike's yes. /sources/ says a network can be empty | open
- Military aircraft and GPS interference do not work: adsb.lol never answers the engine's client names (gods-eye-view-adsblol-proxy/1.0, gods-eye-view-gnss-integrity/1.0: no reply in 14 s from our server or a laptop, 12-20); other names get 200 in under 0.4 s. | Page removed, /globe/ names both. No other name sent to get round it; reported 12-20, engine issue 2589 | open
- The engine starts Military Flights by itself, so every visitor saw a red "LOAD FAILED". | Mike said yes 12-20: our build leaves that source out (ops/deploy/gev-static.vite.config.mjs); tests/immutability/pin-update.test.mjs turns red if the engine moves the line. Seen live 12-20 10:23 UTC: no red tag in 70 s, phone and desktop | accepted
- The deploy's ships check (feeds job) goes red when the pages deploy runs while the map server restarts (12-20: 0 ships at 10:20, 100+ at 10:24). | Re-run that one job after the server deploy; the red was real for those minutes | accepted
- Flights have no spare: the engine's fallback when OpenSky fails is adsb.lol with a name of the same kind (gods-eye-view-adsblol-regional-fallback/1.0, not tested). | Red run when flights have under 100 rows | open
- The engine's loading screen stays until every layer in the link has loaded; cameras are slow (camera page 11.7 to 21.6 s, 12-20). | Our globe button and place links name no layer. The button: the engine then starts live layers of its own choice (seen 12-20: flights, satellites, storms). The camera page keeps the wait | open
- First automatic engine update timed 12-20 (gev-update run 50642668052 at 15:16 UTC, server-deploy 50642985123): check 2 min 46 s, pin 7 s, deploy 2 min 52 s, about 6 min in all; the pin moved 0c50de84 to c2f42cc0 and the live map after it showed no red tag, no military request, feeds OK, new satellite files loading (proof.mjs live). | Daily 15:00 UTC; a red job is fixed the same day | accepted
- Visitor check run 50624568831 (12-20, commit e7b87a50): 52 page views and 52 layer views, 0 real errors; slow software drawing flagged ships and buses at 60 s, and one globe link landed on Chrome's error page once (re-opened 3 of 3 fine, 1.7 to 2.8 s). The live map's page blocks the Cloudflare visit-counting script (its own security rule), so visits to the map itself are not counted. | The wait is now 20 s; weekly browser run | accepted
- Old layout, found 12-20 by a checker, not changed: /sources/ at 320 px cuts words in its licence column (52 px wide); breadcrumb links are 17 px tall and body links on about, privacy, globe and sources about 20 px; the footer "About" link is 39 px wide. | Fix in plan.md item 19 (one pass over those pages) | partly fixed 12-21: /sources/ licence column now stacks under its label at 600 px and below (value column 52 px to 258 px at 320 px, measured on a local build); the 17 to 20 px links are inside sentences and unchanged; breadcrumbs are already 44 px (terminal.css:115); credit links under the globe picture measured live 12-21: 44 px tall at 320 and 390 px (home and wind page), so the 3abb447e verifier fail on them is already fixed and live
- Cards spilled past a 320 px screen and broke titles mid-word (found 12-20 by a checker; my first test covered one page). | Card rules in site/tests/home-5-block.test.mjs; a browser run over every page at 320 and 360 px found 0 sideways scroll | accepted
- No Google 3D map: it needs a billing card and a key (first 1,000 opens a month free, then $6 per 1,000; a daily quota is the only hard stop). | Mike 12-20: "I'm not signing up with my credit card": no card, no key, not asked again; the globe stays on the free Esri map and shows the engine's brief "Loading Google 3D Tiles..." line | accepted
- The engine's "Map Stories" card covers half a phone globe on a first visit. | Mike 12-20 ("that's not the root issue"): left as the engine ships it; our build does not hide it | accepted
- Layer and place links named no base map, so the engine tried Google 3D and showed visitors "Needs GOOGLE_MAPS_API_KEY" for a moment (live, 12-20). | Both link builders name esri-imagery; site/tests/design.test.mjs, search.test.mjs | open until seen live
- Search on a phone showed an empty list: one phone style hid every header link but the logo, and results are header links (found 12-20). | Style deleted; site/tests/search.test.mjs | open until seen live
- A city search opens a plain map with a pin and no layers (12-20; before, every camera was on and it took 11.7 s, now 6.5 s). | The engine's panel says "Turn on layers to see what is around"; chosen for speed, most cities have no camera | accepted
- Looked at 12-20, all 27 layer links on the live globe: 25 drew data, hurricanes had none to draw (feed: 0 storms), military failed (its own line in this list). | Weekly browser run | accepted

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
- The old public test copy (mwoovancity.github.io) showed the banned brand; unpublished 12-20, its cache may answer for a while. | Check it answers 404 | closed 12-21: answers 404
- The weekly browser run put an Esri picture on the home page; step removed 12-20. | tests/ci/workflow-audit.test.mjs | accepted
- Acartia (engine whale layer) states no data licence. | Ask Acartia; rests on gev/DATA_SOURCES.md until then | open
- NASA terms page answers our script 403. | US federal, public domain | accepted
- Open-Meteo and OpenSky: free only while we run no ads. | data/owner-approvals.json ends when ads start | open
- Our server refuses or loses some engine requests with every layer on (12-20: 17 of them). | Deny list ones are licence rules; 6 more are explained in ops/deploy/live-gaps.mjs (EXPECTED); terrain heights gave 48 502s in a burst, then 200, the data source's doing. Checked after every deploy; a new unexplained one turns the run red | open
- Street photos: clicking a Mapillary row shows 'No street-level imagery within 50 m of that point' (12-20, Amsterdam). | The engine asks graph.mapillary.com directly, not through our server; Mapillary answered 200 with nothing, so it is their data or token, not our proxy. Engine fault: no workaround, Mike told | open
- Trains (critic 12-21, real Chrome): Rail says 'No feed here yet' at Rotterdam/Stockholm/London, 0 in view at Helsinki; godsatlas.com promises trains in Finland, Norway, Spain. | Engine feed coverage or our page text is wrong; Norway/Spain/Australia unchecked | open
- Trains round 2 (critic 12-21): none found in Spain, Ireland (night) or Australia (engine: 'No feed here yet'); cards show no destination. | godsatlas.com trains page promises all three; fix text or confirm by day | open
- Ski pistes (critic 12-21): lines draw in Zermatt but four clicks open no card. | Engine behaviour; page says 'Opens at Chamonix', unproven | open
- Lightning (critic 12-21): switches on with 'nowCOAST 20m ago' but nothing visible after flying to the Americas. | Engine data or draw; not ours to patch | open
- Whales (critic 12-21): 'LOAD FAILED' badge shows while 31 sightings load; card has no date. | iNaturalist 403 known; badge wording is the engine's | open
- Sea marks (critic 12-21): buoys and lights draw, clicks open no card. | Engine behaviour | open
- Hurricanes (critic 12-21): 0 advisories, empty globe with no message on the map. | Engine; page text is honest | open
- Local engine run (12-21, critic): ski pistes, sea marks and lightning behave the same on the engine and on our host. | Engine behaviour, hosting is not the cause | accepted, still bad for a visitor

- Sea marks and ski pistes open no card: by design. The engine lays OpenSeaMap and OpenSnowMap picture tiles over the globe (gev/src/data/osmOverlays.js, read 12-21); a picture has nothing to click. | Our jobs asked for a card; fixed in data/layer-jobs.json | closed
- Street photos: our Mapillary token returns no images; fixed by building without it so the engine starts on KartaView (12-21). | ops/deploy/docker-compose.preview.yml, tests/deploy/rebrand-dist.test.mjs | open until seen live after deploy
- KartaView photos are now the default street source: the source-permissions row says CC BY-SA 4.0 and no token, but imagePermission is 'unverified' and needsHumanReview is true (verifier 1fd09536, 12-21). | Read KartaView's terms page before go-live; engine provider order checked: Mapillary, Google, KartaView, Panoramax (streetLevel.js lines 19-22 in the engine's app layers) | open
- Round 5 critic 12-21: dam cards show no height (job text fixed); engine banner 'SIMULATED traffic service unreachable' appears after the engine auto-switches layers on; data-center card shows 'Local' and repeats name as operator. | Engine behaviour, recorded only (rule 1) | accepted

- Recheck after deploy 12-21 (fresh critic, live): street photos now start on KartaView (791 purple lines in Amsterdam, no Mapillary lines) and a KartaView photo card opened at about 500 m; three clicks at 2.5 km opened none (engine needs a close, exact click). Trains page text matches the map (Finland 108 in view, Madrid 131). /sources/ text complete. | engine behaviour at far zoom; fixes confirmed live | closed
