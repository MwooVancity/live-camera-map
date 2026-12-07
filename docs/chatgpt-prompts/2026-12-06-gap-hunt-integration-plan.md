# Gap hunt -> God's Atlas: how we use it and fit it into the site (plan + debate packet)

Owner (2026-12-06): "I need a real plan on how to use the gap hunt and how to incorporate into our website. Once it's all done too, don't forget that." / "plan how to incorporate it into our website cleanly with a strong solid structure, user helpfulness and SEO, and beautifully with screenshots after to make sure we incorporate it all after. But that's only after we add it all." / "all this new shit should probably be on the homepage too" / "Think of the features we need to add from the world github. Because you've always fucked up with the gev repo. Maybe read readme first."
Lesson behind the last line: past work rebuilt or missed things the GEV repo already had because its README, DATA_SOURCES.md and src/layers were not read first. Step 2 below makes that a gate.

## Inputs (all in docs/chatgpt-prompts/)
- Gap hunt v3 parts 1-6, fresh Claude: 2026-12-06-gap-v3-part{1..6}-claude.md (~100 candidates).
- Gemini Deep Research (v1 world, v2 USA+Canada), ChatGPT deep research (v1 world): paste answers here when collected, then ChatGPT review, then fresh-Claude review (owner order).
- World Monitor features (koala73/worldmonitor, AGPL, 91,558 stars): README read 2026-12-06; features/data-sources docs being read; packet 2026-12-06-world-monitor-features.md.
- GEV repo: gev/README.md (731 lines), gev/DATA_SOURCES.md (851 lines), gev/src/layers (airQuality, aircraft, bikeshare, cctv, cyclones, directions, droneAirspace, earthquakes, firms, flights, ghostMaps, gnss, installations, launches, localAdsb, military, news, osmPlaces, perimeters, radio, rail, recentImagery, satellites, shipwrecks, streetLevel, submarineCables, traffic, transit, vessels, weather, wildlifeSightings, wind).

## The plan (each step has a done-check)
1. MERGE. One table, data/gap-candidates.json: id, category (cameras / weather+earth / sky+space / transport / infrastructure / people+nature), source, feed URL, licence quote+URL, commercial (allowed/no/unknown), key? server?, GEV already has it?, Argos has it?, user value 1-5, effort 1-5, status (candidate/approved/off/built). Done = every row of every AI answer is in it or listed as a duplicate.
2. GEV FIRST (gate). For each candidate, check gev/README.md, gev/DATA_SOURCES.md and gev/src/layers before building anything: if GEV has the layer, the work is ENABLE + licence row + our page, never a rebuild. Done = column "GEV already has it" filled for every row with the file/line seen.
3. LICENCE GATE. Every approved row gets a data/source-permissions.json row quoting its terms. Unknown or non-commercial = off (CLAUDE.md). Unknown-terms camera lists may ship link-only only with an owner OK (Georgia precedent). Done = no approved row without a quote.
4. DEBATE THE STRUCTURE (ChatGPT vs Claude, this packet section 7). Then fresh-Claude review. Decision recorded at the end of this file and plan.md section 9.
5. BUILD in batches of 5, highest value/effort first. Each item: importer or GEV enable, licence row, layer page only if it passes "Beats Argos by", home-grid card, tests. Commit per batch; no deploy (owner hold).
6. VERIFY ALL OF IT. Machine check: a test fails if any data/gap-candidates.json row with status approved is missing from the home grid or its layer page. Screenshots phone 390 px + desktop of home, every category hub, 5 sample layer pages, /map/ with each new layer on; Gemini/ChatGPT judge the screenshots; fresh critic told "REJECT if you would not want this" must PASS.
7. Owner says deploy; later ChatGPT GO + owner "go live".

## 7. QUESTION FOR CHATGPT (structure for SEO + user help); my position, attack it
- Home: keep "free cameras + all layers" intent. Grid grouped under 6 category headings (cameras, weather & earth, sky & space, transport, infrastructure, people & nature), each card = layer name + one live fact + link. Live camera wall stays first screen.
- Category hubs /layers/<category>/: one per category, indexable, a table of its layers with freshness and source. Replaces nothing that exists.
- Layer pages /layers/<slug>/: only for layers with real search demand and something to show without the globe (a live table, counts, last update, source, how to read it). Others: card + globe toggle only, no page (avoid thin pages).
- /world-now/ hub for live situation feeds (disasters, quakes, alerts, advisories) per the World Monitor packet.
- Country pages gain a "live layers here" block only where 3+ layers have data in that country.
- No new page type without a "Beats Argos by" line; JSON-LD stays WebSite + BreadcrumbList.
Ask: is this the best structure for search intent and users? What would you cut, merge or add? Which 10 layers first? How to stop 50+ cards becoming a wall?

## 8. WHAT I WANT BACK
Table: page type | URL pattern | search intent | what it shows that Argos does not | index or noindex | build order. Then verdict on my position, then risks. "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION
(after debate)
