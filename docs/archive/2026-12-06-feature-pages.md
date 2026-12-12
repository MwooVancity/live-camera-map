# ChatGPT packet: feature landing pages (godseyeview.space pattern)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "I want less pages but the same traffic."
> "It's 100k visits" (owner's Ahrefs estimate for godseyeview.space)
> "Why no flight, satellite, or radio? Are they all open sky?"
> "Yeah, go, but just use everything except Open Sky. Stop fucking around with it. And we need everything, every feature. Like, don't miss anything that the repo GEV allows us to do. We need all the traffic, and we need everything as much open index, do index as possible."

## 2. GOAL AND WHO IT SERVES
godseyeview.ca: free world traffic-camera directory plus a 3D live map (open-source God's Eye View engine, MIT code). Goal: Google traffic, then display ads, no penalty. Not launched (noindex until owner says "go live").

## 3. SITUATION (facts, each with its source)
- We now index ~102 pages: 15 metro cities, 18 roads, 42 regions, 5 countries, 6 passes/corridors, 2 layer pages (weather, hazards), ~14 core. Source: commit 7b1a34d, site/src/lib/pages.mjs.
- godseyeview.space: 13 sitemap URLs (our crawl 2026-12-06): home, 7 feature landing pages of 515-763 words (live flight tracker 3D globe, satellite tracker, live earthquake map 3D, wildfire map, military aircraft tracker, live public camera map, world radio map), 4 guides of 1,171-1,507 words, guides index. Traffic: ~100,000 visits/month (owner's Ahrefs, 2026-12-06; one estimate, UNVERIFIED elsewhere).
- Third-party estimate: "gods eye view" ~165,370 searches/month (cited by ChatGPT 2026-12-06, UNVERIFIED). Name is a trademark of Metaversity LLC; owner keeps our name, renames on complaint.
- Data we may use, from our licence register data/source-permissions.json: flights adsb.lol (ODbL 1.0); satellites CelesTrak (US-government origin, citation requested) and UCS Satellite Database (free unrestricted use); radio Radio Browser (PDDL 1.0, station stream terms apply); earthquakes USGS; wildfires NIFC WFIGS; weather layers already shipped.
- Off: OpenSky (non-commercial only). adsbdb route data may not be copied without permission, so no flight-route lines.
- Our edge over that site: 24,570 official traffic cameras in 45 regions with health checks every 3 h, so each event can list nearest cameras with distance and direction.

## 4. CONSTRAINTS (verbatim)
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review. Fail one = do not build, or delete. Nothing for a count or ranking trick (no padding, no forced internal links)."
- "Copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand."
- "Datasets, rules, prices and any figure on a page come from a downloaded or searched primary source with evidence, never from memory."

## 5. WHAT I ALREADY DID
- Cut indexable pages 154 to ~102 after ChatGPT (118) and Gemini Deep Research (104) found no evidence that thousands of town pages drive rival traffic.
- I first wrongly said flights/satellites/radio were blocked by OpenSky; only OpenSky is.

## 6. EXACT EVIDENCE
```
opensky-network      licence: Non-commercial research/education   commercialStatus: restricted
adsb-lol             licence: ODbL 1.0                            commercialStatus: allowed_per_doc
celestrak            US-government-origin data, citation requested commercialStatus: allowed_per_owner
ucs-satellite-db     Free, unrestricted use                       commercialStatus: allowed_per_owner
radio-browser        PDDL 1.0; broadcaster stream terms apply     commercialStatus: allowed_per_owner
```

## 7. MY QUESTION
Owner decision: one indexable feature page for EVERY God's Eye View map layer whose data we may use commercially (everything except OpenSky and TeleGeography). The GEV repo's layer files (gev/src/app/layers/): cctv, traffic, flights, localAdsb, militaryFlights, fleetModels, satellites, rocketLaunches, gnss, earthquakes, earthquakeRipples, cyclones, firms (fires), perimeters (fire perimeters), airQuality, radio, news, recentImagery, rail, transit, bikeshare, aisLiveVessels (ships), shipwrecks, submarineCables, droneAirspace, militaryInstallations, militaryAwareness, alprCameras (licence-plate readers), wildlifeSightings, osmPlaces, streetLevel, ghostMaps, directions. Our current layer pages: weather, hazards (indexed); space, airspace, infrastructure, sea-and-outdoors (noindex).
For EACH layer: (1) which public data source GEV uses and whether its terms allow use on an ad-supported site (quote the terms URL; "could not verify" if unsure); (2) target queries and volume with source; (3) current top Google result; (4) what our page must contain to beat it (our edge: 24,570 official traffic cameras, nearest cameras to each event); (5) one page, merged with another layer (which), or not worth a page and why; (6) risks (Google helpful-content, ads policy on military/ALPR/surveillance topics, trademark).
Goal: the maximum number of indexable pages that each pass the three tests; no padding.

## 8. WHAT I WANT BACK
Table, one row per layer: layer | data source + terms URL + commercial OK? | target queries | volume + source or "could not verify" | current top result | what beats it | page / merge with / skip | risk. Then the final page list with count, then 5 plain lines for a non-coder.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## 10. FOLLOW-UP (send after the first answer)
OWNER SAID (verbatim, 2026-12-06): "Yeah, I meant do index later, right? And we've already talked about this with ChatGPT so far, and I don't, and I think we shouldn't be hiding any layer for any country. I want people to be able to see all our pages, and I don't want us to lose traffic. We could be using keyword planner or finding out, a better plan, improve this prompt"
Clarified: all pages stay noindex until launch; at launch the owner wants every usable layer page indexed, for every country where the layer has data (layer x country pages, e.g. "earthquakes in Japan", "live flights over Canada", "traffic cameras Finland").
1. For each layer you marked "page", say whether per-country pages add real, different information (own data, own sources, own events) or would be near-duplicates. Give the countries where it is worth it and why.
2. Demand: you cannot open Google Keyword Planner. Give the exact keyword list (max 150) I should paste into Keyword Planner (owner's free Google Ads account) or Google Trends to settle volumes, grouped by layer and country. Also name any free source you can actually read now.
3. Final tree with counts: indexable at launch / built but noindex until demand is proven / skipped, and the rule that moves a page from noindex to index (e.g. Search Console impressions after N weeks).
4. Any page your plan would hide: name the traffic we might lose and the evidence.
GAP CHECK as in section 9.

## DECISION (2026-12-06; ChatGPT Think 7m20s, read in full)
ChatGPT: 9 feature pages now: traffic cameras, flight tracker (civil only, adsb.lol, OpenSky off, no adsbdb routes), satellite tracker, rocket launches, earthquake map (+ripples), cyclone tracker (NHC/CPHC/JTWC), wildfire map (FIRMS + NIFC perimeters), world radio map, recent satellite imagery (NASA GIBS). 5 conditional: traffic map (needs real TomTom), air quality (drop non-commercial Open-Meteo fallback; filter OpenAQ by licence), street-level (Mapillary terms), live transport (rail+transit+bikeshare allowlist), ship tracker (needs AISStream written permission). Skip: submarine cables, ghost maps (non-commercial); military flights/installations/awareness and ALPR (public locator safety); news (publisher terms); places and directions are map tools, not pages.
Claude checks: OpenSky, TeleGeography already off (register). Ghost maps CC BY-NC-SA claim UNVERIFIED by Claude (check register). Trademark: ChatGPT calls it a launch blocker; owner 12-06 decision "keep the name" stands, risk restated to owner. Counts 24,570 vs OpenCam 256,717 claim UNVERIFIED.
