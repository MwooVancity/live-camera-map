# Helpful design: what should every page do first?

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or conflicts with a constraint, say so.

## 1. OWNER SAID (verbatim, 2026-11-30)
> Our wntire site is missing a huge design for helpfulness
> (earlier the same day) Our homepage isn't seo optimized for every layer in the github repo or for our capabilities

## 2. GOAL AND WHO IT SERVES
A free, independent directory of public traffic camera links (about 23,000 traffic cameras, 15 countries). A person on a phone wants to see one road before leaving home, with no account. Each page must be more useful than the agency page and than other directories.

## 3. SITUATION (measured today on the live site, phone width 390, screen 844 px high)
- Washington State page: 134,546 px, 159 screens, 1,328 links, one Save button per row. Order: title, jump button "Camera list", panel "Context" with 7 count tiles, source and licence text, a dot plot of camera positions (one whole screen), cities, road chips, then all 1,199 cameras as one flat list with a name, road, feed and status filter above it.
- I-5 page: 77,883 px, 92 screens, 827 cameras in 4 direction groups, 552 of them "direction not recorded". Order: title, save, two jump buttons, Context with 6 tiles, paragraph, notice, dot plot, lane closures (14), message signs (45), weather stations (20), alerts, wildfires, then the cameras.
- Los Angeles page: 17,707 px, 21 screens, 51 cameras, first camera after the tiles, plot, roads, closures and 30 message signs.
- United States page: 7,702 px; under each state a paragraph on source and licence.
- Homepage: 6,939 px; search box, "cameras near me" button, counts, countries, roads, 14 map layer cards, tools, cities.
- Donner Pass page: 6,011 px, official report button first, closures, signs, 14 cameras west to east.
- Times are shown in UTC. Nearly every row says "Status: reachable".
- We hold for each camera: name, road, direction (often missing), town (often missing), lat, lon, official link, link check result. For California: lane closures, chain controls, message signs, road weather (about every 3 h). BC and Minnesota road events.
- No visitor data: the site is hidden from search until launch. No user has been watched using it.

## 4. CONSTRAINTS (verbatim)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed"
- "No database, backend server for the site, or mass page generation."
- "The whole site looks and works like the GEV terminal." (dark, cyan, mono headings)
- "We never tell you that a road is safe or open."
- Must work without JavaScript as plain links.

## 5. WHAT I ALREADY DID, DECIDED AND WHY
Search on every page, filters, save without an account, driving order, closures tied to nearest cameras. My mistake: pages open with facts about our list instead of the visitor's task.

## 6. EXACT EVIDENCE
The numbers in section 3, from a browser run today. No screenshot attached unless you can see one.

## 7. MY QUESTION
My proposal, attack it. (a) Task first: the first screen of every list page is "Which road or town?" (all roads and towns as tappable choices with counts), the name filter, and "Nearest to me"; counts, source, licence and dot plot move below the cameras. (b) Long lists fold: region cameras grouped by road, each group a native details element, closed when over 60 cameras in all; the filter opens what matches. (c) "Nearest to me" sorts the page's own cameras by distance, in the browser, after a tap. (d) Show a status only when it is bad or unknown; one line says the rest answered. (e) Road page: cameras grouped by town along the road in order, with closures and signs folded to a one-line count each. (f) Local time of the road beside UTC. (g) Country page: regions as cards, licence text folded.
Rank a to g by helpfulness per hour, say which are wrong, and name what a worried driver needs that none of them gives (using only data we hold). What is the single "huge design" idea we are missing?

## 8. WHAT I WANT BACK
Table first (max 10 rows: change, helps whom, why, risk, do/drop), then the missing idea in at most 150 words, then the exact block order for the region page and the road page on a phone. "Could not verify" instead of guessing. Max 900 words.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# DECISION (2026-11-30, not part of the prompt)
ChatGPT temporary chat, Think on, no screenshot, whole reply read (10,108 characters). Verdict: build a, b, d, c first; e partly; f later; g partly. Missing idea: organise road evidence for a stretch, not cameras.
- BUILT: road and city choices first, folds by road or direction, quiet good statuses with one accurate sentence, nearest to me after a tap with "straight-line, not road distance", signs folded, closures open, facts after cameras, country licences folded behind the agency's name.
- VERIFIED by us: Washington 134,546 px to 5,442, I-5 77,883 to 5,525 (local build without live closures), every camera still in the HTML (test).
- NOT BUILT: local time, stretch view (choose two towns). UNKNOWN: whether five people find a camera faster (owner list).
MISSING: user test, field completeness for 23,000 cameras, live timing UNKNOWN.
