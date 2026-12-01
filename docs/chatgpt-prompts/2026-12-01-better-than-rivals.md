# Are we better than every rival, as a real visitor would see it

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking. If the goal conflicts with a constraint, say so. Open the live pages yourself and use them like a stranger; say which pages you could not open. Do not flatter.

## 1. OWNER SAID (verbatim, typos kept)
> "Okay, we can do the server shit later, but is anything still missing in this situation? Look at godsview.ai. I think that's the official website. Are we better than it in every single way? I need you to be a real human and double check for me."
> "literally interact with it" / "i need u to open it in my browser" / "and go thru it like a real human" / "ask chatgpt and gemini to do the same" / "google needs to favor us"

## 2. GOAL AND WHO IT SERVES
https://godseyeview.ca: free traffic camera directory (15 countries, 24,559 official links) plus a 3D globe from the open-source God's Eye View (MIT). Independent, not the official project. Hidden from Google (noindex) until we are ready. Money later from ads. No budget, no server now (decided today).

## 3. SITUATION (all seen by Claude today in a normal Chrome, 1536 px desktop; 390 px phone screenshots)
- godsview.ai does not open. The official project is https://godseyeview.ai. Clone-like rivals: https://godsviewai.com and https://godseyeview.space.
- OFFICIAL godseyeview.ai: marketing site. No map to use: "HOSTED VERSION WAITLIST, coming soon"; GitHub or Pinokio install. 65K stars, 25M YouTube views, press (Al Jazeera, NDTV), film-quality clips, 24 sitemap rows. FAQ says other hosted sites are not affiliated.
- godsviewai.com: opens on a live globe of real planes, but a sign-in box covers it; Escape and clicking the menu did not close it, no X. Free account = 30 minutes a visit, 2D only; 3D, cameras on the map, radar, bikes, trains are paid ($10.99 a month); has ads, phone apps, "110,000+ signed up". Public pages with no login: its Los Angeles page says 796 cameras within 30 km and shows PICTURES in the first screen (two of the first six say "Temporarily Unavailable"; opentopia, caltrans, windy sources). Sitemaps hold about 38,000 URLs (4,315 air quality, 8,508 earthquakes, 3,869 camera, 1,783 planes-over, 5,908 place pages) plus a blog.
- godseyeview.space now shows "SENTINEL EYE": a globe, 254 quakes, AIRCRAFT 0, red "FEED FAULT: FLIGHTS, EVENTS".
- OURS: home loads 179 KB, search finds "Los Angeles" and opens /cameras/united-states/california/los-angeles/ : 51 cameras (exact town only), road chips, 2 lane closures, forecast, 2 flood alerts. NO pictures; first camera link is 1,867 px down on a 695 px window (below closures, signs, forecast, alerts). 4,438 px long. Link opens the agency's own picture. /map/ showed a loading screen over 10 s, then a globe with camera clusters; the full-screen map opens on a Georgia camera panel full of terms like "CAL RAW PRIOR", pale blank base map at that height. No planes, no ships. Layers that work free, no account: radar, clouds, lightning, bikes, some buses and trains, quakes, satellites, launches, street-level photos, directions, radio, news. /guides/ is empty ("New guides are being tested").
- No ads, no account, no tracking.
- Picture rights: Caltrans says of its camera feed files "available for integration into your application", "no charge", and of its site "In general, information presented on this website, unless otherwise indicated, is considered in the public domain". Owner has not approved any embed yet.

## 4. CONSTRAINTS (verbatim)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed; only Mike sets allowed."
- "No database, backend server for the site, or mass page generation. Regional pages need 3+ cameras; only curated pages are indexed."
- "Nothing exists to satisfy a count, census or ranking trick."
- gev/ code is never edited. No paid services. Truth and Google's spam rules.

## 5. WHAT I ALREADY DID, DECIDED AND WHY
My honest verdict before asking you: not better in every way. Better: free with no wall, honest, fast pages, works now (official does not), closures and alerts beside cameras. Worse: no pictures, no planes or ships, first camera too far down, slow map start, jargon, empty guides, no brand, no links. Fixes I lean to: (1) pictures from agencies whose terms allow it (Caltrans first, loaded from the agency by the visitor's browser, on tap), (2) cameras first on city pages, with "within 30 km" beside the town count, (3) map opens simple: Los Angeles-style view, panel closed, (4) remove the empty guides link, (5) the two best guides.

## 6. EXACT EVIDENCE
LA page first camera link offset: 1867 px. Our LA page images: 0. godsviewai: "796 public cameras within 30 km of Los Angeles, CA. 136 with live video, 677 traffic cameras."

## 7. MY QUESTION
(a) Table: us vs official vs godsviewai.com vs godseyeview.space, per visitor task (find my city's camera, see the picture, see a plane, check a closed road, use on a phone, trust, first 10 seconds, cost). Who wins each, one reason.
(b) What would make a stranger leave our site in 10 seconds? Ranked.
(c) Is it right that pictures are the number 1 gap? Is the Caltrans wording enough to show its pictures with credit on an ad-supported site? What would you read next?
(d) "Google needs to favor us": for which query types can we honestly win, which never, and what must change first? Their 38,000 pages: threat or scaled-content risk (cite Google's policy)?
(e) Top 8 changes before launch, ranked, smallest version of each, no server, no budget. Attack my five.

## 8. WHAT I WANT BACK
Verdict line first: BETTER / MIXED / WORSE per rival. Then (a) to (e). Max 900 words. Say "could not open" or "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# DECISION (2026-12-01, not part of the prompt)
ChatGPT temporary chat (Think, opened live pages) and Gemini (signed-in), both read whole. ChatGPT: MIXED, MIXED, BETTER than godseyeview.space. Gemini: MIXED on all three; it could not open our site (robots block while hidden) or godsviewai.com, so its scores of us are from the packet.
- ChatGPT, VERIFIED: LA 22 of 51 links answer (51 fetched: 29 send the same size placeholder picture); 23,375 traffic plus 1,184 river cameras; Caltrans conditions: "does make use of copyrighted data (e.g., photographs) which may require additional permissions". My lean that Caltrans pictures were clear to show was WRONG: link-out stays.
- Gemini, VERIFIED: cameras must come before alerts. WRONG: doubt on "within 30 km" (every camera has coordinates, lib/area.mjs). Its date "policies updated August 28, 2026": Google's page says last updated 2026-11-23.
- BUILT: cameras first, working count on top, dead links last, one fold open, 30 km count, gate. NOT built: rename (owner decided to keep the name until a complaint), pictures (permission), guides.
MISSING: ChatGPT and Gemini cannot click our map; real phone, five testers, Caltrans picture permission UNKNOWN.
