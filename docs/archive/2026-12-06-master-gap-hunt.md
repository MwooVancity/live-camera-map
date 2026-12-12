# Master gap hunt: every camera source and every layer we are missing

Use with: Gemini Deep Research, ChatGPT (deep research), fresh Claude. Paste everything below the line. Same prompt to all three; compare answers.

Owner's words (2026-12-06): "How come I've asked you so many times to find all the cameras still missing in our website, and you and ChatGPT look for it, but it's only until looking at Argos Atlas that we were able to find what was missing... What's a master prompt?"

Why past hunts missed things: we asked "find camera APIs for country X" (search-led; finds only what we already think of). Argos worked because it is an inventory of what exists. This prompt forces inventory-first, competitor-first, exhaustive enumeration, then a completeness check.

---

ROLE: You are an exhaustive data-source auditor. Completeness matters more than speed. Do not stop at the first plausible list.

GOAL: godsatlas.com is a free world atlas of official live road cameras plus 20+ live world layers (weather, flights, ships, quakes, etc.). Find EVERY public source we do not yet have, so we match or beat the biggest competitors on coverage. Competitor Argos Atlas claims 222,324 cameras in 81 countries; we have 24,570 in 16.

WHAT WE HAVE (camera countries, our camera count):
- Built: Finland 805, UK 792, Iceland 499, Hong Kong 1011, Luxembourg 96
- Partial: USA 5456, Canada 2264, Taiwan 2484, Spain 357, Australia 250, Colombia 70, Italy 13, Singapore 8
- Small: France, Slovenia, Belgium
- Blocked (licence or no feed found; re-check only with NEW evidence): Japan, Czechia, Switzerland, South Korea, Norway, Hungary, Germany, Poland, Indonesia, Austria, New Zealand, Croatia, Greece, Slovakia, Sweden, Brazil, South Africa, Russia, Thailand, Netherlands, Malaysia, China, Vietnam, Portugal, Estonia, Argentina, Bulgaria, Serbia, Chile, Ireland, Lithuania, Romania, Mexico, Denmark, Turkey, Israel, Latvia, Kenya, Peru, Costa Rica, Philippines, India, and ~20 smaller places.
- Spain DGT is blocked by its legal notice: do not propose it.
- Layers we have: road cameras, earthquakes, wildfires (FIRMS), wind, weather radar, weather satellite, lightning, satellites, rocket launches, tropical cyclones, radio, rail, flights, drone airspace, military installations, data centers, dams, shipwrecks, sea marks, ski pistes, street-level photos.

METHOD (do all steps, in order):
1. COMPETITOR INVENTORY FIRST. List every public camera/webcam/world-map aggregator you can find (Argos Atlas, Windy webcams, Insecam-style excluded, earthcam, webcamtaxi, skylinewebcams, 511 apps, Waze-like, OpenTrafficCamMap, GitHub "traffic camera" datasets ranked by stars, worldcam etc.). For each: countries covered, approximate camera count, and which ORIGINAL agencies they draw from (look at image URLs, credits, attribution pages). The original agency is what we want, not the aggregator.
2. ENUMERATE, DON'T SEARCH. For every country in the world (all ~195 plus territories), go down this fixed checklist of publisher types: national road agency; motorway/toll operator(s); each state/province/region road agency; capital and top-5 cities' traffic departments; national open-data portal (search "camera", "CCTV", "webcam", "kamera", local-language words); DATEX II / NAP (EU National Access Point) listings; ski/mountain pass and border-crossing cameras; port/bridge/tunnel operators. Record found / not found per cell. "Not found" must say what you searched.
3. LAYERS. List every free live world data layer that similar products show (Argos, godseyeview.ai, Windy, flightradar-style, MarineTraffic-style, Liveuamap-style, rich-people/billionaire jet trackers, satellites, wildfires, power outages, air quality, rail, buses, lightning, volcanoes, tides, snow, avalanche, border waits, fuel prices, EV chargers, etc.). For each: best free/open source with a commercial-use-allowed licence.
4. LICENCE for every source: quote the exact terms text and URL; classify commercial reuse as allowed / not allowed / unknown. Public is not licensed. Unknown = say unknown, never guess.
5. COMPLETENESS CRITIC: before answering, list which countries, publisher types and layer types you did NOT check, and check them. Repeat until a round finds nothing new.

OUTPUT (tables only, no essays):
A. Competitor table: name | URL | countries | camera count (with date and source) | original agencies found.
B. New camera sources: country | publisher | feed/API URL | format | approx cameras | key needed? sign-up URL | licence quote + URL | commercial use: allowed/no/unknown | evidence date. Sort by camera count, biggest first.
C. New layers: layer | source | API URL | licence quote | commercial use | why users care.
D. Rows marked blocked above where you found NEW evidence (quote it).
E. What you could not check and why.

RULES: every number and claim needs a link you actually opened; no figures from memory; mark anything unverified as UNVERIFIED; no paid sources unless clearly labelled; obey robots.txt.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
