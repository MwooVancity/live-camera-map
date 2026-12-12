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

# DECISION (2026-11-29, not part of the prompt)
ChatGPT temporary chat, Think on, signed-in free account, told to ignore memory. Upload limit reached, so the prompt went as pasted text (a shortened copy of sections 0 to 9) and the screens were described in words, not shown. It opened the live pages itself. Reply read except the last part of its closing sentence. Answer: NO-GO.
- Weather numbers without units: RIGHT that they were unreadable; its fix (hide) replaced by decoding. NTCIP 1204 v04 text read: essAirTemperature and essSurfaceTemperature "tenths of degrees Celsius", essAvgWindSpeed and essMaxWindGustSpeed "tenths of meters per second", essVisibility "decimeters". Caltrans field page cites the same object numbers and missing codes. 41 stations against nearest NWS: median difference 1.1 C, 34 within 4 C (20.8 C if Fahrenheit); Selma 28160 = 2,816 m against NWS 2,816 m. Madera 117719 disagreed with NWS 306 m (18 km away): one sensor can be wrong, said on the page.
- First camera too late, Georgia wall of text, I-5 source text: ACCEPTED, built (8 road buttons open, the rest folded; source text one tap away; test added).
- Georgia publisher date and missing terms: ACCEPTED, now in the visible summary.
- City assignment rule: already on the city page (coverage block); not moved.
- "Get written permission": NOT DONE, owner rule (public free data with credit, no permission emails). Its point that no terms is not a licence stands as a risk.
- robots block plus noindex: true for a partial launch; matters only at go-live.
- Server after indexing for ranking: its view. Owner wants the server first; owner's decision kept.
- Gate it proposes: rights per page, 50 random cameras per source checked, first camera within one screen after filters on a real phone, 4 of 5 testers find a camera in 20 s, then 3 to 5 pages first, 60 days of Search Console.
- Where it says we can win: cross-state I-5 list, cameras by road, name and status. Where never: "live right now" with pictures.
MISSING: rights per source UNKNOWN (beyond data/source-permissions.json); 50-camera sample UNKNOWN; demand UNKNOWN; real phone and testers UNKNOWN; robots and headers VERIFIED(read live 2026-11-29 earlier); indexable URL list UNKNOWN; globe running cost UNKNOWN.

## Position sample (2026-11-29, after the reply)
50 random cameras per source (all 13 of A22, all 36 of Catalonia), 1,499 in total, against OpenStreetMap: a public road within 300 m for 1,497. No road: one Maryland (39.2969, -79.3648) and one WSDOT camera. Where the source names a road, the named road was there for all but Calgary 3, Luxembourg 3, Digitraffic 1, Georgia 2 (express-lane codes), Hong Kong 6, Iowa 1 (I-380 drawn as US 218), Toronto 1; Georgia, Hong Kong and Iowa read: name differences. Not checked: that the picture shows that road (pictures are not opened), and links beyond the 3-hourly check.
