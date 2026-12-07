# ChatGPT answer: home, silos, layer structure (asked 2026-12-06, read 2026-12-07)

Chat: chatgpt.com/c/6b16052a-8618-83e8-b1db-bc69b4ca0ab3 (guest/free). Prompt = owner words + position (a)-(d), see plan.md item 6.

## Verdict (ChatGPT)
Direction right. Keep: camera wall first, real globe recordings, 6 category hubs (reuse /cameras/ as the camera hub), ONE aerial-imagery page, layer<->camera geographic links.
Change: no autoplay on every card (static WebP poster, WebM plays only when visible, max 2-3 at once, preload none, pause control, reduced motion); no giant expanded grid (6 category filter chips + 3-4 featured cards per category + "View all N" expands in place; all links in server HTML); index a layer page only after gates (distinct intent, licence OK, working data, coverage, value off-globe).

## Release order
0 inventory + licence audit -> one layer registry (static JSON, build-time): layer_id, name, category, runtime_status, source_ids, commercial_status, coverage, freshness, homepage_visibility, preview_status, page_status, search_intent, differentiation_evidence. Home, hubs and /layers/ all generated from it.
1 design + wireframe (390 px + desktop) -> 2 category chips + searchable explorer -> 3 preview recording pipeline (scripted camera position, poster + WebM 320x180, 2-4 s, 15-35 KB) -> 4 hubs -> 5 layer pages + geo links -> 6 SEO/perf/visual QA.

## Ten layer pages to investigate first (upgrade existing URL if one exists)
Weather alerts, earthquakes, wildfires, hurricanes, air quality, tides, aurora, aerial imagery (one page), surface water, street-level imagery. Not standalone: night lights, geology, terrain, bridges, power plants, EPA sites, per-provider imagery.

## Home order
Hero + Open globe; camera wall; 6 category chips; layer showcase (posters, play on view); what is happening now (events + nearby cameras); explore by place; coverage + downloads; how it works.

## Checks (VERIFIED / UNKNOWN / NOT MATERIAL)
- WRONG: says our homepage is "godsviewai.com" with 23,367 + 1,184 cameras. godsviewai.com is a competitor; our site is godsatlas.com. Numbers it quotes may be from our page via a cached crawl: UNKNOWN, NOT MATERIAL to the structure.
- "World Monitor documents 62 layers, 171 panels, 108 MCP tools": UNKNOWN (not checked); NOT MATERIAL (we do not compete on count).
- Its pushback on "Beats Argos by" for every block: NOT ADOPTED; CLAUDE.md rule stays (owner rule); use "incremental value + evidence" wording where a layer only complements.
- Recording rights: VALID concern; recorded loops use only layers whose source-permissions row allows display, base map tiles checked before recording.
- MISSING it named: runtime check of all 92 library entries, GSC data (site still noindex, none), 390 px shots, clip sizes. All go into Release 0/3.
