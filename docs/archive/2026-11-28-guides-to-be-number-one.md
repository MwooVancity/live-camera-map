# Prompt packet: guides to be #1 among God's Eye View clones (2026-11-28)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, copied, typos kept)
> "i think guides are how we can beat everyone else. like how photocraft.im is the best photocraft github repo copy cuz of guides. i have no idea. ask gemini deep research and chatgpt how we can be #1 out of all the rest of the github clones. i think helpful guides on how to use our shit. with tons of screenshots. kind of how we did photcraft.ca guides. but i have no idea." (2026-11-28)

## 2. GOAL AND WHO IT SERVES
worldtrafficcameras.com is a free, no-sign-in world traffic-camera directory plus a free hosted copy of the open-source God's Eye View (GEV) 3D globe at /map/. Money: ads/affiliate/donations later, never a paywall; a Google-penalised site earns $0. Goal: be the most useful, highest-ranking site among the public sites that host or clone GEV, and beat argosatlas.com, godsviewai.com and godseyeview.space on helpfulness and information gain. The reader: a driver or curious person who wants to see a road, a city, or the GEV globe working without installing anything.

## 3. SITUATION (facts, each with its source)
- Upstream: github.com/bilawalsidhu/gods-eye-view, 67,308 stars, 13,349 forks, created 2026-06-22, last push 2026-11-28 (`gh api repos/bilawalsidhu/gods-eye-view`, 2026-11-28). Stars are popularity on GitHub, not website traffic.
- Our catalogue: 24,382 camera links from 31 official sources in 15 countries (ops/status-counts.mjs, 2026-11-26); biggest: Georgia 511 3,829, Caltrans 3,263, Taiwan 2,354, Iowa 1,252, WSDOT 1,199, ODOT 1,137, DriveBC 1,036.
- Our site: 46 city pages, 12 road pages, road search, health checks ("last checked", status words, nearest working alternative), /map/ = static GEV build with cameras, earthquakes, GDACS, EONET, air quality, wildfire outlines, satellites, launches, FIRMS fires, airspace, shipwrecks, wind, KartaView, sea marks. Flights, ships, radar need a server we have not bought. Site is noindex (not yet live in Google).
- 9 guides exist: how to read "last checked" status; what link-out only means; how Caltrans cameras work; what live road conditions mean; how to read a road page; how DriveBC cameras work; Caltrans chain controls; Caltrans lane closures; what to do if a camera link is dead. All text; none uses screenshots of our map.
- Earlier today's guides debate (ChatGPT + Gemini) already ranked 10 guides: (1) why a camera is black/frozen/old, (2) find cameras near you / along a route, (3) is a road really closed, (4) how to read map layers: live vs simulated vs estimated, (5) how we check the camera links, (6) refresh rate by agency, (7) agency guides only where facts differ, (8) winter driving merged into chain controls, (9) God's Eye View explained, (10) one dated comparison. This question is a new angle: screenshot-heavy "how to use our map" guides.
- Other GEV hosts/clones found: godseyeview.space (Next.js site branded "SENTINEL EYE", 13 URLs incl. 6 layer pages + 5 guides, flights feed broken when we looked on 2026-11-27); godsviewai.com (own FAQ: not affiliated with GEV; 31,851 URLs in sitemap; cameras paywalled at $10.99/month; login wall over the map); Gaia Earth View (open-source fork, p2pfoundation wiki); worldwideview (gitee mirror). Our teardown: docs/research/2026-11-28-gev-clones-teardown.md. Our /map/ took ~20 s to a usable globe; godseyeview.space ~8 s.
- Owner's premise checked (curl, 2026-11-28): photocraft.im guides (crop, remove-background, troubleshooting, shortcuts) contain ZERO screenshots: the only <img> tags are the logo. They are long text pages. photocraft.ca (owner's own site) has 24 sitemap URLs; its guides have 0-2 images each (troubleshooting 0 images ~700 words; remove-background 2 example photos). We have NO traffic or ranking data for photocraft.im vs other clones, so "it is #1 because of guides" is a guess.
- No search-volume data (no Keyword Planner/Ahrefs access). No Search Console data yet (noindex).

## 4. CONSTRAINTS (verbatim from our rules)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed; only Mike sets allowed." (So guide screenshots may show our map UI, but a camera's picture must not appear in a screenshot unless that source is allowed.)
- "Noindex stays until Mike says 'go live' in chat."
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review. Fail one = do not build, or delete. Nothing for a count or ranking trick (no padding, no forced internal links)."
- "No database, backend server for the site, or mass page generation. Regional pages need 3+ cameras; only curated pages are indexed."
- "Argos: copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand."
- "Before building a page or block, one line 'Beats Argos by: ...', else do not build it."

## 5. WHAT I ALREADY DID
- Checked the Photocraft premise (above): guides yes, screenshots no.
- Read our earlier guides plan and clone teardown; found clone sites by web search.

## 6. EXACT EVIDENCE
```
photocraft.im/guides/crop: <img> tags = 2, both src="/logo.svg"
photocraft.ca/guides/troubleshooting: <img> = 0, ~724 words
photocraft.ca/guides/remove-background-and-ai: <img> = 2 (example photos)
gh api: {"stars":67308,"forks":13349,"created":"2026-06-22","pushed":"2026-11-28"}
```

## 7. MY QUESTION
How does our site become #1 among GEV hosts/clones? Options:
A. Screenshot-heavy how-to guides for our map and features (open the globe, find a camera, turn layers on, share a view, phone use).
B. Per-use-case guides ("check snow on a mountain pass", "border wait cameras", "see a road before driving", "why a camera is black").
C. Other levers instead of more guides: speed (20 s to globe), reliability, data pages, fixing broken layers, going live in Google sooner.
My recommendation: B first (task guides carrying our own health data), with a few screenshots only where a step is hard to find on the map (A as a small part, not "tons"), plus C's speed fix because a 20 s load loses visitors no guide can win back. Attack this.

## 8. WHAT I WANT BACK
1. Ranked table of up to 10 guide topics: title, search intent / who searches it, why it beats the clones (what info we have that they lack), screenshots needed (how many, of what), evidence for demand (or "no evidence").
2. What NOT to build and why.
3. Do screenshots help ranking or only users? Cite Google documentation if you claim either; say "could not verify" otherwise.
4. Verdict in 3 lines.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

---
## ADDENDUM (round 2, 2026-11-28)
OWNER SAID (verbatim): "ok. ask it for the library of helpful guides too"

Now give the FULL library of helpful guides for worldtrafficcameras.com, not just a top 5: every guide worth building, grouped: (a) finding cameras, (b) reading a camera / why it is broken, (c) trip and road conditions, (d) weather, mountain passes, chains, (e) borders, (f) map how-to, (g) per-country / per-agency how-tos, (h) safety and legal (e.g. not while driving), (i) privacy of public cameras. Existing 9 guides (do not duplicate): how to read "last checked" status; what link-out only means; how Caltrans cameras work; what live road conditions mean; how to read a road page; how DriveBC cameras work; Caltrans chain controls R-1/R-2/R-3; Caltrans lane closures; what to do if a camera link is dead. Our 31 sources include Georgia 511, Caltrans, Taiwan THB, Iowa DOT, WSDOT, ODOT TripCheck, DriveBC, Hong Kong, Norway Vegvesen, Austin, Finland Digitraffic, TfL JamCams, Quebec, TxDOT, Iceland, Maryland CHART, Montreal, DelDOT, Madrid, Toronto, Tallinn, NSW, Calgary, Japan MLIT river cameras, Luxembourg CITA, A22 Brenner.
For each guide: title, search intent, why it beats existing results (information gain), which of OUR data it uses, screenshots needed (only as proof of a step; our UI only, never a camera picture). Then a "do not build" list (thin, duplicate, or needs data we do not hold), with the reason. Table per group, then the top 10 in build order.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
