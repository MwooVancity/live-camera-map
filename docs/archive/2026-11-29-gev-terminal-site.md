# Make the whole site look and work like the GEV terminal (2026-11-29)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking. If the goal conflicts with a constraint, say so.

## 1. OWNER SAID (verbatim, 2026-11-29)
> "Kinda looks like shit to read this how gev terminal does jt? Don't stray too far orbit least try and think of how the gothub repo original user interface intent would be"
> "Either repo or terminal / Make sure it's integrated in major md files / I don't like our entir3 website design / Look how photocraft .im looks like photocraft github repo we need our entire site to pretty much be like terminal actually / Maybe talk to vhztgpt again throw it some zip files to help understand terminal user interface and helpfulnes"

## 2. GOAL AND WHO IT SERVES
Free directory of official traffic cameras (God's Eye View, godseyeview.ca) around the open-source GEV globe (MIT). Drivers checking a road before leaving, mostly on phones. Every page must look and behave like the GEV terminal, while being the fastest way to find a camera.

## 3. SITUATION (zip gev-terminal.zip attached)
- gev-ui/: GEV's own stylesheets and UI kit (MIT), index.html, panel-surfaces.md. shots/gev-1 to 3: the running GEV (panels, search, context). shots/photocraft-1, 2: photocraft.im (owner's model: the site leads with the real app window, then a strip of numbers, little prose).
- our-site/: our Astro pages, layout, components. shots/our-*: our pages today (document style: paragraphs, boxes, long lists).
- What I see in GEV: globe in a round viewport in the middle; glass panels left (DATA LAYERS) and right (CONTEXT, CCTV); mono uppercase spaced panel title with a fading line; group headings; rows = icon, bold name, small mono line "source · age", state pill on the right; counters as tiles; chips; one search bar (Ctrl K) at the bottom; phone = full-screen globe, bottom tab bar, one sheet at a time.
- Page types: home, countries, country, region (up to 3,829 cameras), city, road (driving order), live blocks (ice, disruptions, closures, weather), guides, status, sources.

## 4. CONSTRAINTS (verbatim)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed." So no camera picture may be shown.
- gev/ is never edited; its MIT code may be reused with its licence. Its README media and logo are not licensed.
- Pages are static HTML, readable without JavaScript, with real headings and links for search engines; text contrast at least 4.5:1; body text at least 16 px (GEV uses 8 to 10 px labels; too small for a phone page); touch targets 44 px; LCP under 2.5 s, so the 7.5 MB globe cannot load on every page.
- Global header search box, "Do not use this page while driving", status words explained, source and time on each data block stay.

## 5. WHAT I ALREADY DID, AND WHAT WAS WRONG
Today I folded source text, cut road buttons to 8, added a Finland ice table and London disruptions without opening GEV; the owner dislikes them. A gate now refuses page edits unless GEV was read or seen.

## 6. EXACT EVIDENCE
The zip.

## 7. MY QUESTION
(a) Which GEV components map to which of our page parts? Table: our part, GEV file and selector in the zip, how it is used, what must change for reading and phones.
(b) Desktop and phone wireframes (text) for region, city, road, home. My proposal: left panel = places or roads as GEV layer rows; middle = round viewport with a static dot map of our camera positions (our own data), button "Open here in the globe"; right panel CONTEXT = counter tiles (cameras, answered, unavailable, last check) and alerts as entity cards; camera list as layer rows with a status pill; phone = viewport on top, bottom tab bar Cameras / Roads / Alerts / Search as plain anchors. Attack it.
(c) Live blocks (Finland ice, London disruptions): rewrite both as GEV would show them.
(d) Where would copying GEV make the page LESS helpful for a driver, and what do you do instead?
(e) Guides and status pages: how far should they follow the terminal?
(f) What in photocraft.im should we copy as a pattern, and what not?

## 8. WHAT I WANT BACK
Table (a) first, wireframes, then (c) to (f). Then a CSS block (one file, under 250 lines) built from the zip's tokens for: viewport, panel, panel title, group heading, row, status pill, counter tile, chip, entity card, bottom tab bar. Cite file and selector for each. "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
