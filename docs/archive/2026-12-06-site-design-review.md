# ChatGPT packet: the whole site looks lazy; what to change, page type by page type

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "Looks like a lazy page"
> "The entire website looks lazy.  Argos has dynamic gif on page / Ours is unattractive and weak seo and unhelpful and not interesting"
> "screenshot it all to ChatGPT, every single page. It looks, our website is lazy. It has no design or thought behind it."

## 2. GOAL AND WHO IT SERVES
godsatlas.com: free world traffic-camera directory (23,386 official road cameras, 16 countries) plus a 3D globe (open-source God's Eye View engine, MIT). Visitors: drivers checking a road, people curious about live cameras, people who found Argos Atlas (argosatlas.com, 222,839 cameras, free account map + paid plans). Goal: beat Argos on helpfulness and interest; Google traffic; ads later. Not launched (noindex).

## 3. SITUATION (facts)
- Attached: 4 contact sheets, the FIRST SCREEN of 20 page types, phone (390 px) and desktop (1366 px): home, map, all cameras, country, state, city, roads hub, road, corridor, mountain pass, layers hub, flights layer, status, sources, data, God's Eye View explainer, Argos alternative, near me, guides, about.
- Local build: /map/ says "map engine not deployed" only locally; live it shows the 3D globe in an iframe.
- Camera pictures: we may show the agency's latest picture by <img> straight from the agency (never proxied or stored) for 31 sources whose terms allow it. Today only road/corridor lists show them, small, deep in the page.
- Style: dark "GEV terminal" look copied from the God's Eye View app (monospace headings, cyan accents). Static Astro site, no backend, no database.
- 189 pages: ~130 are city/region/road pages from one template each.

## 4. CONSTRAINTS (verbatim)
- "Argos: copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand."
- "Pictures (owner 2026-12-05: 'Just do it'). Camera pictures show via <img> straight from the agency when sources.json image_display is allowed (terms forbid = off); never proxy or store."
- "No database, backend server for the site, or mass page generation."
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review."
- Phone first; fast; accessible.

## 5. WHAT I ALREADY DID
- Built pages for data and SEO coverage; one visual (rotating globe) on the home page only. Owner now says it looks lazy, unattractive, unhelpful, not interesting.
- Separate open question you raised before: God's Eye View brand policy says hosted copies must use their own name; we own godsatlas.com.

## 6. EXACT EVIDENCE
The 4 attached images (sheet-phone-1, sheet-phone-2, sheet-desktop-1, sheet-desktop-2). Page paths are printed above each screenshot.

## 7. MY QUESTION
Be a brutal product designer and SEO lead. For each page type: what makes it look lazy, and the 1-3 changes that would make it the most useful and interesting result. Then the 5 site-wide changes with the biggest effect (e.g. live camera picture grid on home/city pages that refreshes, picture-first city pages, a hero with motion from real agency pictures, cleaner type, less text). Rank by impact per hour of work. What would a top camera site do that we do not?
My recommendation: (1) live-picture mosaic hero on home and each city/region page (real agency pictures, refresh every minute, click to open); (2) city pages picture-first: grid of the cameras that answered, list below; (3) cut every intro paragraph to 1-2 lines; (4) bigger, friendlier body type, monospace only for labels; (5) rebrand to "Gods Atlas" matching the domain.

## 8. WHAT I WANT BACK
Table first (page type | what looks lazy | change | impact | hours), then the top 5 site-wide changes in order, then risks (speed, agency terms, SEO). "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
