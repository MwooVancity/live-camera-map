# Gemini Deep Research: what else makes this site best for Google, for users, and for looks

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking. Research the live web: Google Search Central documentation, Google's Search Quality Rater Guidelines, Core Web Vitals docs, and the sites named below. Cite a primary source for every rule or number. Say "could not verify" instead of guessing.

## 1. OWNER SAID (verbatim, typos kept)
> "Well, maybe we don't need a page called God's Eye View Online then. Just get rid of that shit. And ask Gemini deep research afterwards when you and ChatGPT are done debating. What else we need to make this the most perfect site for Google algorithms and user helpfulness algorithms and website prettiness algorithms."

## 2. GOAL AND WHO IT SERVES
https://godseyeview.ca : free directory of official traffic camera links (23,375 traffic cameras plus 1,184 river cameras, 15 countries, 31 public agency sources) and a 3D globe (from the open-source God's Eye View project, MIT code; independent, not the official project). Readers: drivers checking a road or city before leaving; people searching "traffic cameras <city/road/pass>". Money later from display ads. Hidden from Google until launch. Solo non-coder owner, no budget, no server. You may not be able to open our site (robots blocks crawlers until launch); judge from the facts below.

## 3. SITUATION (facts, measured by us 2026-12-01 and 2026-12-02)
- Static site (Astro) on Cloudflare Pages; home page 179 KB; city pages about 90 KB; 156 pages will be submitted to Google (6 held back because every camera there opens one agency homepage).
- City page order: H1 "<City> traffic cameras", "Do not use this page while driving", "51 cameras listed under Los Angeles, 375 within 30 km", "22 of 51 checked links answered at our last check (time UTC); 29 did not or sent a no-picture image", then folded one-line blocks (lane closures, chain controls, signs, forecast, NWS alerts), then the camera list grouped by road (working links first, dead last, each with status word, road, direction), then roads, link health, nearby places. First camera appears about 606 px down on a 1366x695 window. No pictures: link-out only (agency picture permission not granted; Caltrans says photographs may need extra permission).
- Road pages: cameras in driving order along the road, lane closures and chain controls with feed time (up to about 4 h old), road weather stations.
- Other pages: country/region hubs, Donner Pass page, /near/ (nearest cameras from the visitor's position, kept in the browser), /status/ (link-check results per source), /sources/ (licence quote per source), /data/ (CSV, GeoJSON, KML downloads), /layers/ (globe layers), privacy, about.
- Globe /map/: loads in about 10 s on desktop; radar, clouds, lightning, bikes, some buses and trains, quakes, satellites, street-level photos, directions, radio, news; no planes or ships (need a server we do not buy yet).
- Design: dark theme like the God's Eye View app, monospace headings, cyan accent; phone bottom bar (Globe, Cameras, Roads, Layers); search box on every page.
- No ads, no tracking, no cookies today. No Search Console data yet (hidden).
- Rivals: godsviewai.com (about 38,000 template pages, camera pictures on city pages, sign-in wall on its map, $10.99/month), argosatlas.com (we cannot open it; robots), godseyeview.space (globe; its flight feed showed "FEED FAULT"), official agency sites (511GA, Caltrans QuickMap, WSDOT).
- Google Keyword Planner (US, Nov 2025 to Oct 2026): 10K-100K: gods eye view, traffic cameras, live traffic cameras, 511 cameras, caltrans cameras, donner pass cameras, snoqualmie pass cameras. 1K-10K: traffic cameras near me, road cameras, dot cameras, i 80 cameras, border cameras, is i 80 open, atlanta traffic cameras, seattle traffic cameras.

## 4. CONSTRAINTS (verbatim)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed."
- "No database, backend server for the site, or mass page generation."
- "Nothing exists to satisfy a count, census or ranking trick (no padding, no forced internal links)."
- Truth: every number on a page has a dated source. No paid services.

## 5. WHAT WE ALREADY DECIDED (with ChatGPT, 2026-12-01 and 02)
Index every page that passes a quality gate (3+ distinct camera links, enough working links); no city-page factory like the 38,000-page rival; no "God's Eye View online" page (trademark); robots must allow crawling at launch; no pictures until each agency allows them.

## 6. MY QUESTION
Research and rank what is STILL missing, in three groups, with the smallest version of each fix and a primary source:
(a) Google: technical and on-page items for this kind of site (structured data that fits a camera directory, titles and descriptions, internal linking without tricks, sitemaps, Core Web Vitals on phones, page experience, freshness signals for data that changes, how Google treats link-out directory pages, what the Quality Rater Guidelines say about pages like ours and about YMYL for road safety).
(b) Helpfulness: what a driver needs that our pages lack; what top-ranking traffic camera pages and official DOT pages do that we do not; anything our "link-out only" rule makes impossible and an honest way around it.
(c) Looks: what makes a data-heavy page look trustworthy and pleasant on a phone (layout, type, contrast, density), measured guidance only (accessibility contrast rules, tap target sizes, Core Web Vitals), not taste.
Then: (d) the 10 changes with the most effect per hour of work, ranked; (e) what NOT to do (common SEO advice that would hurt us).

## 7. WHAT I WANT BACK
Ranked tables for (a), (b), (c), each row: item, why (with source link), smallest fix, effort (hours). Then (d) and (e). Mark anything you could not verify.

## 8. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
