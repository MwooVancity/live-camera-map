# Master gap hunt v2 (one region per run)

Owner (2026-12-06): "Do we need to improve the prompt that you gave them?" Yes. v1 flaws, seen in the fresh-Claude answer:
1. It listed our coverage by COUNTRY, so the AI re-proposed sources we already run (Georgia 511, Iowa, Maryland, Quebec) and v1 wrongly called Japan and Norway blocked (we run MLIT rivers 1,054 and Vegvesen 898).
2. 195 countries in one run = shallow pass (fresh Claude read ~15 pages). Fix: one region per run, depth required.
3. No "already asked / pending" list, so it re-suggested keys we already requested.
Use: paste everything below the line, replacing REGION with one of: (1) USA + Canada, (2) Europe, (3) Asia-Pacific, (4) Latin America + Africa + Middle East, (5) LAYERS ONLY (world).

---

ROLE: exhaustive data-source auditor. Depth over speed. Do not stop at the first plausible list.

GOAL: godsatlas.com is a free world atlas of official live road cameras plus live world layers. Find EVERY public camera source in REGION that we do not already run, biggest first, so we beat Argos Atlas (claims 222,324 cameras, 81 countries; we have 24,570). Pictures are shown only where the licence allows; otherwise we list the camera's name and place with a link to the agency's own page, so a source with unknown terms still counts if its list is public.

SOURCES WE ALREADY RUN (do NOT propose these): Georgia 511 3,829; Caltrans 3,443; Taiwan THB 2,354; Iowa DOT 1,252; WSDOT 1,199; Oregon TripCheck 1,137; Japan MLIT rivers 1,054; DriveBC 1,036; Hong Kong 1,011; Norway Vegvesen 898; Austin 823; Finland Digitraffic 805; TfL JamCams 792; Quebec MTMD 672; TxDOT 575; Iceland 499; Maryland CHART 451; Montreal 426; Delaware 367; Madrid 357; Toronto 334; Tallinn 255; NSW 250; Calgary 222; Taiwan WRA 130; Louisiana DOTD 118; Luxembourg CITA 96; Medellin 70; King County 58; Catalonia 36; A22 Brennero 13; Singapore LTA 8.
ALREADY REQUESTED (skip): Idaho, Utah, Alaska, Ohio OHGO, NY 511, Wisconsin, Arizona, Manitoba, New Brunswick 511 keys; Taiwan TDX; Sweden Trafikverket; Prague Golemio (no cameras).
KNOWN BLOCKED (only report NEW evidence): Spain DGT (legal notice), Alaska (copying prohibited), OpenSky.
LAYERS WE HAVE: earthquakes, wildfires, wind, radar, weather satellite, lightning, satellites, rocket launches, cyclones, radio, rail, flights, drone airspace, military sites, data centers, dams, shipwrecks, sea marks, ski pistes, street-level photos, air quality.

METHOD for REGION:
1. COMPETITORS: for each aggregator showing cameras in REGION (Argos Atlas via third-party info only, Windy webcams, 511 apps, OpenTrafficCamMap, GitHub repos with "traffic camera" ranked by stars), find which ORIGINAL agencies they pull from (image URLs, credits). Agencies are the target.
2. ENUMERATE every country/state/province in REGION against: national road agency; motorway/toll operators; each state/province agency; capital + top-5 cities; open-data portal (search camera, CCTV, webcam, local-language words); EU NAP/DATEX II (Europe); passes, borders, bridges, tunnels, ports. Mark found / not found with what you searched.
3. For each find: camera count you SAW (not guessed), feed/API URL, key needed + sign-up URL, licence quote + URL, commercial use allowed/no/unknown.
4. COMPLETENESS CRITIC: list every place in REGION you did not check; check it; repeat until a round adds nothing.

OUTPUT (tables only): A competitors; B new sources sorted by camera count; C (LAYERS run only) new layers with source, API, licence, why users care; D new evidence on blocked rows; E not checked and why.
RULES: every number and claim needs a link you opened; mark the rest UNVERIFIED; no figures from memory; obey robots.txt.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
