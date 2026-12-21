# Edge cases: God's Atlas

Every edge case named in a reply goes here the same turn (owner 12-13). Each line: what breaks | guard or fix | status. Closed ones were removed 12-20 (git history has them).

## Engine or upstream faults (no workaround without Mike's yes, rule 1)
- Chat and voice show "Could not connect": the engine wants an AI key in the server env. | Owner decision (plan.md) | open
- Whale panel shows "iNaturalist HTTP 403": that route also serves non-commercial records, so we refuse it; whales come from Acartia only. | accepted
- Austin cameras empty: the engine's address (data.austintexas.gov/api/views/b4k4-adkb/rows.json) answers 410 Gone; the city's /resource/b4k4-adkb.json answers 200 (both read 12-20). | Upstream fix; reporting it on their GitHub needs Mike's yes. /sources/ says a network can be empty | open
- Military aircraft and GPS interference do not work: adsb.lol never answers the engine's client names (gods-eye-view-adsblol-proxy/1.0, gods-eye-view-gnss-integrity/1.0: no reply in 14 s from our server or a laptop, 12-20); other names get 200 in under 0.4 s. | Page removed, /globe/ names both. No other name sent to get round it; reported 12-20, engine issue 2589 | open
- The engine starts Military Flights by itself, so every visitor saw a red "LOAD FAILED". | Mike said yes 12-20: our build leaves that source out (ops/deploy/gev-static.vite.config.mjs); tests/immutability/pin-update.test.mjs turns red if the engine moves the line. Seen live 12-20 10:23 UTC: no red tag in 70 s, phone and desktop | accepted
- Flights have no spare: the engine's fallback when OpenSky fails is adsb.lol with a name of the same kind (gods-eye-view-adsblol-regional-fallback/1.0, not tested). | Red run when flights have under 100 rows | open
- The engine's loading screen stays until every layer in the link has loaded; cameras are slow (camera page 11.7 to 21.6 s, 12-20). | Our globe button and place links name no layer. The button: the engine then starts live layers of its own choice (seen 12-20: flights, satellites, storms). The camera page keeps the wait | open
- Old layout, found 12-20 by a checker, not changed: /sources/ at 320 px cuts words in its licence column (52 px wide); breadcrumb links are 17 px tall and body links on about, privacy, globe and sources about 20 px; the footer "About" link is 39 px wide. | Fix in plan.md item 19 (one pass over those pages) | partly fixed 12-21: /sources/ licence column now stacks under its label at 600 px and below (value column 52 px to 258 px at 320 px, measured on a local build); the 17 to 20 px links are inside sentences and unchanged; breadcrumbs are already 44 px (terminal.css:115); credit links under the globe picture measured live 12-21: 44 px tall at 320 and 390 px (home and wind page), so the 3abb447e verifier fail on them is already fixed and live

## Ours
- A network the engine drops or that stops answering leaves the globe until it is back. | Engine behaviour; count in /api/cctv/sources after each engine update | accepted
- OpenSky free flights from one server address: their daily limit for us is unread (terms page 403). | Red run when flights have under 100 rows | open
- Chrome or phone without WebGL: the page says so and keeps its text. | tests/browser/no-webgl.test.mjs; a real phone not yet (P11) | open

- The visitor loses our extra layers (weather warnings outside the US, volcano cameras, EV chargers and others, about 55). | Owner chose host-only 12-20; git 142fdf39 has them | accepted

## Licences
- Acartia (engine whale layer) states no data licence. | Ask Acartia; rests on gev/DATA_SOURCES.md until then | open
- Open-Meteo and OpenSky: free only while we run no ads. | data/owner-approvals.json ends when ads start | open
- Our server refuses some engine requests with every layer on: deploy run 50730517242 (12-21): 38 of 41 layers on, 17 refused (all explained in ops/deploy/live-gaps.mjs), 0 unexplained, 0 lost, 0 page errors; journey 0 red. | Checked after every deploy; a new unexplained one turns the run red | accepted
- Whales (critic 12-21): 'LOAD FAILED' badge shows while 31 sightings load; card has no date. | iNaturalist 403 known; badge wording is the engine's | accepted

- KartaView photos are the default street source. Mike approved the images in chat 12-21 (data/owner-approvals.json; terms section 4: CC BY-SA 4.0). Open: the terms require the credit '© Grab and KartaView Contributors' but the engine's own credit text says '© KartaView contributors' (no Grab); an engine fault, recorded only (rule 1); reporting it upstream needs Mike's yes. | engine credit text | open
- Round 5 critic 12-21: dam cards show no height (job text fixed); engine banner 'SIMULATED traffic service unreachable' appears after the engine auto-switches layers on; data-center card shows 'Local' and repeats name as operator. | Engine behaviour, recorded only (rule 1) | accepted


- Engine behaviour, same on the local engine run (12-21): ski pistes and sea marks are picture tiles (no card), lightning is a faint 8 km grid, hurricanes are empty when no storm, Dublin and Sydney have no trains, trains show no destination. | Recorded only (rule 1); bad for a visitor but not ours | accepted
- Engine behaviour we accept, same on the local engine run (12-21 trim; old rows in docs/archive/edge-cases-2026-12-21-trim.md): Overpass banner, shipwreck panel raw id, stacked cards, HUD SGP4 DEGRADED (SeeSat-L off), air quality shows few stations (free key limit), iNaturalist 403 on whales, Map Stories popup (hidden by our CSS rule, DESIGN.md 2b), earthquakes are one primitive, city search opens a plain map, no Google 3D (no billing card). | recorded only (rule 1) | accepted
- Street photos: the build leaves out the Mapillary token so the engine starts on KartaView; live 12-21 a photo opened at about 500 m, clicks at 2.5 km open none (engine needs a close, exact click). | docker-compose.preview.yml, tests/deploy/rebrand-dist.test.mjs | accepted
