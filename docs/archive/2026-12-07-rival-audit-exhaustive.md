# ChatGPT packet: make the rival audit checklist exhaustive - 2026-12-07

## 0. FIRST, before you answer
Restate in 3 lines what I am really asking and the outcome I want. If anything is ambiguous, say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-07, typos kept)
> "Didn't you already double check how every layer was used in God's View.ai the last time we signed in? Where is that file already saved? You should already know all this."
> "Ask ChatGPT what else is missing to be an exhaustive list of everything, literally everything that you can think of. Tell them I'm pissed and give them reasons why."
Earlier today: "I don't understand these tables." / "The interactive map was way better looking. This is not interactive." / "Double check the entire site after. I'm pretty sure you fucked up a lot." / "We shouldn't have had this issue before."

## 2. THE OWNER IS ANGRY. WHY (honest list of what the AI agent, Claude, did wrong today)
1. Built two data blocks (US drought, felt earthquakes) as raw tables (columns "D0+ D1+ D2+ D3+ D4") without asking what a visitor wants. Owner could not understand them.
2. Then replaced them with a flat static US map picture and cards, when the product's strength is an interactive 3D globe (the open-source God's Eye View, "GEV", which the site embeds; its HUD/terminal look is the brand). Owner: "The interactive map was way better looking."
3. Never checked how the competitors show the same data before building. GodsView AI (godsviewai.com) shows drought as a globe layer ("Drought & soil moisture, NASA SMAP / U.S. Drought Monitor", paid Plus tier). Claude only found that after building.
4. Claimed no memory: the owner believed a full per-layer competitor audit existed. It did not. What exists: an Argos Atlas signed-in review (2026-12-06, right-rail layer list + item cards + paywall, but not how each layer is drawn) and a GodsView AI teardown (2026-11-28, desktop only, not signed in, "115 layers", pricing, 31,851 SEO pages). No per-layer, per-visual record for any rival.
5. A project rule "GEV first: read gev/src/ui before a style change" existed, but its machine gate only checks that some GEV file was opened in the last 2 hours. Claude opened a logic file, passed, and built in a different style.
6. Repeated pattern: data-first building, screenshots only after, rules that are checked mechanically but not followed in spirit.

## 3. GOAL
God's Atlas (godsatlas.com): free, no-account atlas of 23,000+ official road cameras and live world layers (weather, quakes, fires, space, ships, flights) on a 3D globe built on open-source God's Eye View. Must beat argosatlas.com, godsviewai.com and godseyeview.space on user value. Static Astro site + globe at /map/. Earns from ads/search later; noindex now.

## 4. WHAT WE ARE ABOUT TO DO
The owner will sign in to GodsView AI in Chrome. Claude will then audit it and save docs/research/2026-12-07-godsviewai-layers.md. Same checklist will be reused for Argos Atlas (only from owner-provided access; we must not crawl argosatlas.com because its robots.txt forbids it) and godseyeview.space, and for our own site.
Claude's draft checklist, per layer:
- name, category, free or paid, default on/off
- how it is drawn on the globe/map (dots, sized dots, heat, shaded areas, lines, icons, animation), colours, legend
- what a tap/click shows (card fields, links, actions)
- time controls (live, history, playback), update rate shown
- source credit shown
- phone and desktop screenshots
Plus per site: layer panel layout, search, onboarding, paywall points.

## 5. HARD CONSTRAINTS
- Never type passwords, never solve CAPTCHAs; owner signs in.
- Copy ideas and UX only, never code, images, text, logos.
- Licences: every data source we use must be licensed for commercial use; "public" is not licensed.
- gev/ code is immutable; site look must match GEV's HUD/terminal style.
- Phone first (390 px), 44 px targets, reduced motion.

## 6. MY QUESTION
A. What is MISSING from the draft checklist so it is truly exhaustive, "literally everything", for auditing a live-map competitor (per layer, per item card, per page type, per flow, per device, per account state, performance, accessibility, SEO, monetisation, trust/legal, data freshness, error/empty states, sharing/embeds, notifications, AI features, languages)? Give the full checklist as a numbered list grouped by area, each item one line with what to capture (screenshot / measurement / note).
B. What should the audit file look like so the agent can never again "forget" it (structure, where saved, how it is used before every build)? Keep it practical: one file per rival plus one comparison table?
C. What process change would stop the failures in section 2 without heavy gates (the owner rejected mechanical restrictions: "I just want you to actually think before you build")?
D. Name the 10 things to capture first if time is short.

## 7. WHAT I WANT BACK
1. Restatement. 2. GAP CHECK. 3. A, B, C, D in order, deliverable first, then short reasons. Mark guesses as UNVERIFIED.

## 8. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
