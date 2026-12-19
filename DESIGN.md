# DESIGN: the master design for every God's Atlas page

One source of truth for how every page looks and works (owner 12-16: "I need a master prompt design for literally every page"). Every page change follows this file; a design change edits this file first. Rules: SPEC S5, S8, S41, S42. v3 12-16: every token and part is the engine's, with file:line (gev/src/ui/styles/); v2's invented values (raised #171D25, ok #45C58A, warn #F2B84B, error #F07171, system sans, 8/12 radii, 48/52 heights, "glass banned") removed.

## 0. Engine first (read first)
Owner 12-16, site-wide: "anything that doesn't look like the engine is most likely wrong." and "Only if we can do better, but that is literally a worst case scenario."
- Tokens: copy section 2, never invent. A value not in section 2 is wrong unless it is in the Deviations table (section 2b) with a measured reason. Guard: site/tests/engine-tokens.test.mjs.
- Parts: every page part is the nearest engine part (section 3). No engine part fits = deviation: needs measured proof (contrast, size, task time, error rate) recorded in 2b, not an opinion.
- Features (12-17 root cause: "like the engine" was applied to looks only; embed mode sat unused for weeks): before building or reviewing ANY page part, find the engine feature in this table or in the engine's own docs (gev/README.md, gev/SECURITY.md, gev/.env.example, gev/src) and cite file:line. Not in the table = check the engine first, then add a row. Ours only when the row says why, with proof.

| Engine feature (file) | Our use | Ours kept, why (proof) |
|---|---|---|
| Embed mode ?embed=1 (gev/src/app/embed.js, gev/SECURITY.md:140) | /map/, layer hubs, camera pages (tap to load, LayerGlobe) | - |
| Share hash view #v=2 (gev/src/view) | every globe link (map-params.mjs) | - |
| gev:view message (gev/src/app/embed.js:6,37) | not used | view set once before load; site search opens our pages (wf_1300c5fa-74f) |
| Layers and Data Library (ga-* entries) | our data as engine entries (ops/deploy/engine-entries.json) | - |
| Camera layer CCTV_SOURCES_FILE (gev/server/providers/cctv/catalog.js loadSourcesFromFile, per ga-cameras.mjs:2) | our cameras on the engine layer (ga-cameras.mjs) | own importers: road, district, names the engine lacks (plan.md CAMERAS 12-17) |
| Next pass tool (workflows/coreWorkflows.js:255) | not used | menu tool, no link-in; IssPass gives the answer on the page |
| Place search (gev/src/search) | inside the globe | site search finds our pages, the engine does not (wf_1300c5fa-74f) |
| Pinned tab (ui/stores/pinned.js) | inside the globe | /saved/ keeps roads and page saves (wf_1300c5fa-74f) |
| Loading screen (index.html:45) | hidden by embed mode | our loading bar on /map/ (owner asked) |
| Perimeters layer (gev/src/app/layers/perimeters.js) | globe on hazards pages | WildfireList: per-place text answer |
| Trusted proxy GEV_TRUSTED_PROXY_IPS (changelog.d/1013) | set in ops/deploy/docker-compose.yml | - |
| External media consent configureExternalMedia (changelog.d/2148) | not used | host-app API, not reachable through ?embed=1; check before ads/consent work |
| Keep work across visits tools.keep (changelog.d/2428) | not used | host-app API; Core stores nothing itself; /saved/ is ours (wf_1300c5fa-74f) |
| Card/area sections addContextCardSection, areaPageSection (changelog.d/2346, 2344) | not used | host-app API; our pages link out instead |
| Atlas markers layerPresentation, News hostFarView (changelog.d/2237, 2406, 2438) | not used | host-app options; listed in ops/engine-needs.md |
| Data age instead of STALE (changelog.d/2408) | inside the globe | our page age text not checked against it (guess: differs) |
| Valhalla routing.endpoint (changelog.d/2399) | engine default (no routing config in our code) | - |
- Reviewers (ChatGPT, critic, Claude) judge whether a page MATCHES the engine and works; they never choose a colour, font, size or part. A review that proposes a non-engine look is overruled unless it brings measured proof.
The site was redesigned ~7 times in ~10 days. This design is FROZEN for first release. A change needs a documented defect, evidence, or an owner request, and edits this file first. One build, not three prototypes. Spare height stays unused.

## 1. The idea
A visitor arrives with one job ("earthquake map", "wildfire near me", "cameras on I-5"). Each page does that job in the first screen, then offers one next step. Show what people can DO, not our inventory (layer and camera counts are supporting facts, never headlines).

## 2. Look (engine tokens; file:line in gev/src/ui/styles/)
ENGINE REFERENCE (owner 12-18): "the engine" = godseyeview.ai (named in the engine README) or the engine run locally in a terminal. Never live.godsatlas.com (our renamed copy). Every critic gets godseyeview.ai or local-engine screenshots beside ours.
- Page bg #0a0a0f (foundation.css:7). Text #e8eaed (:41), text-2 rgba(232,234,237,0.5) (:42), dim rgba(232,234,237,0.3) (:43, never for reading text, see 2b). Accent #00d4ff (:32), accent-dim rgba(0,212,255,0.15) (:36), soft accent text #9defff (:38). Menu surface #12121c (:45).
- Glass (panels, header, search, cards over the globe): bg rgba(14,16,22,0.72) (:13), strong rgba(14,16,22,0.8) (:16), well rgba(255,255,255,0.05)/hover 0.09 (:19-20), border rgba(255,255,255,0.1)/hover 0.18 (:21-22), focus border rgba(170,232,255,0.55) + ring 0 0 0 3px rgba(150,225,255,0.14) (:24-25), divider 0.08 (:26), blur 22px saturate(1.6) (:27-28), elevation inset 0 1px 0 rgba(255,255,255,0.12) + 0 10px 30px rgba(0,0,0,0.42), 0 1px 3px rgba(0,0,0,0.3) (:29-31). Focus outline 2px solid text colour, offset 2px (:105-106).
- Status (entity-card.css view-context dots): ok/live #4be3a0 (:1156), loading #36dcff (:1161), attention/stale #ffb547 (:1171), unavailable #ff5c6c (:1181). Status text: error #ff9b8e (panel-surfaces.css:40, status.css:223), warn/last-known #ffd488 (status.css:230, last-known :254). Accent only for actions, links, focus, loading.
- Type: Inter body (foundation.css:47), JetBrains Mono for labels, buttons, badges, numbers, times, coordinates (:46); labels uppercase, letter-spaced (controls.css:10-13 panel-title; status-badge.css:17-19). Engine sizes are 8-10 px; ours are bigger (2b).
- Radii: panel 16 (foundation.css:48), button/field 10 (:49), card 10 (entity-card.css:10), omnibar/search 18 (omnibar-dock.css:59), box badge 8 (status-badge.css:25), pill 999 (status-badge.css:14, chip.css:8). Motion 150/300 ms cubic-bezier(0.4,0,0.2,1) (foundation.css:50,56).
- Heights: header/search 56 (omnibar-dock.css:43), phone tab bar 58 (mobile-shell.css:6), tab bar bg rgba(8,14,22,0.94) + blur 18 (mobile-shell.css:40-42).
- Banned (not in engine): gradients on page backgrounds, neon text, invented colours, stock photos, random camera pictures, empty image boxes, fake live dots.
- Our logo only; never the words "God's Eye" (CLAUDE.md rule 9).

## 2b. Deviations (the only allowed ones; each needs a measured reason)
| What | Engine | Ours | Measured reason |
|---|---|---|---|
| Text size | 8-10 px (status-badge.css:18, controls.css:11, mobile-shell.css:57) | body 16, min 14, timestamps 12; headings H1 30-36, H2 23, card title 17 | WCAG/readability on phone pages; engine has no page headings (it is an app, not pages) |
| Reading-text colour | text-dim 0.3 on #0a0a0f = 2.3:1 | text-2 (0.5 = 4.5:1 on #0a0a0f) or text; dim only for decoration | WCAG 4.5:1 |
| Input border | field rgba(255,255,255,0.14) (action-button.css:11) = 1.42:1 on #0a0a0f | #536875 = 3.39:1 on bg, 3.31:1 on glass, inputs and selects only; buttons keep 0.14 | WCAG 1.4.11 (3:1 for an input's boundary); measured 12-18 |
| Tap targets | buttons ~1.9rem (action-button.css:115), padding 6px 9px (:17) | min 44x44 | WCAG 2.5.5 / phone thumbs |
| Phone tab bar items | 3 tabs that open panel sheets over the globe, labels 500 10px/1.2 (mobile-shell.css:28-58; mobileShell.js) | same bar (58 px, rgba(8,14,22,0.94), blur 18, text-2 labels, accent current) but 4 links to site sections (Globe, Cameras, Layers, Sources: the section 3 menu names, same as the desktop header; roads live under Cameras, r5 12-17), labels 14 px (r3 12-17 decision) | a page site has no sheets to open; header links are hidden at <=720 px, so without the 4 links phone visitors cannot reach the sections (critic 12-16 #3). 14 px: section 8 hard-fails text under 14; at 390 wide each of 4 columns is 97 px and the longest label fits on one line |
| Breadcrumb | none (one-screen app) | text-2 line above H1, 14 px | engine has no page depth; Google shows it in results (BreadcrumbList) and it is the only way up from a layer page on a phone (critic 12-16 #14) |
| Globe loading stage text | loading status pill (status.css:155-185 #global-loading-status) inside the engine frame | the same pill on our page, showing the current real stage (page, engine, globe drawn, layer data), 14 px | the engine's own pill runs inside the frame and the page cannot see it; 14 px per the text-size row (r3 12-17: segmented bar removed, it was ours) |
| List search box (layer pages) | omnibar search is the only field | field under the list heading, filters the rows | a 41-row or 3,000-row list must be reachable on a phone without scrolling a box (critic 12-16 #11) |
Anything else differing from section 2 is a bug: fix the site, or add a row here with the measurement.

## 3. Shared components (engine part each copies; each with its states)
- Header 56 = omnibar dock (omnibar-dock.css:43-59: glass, 18 radius, glass border): logo left; search + menu right (menu: Globe, Cameras, Layers, Sources). Phone nav = mobile tab bar (mobile-shell.css:28-57).
- Search 56 = omnibar field (glass well, focus border + ring): empty, typing, results (glass-bg-strong list), no results, unavailable.
- Button = action button (action-button.css:10-17: well bg, 0.14 border, radius 7-10, mono label; hover/pressed accent text + accent border + rgba(0,212,255,0.14) bg, :35-37); focus, loading, disabled. One main action per section.
- Panel/section = panel surface (foundation.css glass + 16 radius; panel title = controls.css panel-title).
- Card = entity card (entity-card.css:4-11: rgba(40,44,52,0.55), border 0.09, radius 10); default, focus, unavailable.
- Chip (read-only label) = chip.css:4-22; selected = accent-dim variant. Something pressable is a button, never a chip.
- Live label = status badge (status-badge.css:4-29) + view-context dot colour: LIVE (ok) / UPDATED hh:mm / LAST GOOD · age (attention) / UNAVAILABLE (unavailable) / UNKNOWN (text-2); missing data never shows as zero.
- Media: fixed aspect ratio; no licensed picture = the card has NO picture (never a grey box).
## 4. Home (final, 5 blocks, max 3,376 px at 390 wide; plan 2,920)
1. Hero, 620 incl. header: H1 "Explore the live world." One line: "See what's happening across Earth and find places, roads and events on one interactive globe." No search box here: the header search is the one search on home (12-17). Button "Open the 3D globe". A real still captured from our globe (not an iframe, no engine on home).
2. Happening now, 900: 4 cards: Earthquakes, Wildfires, Weather alerts, Flights (not Ships: ship coverage is 14 boxes until the Open Waters key). Each: its own real picture, one fact from the feed, source time, "Open map". Feed down = card stays, shows the last good value with its age ("LAST GOOD · 9 h ago"); UNAVAILABLE only if never had a value (12-16).
3. Pick a topic, 760: 6 cards: Earth & hazards, Weather, Transport, Space, Water, Infrastructure. Each: name, one line of what's inside, link to the hub. Road cameras are block 4, not a card.
4. Road cameras, 420: "Find cameras along your route." Points to the header search (no second box, 12-17); "Cameras near me" (asks location only on tap); links: by country, by road.
5. Footer, 220: Sources & licences, About, Privacy, Status; "Free. No account."
Deleted from home: inventory hero, 8 promo sections, camera wall, all-layers list, country/road/city lists, featured discoveries, use cases. Those pages stay; only the home links change.

## 5. Other templates (build after home, one at a time)
- Layer page (first: earthquakes): H1 matching the search, one-sentence answer, key number with source time, real picture of THIS layer, "Open on the globe", highlights 3-5, full list searchable, limits and source, 3 related.
- Topic hub: chooser cards (name, what it shows, coverage, freshness), rest as a searchable list. No tables.
- Camera country/region: search, map of camera spots, cities and roads as cards, list. City: map, filter by road, list grouped by road. Road: cameras in driving order, strip map.
- Guides, sources, privacy, status: plain text, same header and footer.
- Globe (/map/): never a blank screen. Loading screen at once with a stage bar driven by real events (page, engine, globe drawn, layer data), 2-3 links while waiting, retry on real failure. Never a fake percentage.

## 6. Pictures
Real stills or 2-4 s silent loops recorded from our own globe for that layer (poster + WebM, plays when visible, max 3, reduced motion = still), only where the licence allows. Agency camera pictures only where terms allow. Script records, Claude looks at phone size, fresh critic passes.

## 7. Speed
Useful content under 1.5 s on mid-range 4G; pages under 200 KB before pictures; pictures lazy with fixed size; home never loads the globe engine.

## 8. Acceptance: hard fails (any one = REJECT, machine-checked where possible)
Empty or broken image box; image unrelated to its heading; home over 3,376 px at 390; text under 14 px (timestamps 12); invented status, time or count; fake progress; dead link, search or button; sideways scroll at 390; any extra promo or inventory section; globe engine loaded on home; info only on hover; camera picture without permission; a colour, font, radius or part not in section 2/3 and not in 2b. Then phone 390 + desktop 1536 screenshots of the real build beside engine screenshots, read by Claude; a fresh critic (judges match to engine + function, never picks a look) that must open every image and click every link (looks alone never pass); owner approves.

## 9. Order
1 home (one build). 2 globe loading screen. 3 earthquake layer page. 4 hazards hub. 5 Vancouver city page. 6 layer recordings. 7 roll out per template.

## 10. Open owner choices
Look = engine tokens (section 2), not an owner pick. New logo: being designed (plan.md).
