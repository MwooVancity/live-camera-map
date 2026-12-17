# ChatGPT packet 2026-12-17: does the engine's server serve most layer data, or does the browser fetch it?

Owner's exact words: "I still don't believe you. You should ask ChatGPT because I really don't believe you."

Context: We host the open-source globe github.com/bilawalsidhu/gods-eye-view untouched. We want our SEO pages to read data only from the engine, not from our own importers. Claude claimed (after reading the code): the engine's SERVER has /api/ routes for only about 20 data sources (flights, military aircraft, vessels, rail, transit, bike share/GBFS, cyclones, fire perimeters, FIRMS, launches, CelesTrak, news, radio, shipwrecks, drone airspace, Acartia whales, OpenAQ air quality, iNaturalist, wind, weather), and most other layers (USGS earthquakes, NWS weather alerts, NOAA aurora, USGS volcanoes, NASA EONET, tsunami warnings) are fetched by the visitor's BROWSER straight from the provider, so the engine server holds no copy a static page could read.

Question: Read the repository on GitHub (server/ folder and src/ folder) and check this claim. Which layers go through the engine's server /api/ routes, and which does the browser fetch directly from the provider? Cite file paths you actually opened. If you cannot open the repository, say so plainly instead of guessing.

Answer format: verdict (claim TRUE / PARTLY TRUE / FALSE), then a table (layer, server route or direct browser URL, file path), then what you could not check.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## ChatGPT answer (read in full): PARTLY TRUE
Could open only the repo front page and DATA_SOURCES.md, not server/ or src/ (said so). Confirmed from docs: fire-perimeters, firms, shipwrecks, drone-airspace, inaturalist, acartia, satellites/classified, iss-telemetry, air-quality via server; GIBS, Sentinel-2, KartaView, Panoramax, Esri labels browser-direct.
Its "correction" that OpenAQ goes through the server: NOT MATERIAL, Claude's list already put OpenAQ on the server.
Its doubt that USGS earthquakes may go through /api/: WRONG, gev/src/layers/earthquakes/source.js:3 calls https://earthquake.usgs.gov/... directly (read by Claude 12-17).
Its warning: an engine route may be viewport-limited, sampled, or rate-limited for browsing, so not a reusable dataset. VALID, check per route before switching.

## Fresh agent (no conclusions given), from code
- Earthquakes, NWS alerts, EONET: browser-direct (gev/src/layers/earthquakes/source.js:3; gev/src/library/entries/nws-active-alerts.json:16; nasa-eonet-events.json:15). Aurora, volcano alerts, tsunami: no engine code at all.
- Engine server: ~40 /api/ routes.
- Our 77 parts: 12 already read the engine API; ~6 unsure (flights, cityplanes, airquality, bikes, inat, gvp); ~59 no. ships, trains, trainsus, transitus use providers the engine does not (Digitraffic, MBTA), so NOT switchable.
- 14 site files mention layers.json/loadLayers; layers.json tracked in git, 41.3 MB; production.yml:92 refetches each deploy.

## Correction (Claude)
I said "8 more parts could switch". Fresh check: at most 6, and only if each route returns the same global data (unchecked). Ships, trains, US transit cannot.

## Round 2: ChatGPT given the code (engine-routes-pack.txt, 2 MB: engine server, browser layer sources, library entries, our importer)
Chat "Repository audit" (A/B answer dialog). CORRECTION: I wrote "60+ min stalled"; false, it was about 5 minutes (ChatGPT worked 4m 21s). I closed the tab too early and reopened it. Partial text read in full: PARTS has 78 entries, not 77 (Claude's count wrong by one); from our importer, earthquakes/alerts/aurora (lines 91-124), EONET/volcanoes (268-278), tsunami (296-306) fetched from providers directly; fire perimeters, FIRMS, launches, airspace, wrecks, cyclones, news, whales use engine routes. No verdict on the switchable list. UNREAD: the final answer (tab closed 12-17; reopen the chat to read).

## Round 2 final answer (read in full, 12-17): PARTLY TRUE, from the code
- 78 parts: 11 YES (wind, fires, heat, launches, stations, airspace, wrecks, cyclones, whales, milair + 1), 9 PARTLY (news, radio, flights, airquality, cityplanes, trainsus, transitus, bikes, gvp, inat), 58 NO.
- Earthquakes, NWS alerts, aurora, USGS volcano alerts, EONET, tsunami: Claude CORRECT (no engine server route; earthquakes gev/src/layers/earthquakes/source.js API_URL to USGS).
- PARTLY routes are limited: OpenAQ and iNaturalist need a bounding box or return a global SAMPLE; radio capped at 750 stations (gev/server/providers/radio/constants.js); flights ADS-B fallback needs coordinates; gbfs one feed at a time; FIRMS needs FIRMS_MAP_KEY.
- Verdict: do not mass-delete; the 58 NO are missing engine routes, not duplicates. Delete an importer part only with 3 proofs: code proof, real-data proof (same global records), deployment proof (live server returns it).
- Not checked by ChatGPT: gev/src/library/proxy.js, transit config, live server responses, production keys.
