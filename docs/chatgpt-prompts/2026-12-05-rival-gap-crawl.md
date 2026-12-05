# Crawl us vs our rivals: find the biggest gaps that would make godseyeview.ca win

## 0. FIRST, before you answer
Restate in 3 lines what I am really asking. Then USE YOUR BROWSER: open every site below yourself, many pages each (home, map, a city page, a road page, a camera page, search, mobile view if you can). If a site blocks you, say so and say what you could not see. Never fill a blank with a guess; "could not verify" is a fine answer. Facts about rivals must come from pages you opened, with the URL.

## 1. OWNER SAID (verbatim, 2026-12-05)
> "I want you to really optimize us to be killing godsview.ai and every other website out there. Find the biggest gaps. Ask ChatGPT to crawl our site versus the competitors. I keep asking you this. Is there anything still missing?"
> "I don't want to miss the planes and layers and ships and stuff like that." (He is buying a ~$10 CAD/month Hetzner server tonight so live planes, ships and server-only map layers can run.)

## 2. GOAL
godseyeview.ca: free world traffic-camera directory (search-first, link-out only: every camera is a link to the official agency picture; we never show or copy the pictures) plus a 3D world map at /map/ (the open-source "God's Eye View" app, which we run unmodified). Goal: be the best site for "traffic cameras near X / on road Y / live world map" searches and win traffic from the rivals below. Money later from traffic. Solo owner, no budget beyond the server.

## 3. RIVALS TO OPEN (all of them)
1. godsviewai.com (and godsview.ai if it exists)
2. godseyeview.space
3. argosatlas.com
4. godseyeview.ai (the original open-source app's site; we run its code)
5. Any other site you find ranking in Google for "live traffic cameras map", "world traffic cameras", "traffic cameras near me", "[city] traffic cameras": name the top 3 you find (e.g. insecam-style sites, 511 sites, webcamtaxi, windy webcams, earthcam) and include them.

## 4. US TODAY (facts; open https://godseyeview.ca to check, it is public but hidden from Google until launch)
- 24,562 official cameras from 31 agencies in 15 countries (biggest: Georgia 3,829; Caltrans 3,443; Taiwan 2,354; Iowa 1,252; Washington 1,199; Oregon 1,137; Japan river cams 1,054; BC 1,036; Hong Kong 1,011; Norway 898; Austin 823; Finland 805; London 792; Quebec 672; Texas 575; Iceland 499; Maryland 451; Montreal 426; Delaware 367; Madrid 357; Toronto 334; Tallinn 255; NSW 250; Calgary 222; others smaller).
- Every camera link is checked by our own checker every 3-12 h; each page says how many links answered and when ("18 of 51 checked links answered"); fake "camera unavailable" signs are detected (Caltrans sign found by picture bytes).
- Planned index at launch: 154 pages: 109 city pages, 23 road pages "in driving order" (I-5, I-80, US-101...), 5 corridor pages (BC Highway 1, 99, Finland Highway 4, Iowa I-35, I-80), Donner Pass page, 6 map-layer pages (weather, hazards, space, airspace, infrastructure, sea), /near/ (cameras, closures, fires, quakes near you), /status/ (which networks work), /sources/ (who runs each network and the licence), /data/ (free CSV/GeoJSON/KML downloads), live road closures for BC and Minnesota, Iceland briefing.
- Map /map/: 3D globe with camera markers and many layers (weather radar, clouds, lightning, quakes, fires, satellites, airspace, bikes, some transit and rail). NOT yet live: planes, ships and other server-only layers (server coming tonight).
- No ads, no sign-up, no paywall. Google Analytics. Site search in the header.
- Hard limits: link-out only (no camera pictures shown or proxied unless an agency allows it); no mass auto-generated pages; no copying rivals' text, images, code or brand (ideas and page types are fine); Google rules first (a penalised site earns $0).

## 5. MY QUESTION
(a) For each rival: what it has that we do not (features, page types, data, countries, camera counts, map layers, speed, mobile UX, search, SEO setup: titles, sitemaps, number of indexed pages if you can see it, schema), and what we have that it does not. Cite the URL you opened.
(b) The 10 biggest gaps, ranked by how much search traffic or user love closing each would win, with: what to build, why it wins, rough effort (hours for an AI coder), and the one line "Beats rivals by: ...". Only gaps that fit the hard limits in section 4.
(c) Which of their strengths we should NOT copy (Google risk, licence risk, or low value), and why.
(d) Camera coverage: which countries/cities with big search demand do rivals cover that we miss, and which official open camera feeds exist for them (agency name + URL of the open data or terms page)?
(e) Is anything still missing for us to beat them that nobody has named yet?

## 6. WHAT I WANT BACK
1) Rival-by-rival table (feature | them | us | URL). 2) Ranked top-10 gap table. 3) Do-not-copy list. 4) Missing-coverage list with feed URLs. 5) GAP CHECK. Facts only from pages you opened; mark anything else UNVERIFIED.

## 7. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# REPLY (fresh ChatGPT temporary chat, Think, browsed 6 min, 50,115 chars, read whole 2026-12-05)
- Opened: godsviewai.com (234,423 cameras incl. river/coast, flights, ships), godseyeview.space (Sentinel Eye, 3,600+ cameras), argosatlas.com (map stuck loading), godseyeview.ai, plus new direct rivals LiveTrafficCam (25,088 US DOT cams, 425 city pages, per-camera pages with 14-day uptime), Roadze (I-95 1,232 cams in driving order + roadwork), CamsAhead (place/ZIP search, near me), EarthPane (Singapore LTA, NZTA, OHGO cams). godsview.ai did not load; Google rankings not verifiable.
- Top gaps: (1) US states Ohio OHGO (public domain, key), NY 511, NC DriveNC, Utah; (2) Ontario 511, Alberta 511 (keys); (3) search and near-me without JS, place/ZIP fallback; (4) interstate pages I-95, I-90, I-35, I-10, 401, Trans-Canada; (5) better city pages; (6) per-camera pages with reliability history; (7) closures beside cameras; (8) planes and ships (server); (9) Singapore LTA (open licence), New Zealand NZTA; (10) SEO/mobile gate.
- New ideas: road coverage score (longest gap between cameras), link-checked vs picture-fresh vs live labels, search analytics events, layer status inside the map.
- Do not copy: plate readers/surveillance categories, inflated mixed counts, mass city pages, accounts. It also said keep link-out; owner overruled 2026-12-05 ("Just do it").
- Claude check: our counts 23,368 traffic + 1,184 river (VERIFIED on /cameras/). Downloads 10,835 (VERIFIED earlier: manifest 10,834). Rival figures UNVERIFIED by Claude.
