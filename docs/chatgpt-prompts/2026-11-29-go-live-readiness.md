# Go-live readiness, fresh reviewer (2026-11-29)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking. If the goal conflicts with a constraint, say so.

## 1. OWNER SAID (verbatim, 2026-11-29)
> "Yeah, don't go live until ChatGPT says that shit too. I need a fresh brain and everything to decide to go live. ... going do index is like the final thing ... we need perfect, solid structure, web design, usefulness, information gain, everything it takes to get to #1 in Google. Right? We only go live if we can get to #1 in Google. And we still haven't bought the server, etc., etc."

## 2. GOAL AND WHO IT SERVES
Free, search-first directory of official traffic cameras (God's Eye View, https://godseyeview.ca) plus a 3D globe at /map/. For drivers checking a road before leaving. Solo non-coder owner, almost no budget; Claude writes the code. Revenue later from ads, only by being the most helpful page inside Google's rules.

## 3. SITUATION
- Attached: two screenshot sheets taken today from the live site: desktop 1366 wide and phone 390 wide; home, Georgia region, Atlanta city, I-5 road, one guide (first 1600 to 1700 px of each).
- 23,191 traffic camera links + 1,184 river cameras, 31 official sources, 15 countries; 19,004 link-checked about every 3 h; 5,371 never checked. Build every 3 h.
- Atlanta: 724 cameras, 157 road buttons shown BEFORE the first camera. Georgia: source and licence text fills the first screen. These are my own criticisms.
- Georgia page lab phone score 91 to 99, LCP 1.9 to 2.9 s (Lighthouse simulated, 3 runs today; not a real phone); 27,745 page elements.
- Non-camera data on some pages: weather alerts, road weather stations, wildfires, work zones (BC, MN), chain controls, lane closures (California), Iceland road data.
- Nothing is indexed (noindex + robots block), so there is zero search data, zero backlinks known, new domain. Who ranks today: one non-Google search for "atlanta traffic cameras live" returned itsga.org, 511ga.org, trafficvision.pages.dev, atlanta.com. Search volumes unknown.
- Server: not bought. Without it the globe has no flights, ships, rain radar, transit, directions; 813 of about 4,700 upstream feature rows are gaps. The camera directory itself needs no server.

## 4. CONSTRAINTS (verbatim)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed."
- "No database, backend server for the site, or mass page generation. Regional pages need 3+ cameras; only curated pages are indexed."
- "Public free data with no terms = use it with credit, remove same day if asked."
- "Before building a page or block, one line 'Beats Argos by: ...', else do not build it." (Argos = argosatlas.com)
- Owner says the server and go live come last.

## 5. WHAT I ALREADY DID
Three design rounds and three info-gain rounds with ChatGPT (ended "nothing new"); 17 guides; status words; nearest working alternative; driving order on road pages; accepted, not built: Finland icy-road forecast, truck parking on I-10, Orange County and Hong Kong journey times, London disruptions.
My own objection to the owner: no one can prove "#1 in Google" while a site is hidden from Google; a new domain with no links also will not be #1 at once. My option: define a measurable gate (below) and accept a small curated first index.

## 6. EXACT EVIDENCE
The two attached screenshot sheets. Georgia page opening text: "3829 cameras on 744 roads, from the Georgia Department of Transportation (511GA) 511GA camera list (No licence or terms page found (checked 2026-11-25); names and links only), imported 2026-11-29. The list has no city or place field: ..." then a second paragraph of source notes, then the city list, then filters.

## 7. MY QUESTION
(a) Is this ready to go live: answer exactly one line "VERDICT: GO" or "VERDICT: NO-GO".
(b) Rank the defects that would stop these pages being the best answer for "atlanta traffic cameras", "georgia traffic cameras", "i-5 traffic cameras". For each: page, what a driver sees, exact change, how I test it.
(c) For the Atlanta and Georgia pages write the order of blocks on the first phone screen. My recommendation: H1, one-line answer with counts and last check, search/filter box, top 8 roads (rest folded), first cameras with status; all source and licence text folded at the bottom.
(d) Link-out only: can such a page honestly beat the official 511 page, and for which queries yes and which never? Is there any permitted way to show the picture that respects the constraint?
(e) Replace "we only go live if we can get to #1" with a testable gate. Should the server come before or after indexing, for ranking only?

## 8. WHAT I WANT BACK
Verdict line, ranked table (max 12 rows), block order, (d) and (e) in short. Max 900 words. "Could not verify" instead of guessing; link sources for claims on Google rules.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
