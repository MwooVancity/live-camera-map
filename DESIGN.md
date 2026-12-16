# DESIGN: the master design for every God's Atlas page

One source of truth for how every page looks and works (owner 12-16: "I need a master prompt design for literally every page"). Every page change follows this file; a design change edits this file first. Rules: SPEC S5, S8, S41, S42. v2 12-16 = ChatGPT rewrite + fresh-attacker debate, converged: docs/chatgpt-prompts/2026-12-16-site-design-hater.md.

## 0. Stop the loop (read first)
LOOK LIKE THE ENGINE (owner 12-16, site-wide): "anything that doesn't look like the engine is most likely wrong."
- Tokens: copy, never invent. Colours, fonts, radii, glass come from gev/src/ui/styles/foundation.css + panel-surfaces.css (bg #0a0a0f, accent #00d4ff, text #e8eaed, JetBrains Mono labels, Inter body, 16 px glass panels). Our only allowed changes: bigger text, 4.5:1 contrast, 44 px targets (terminal.css header). Guard: site/tests/engine-tokens.test.mjs.
- Parts: a page part copies the nearest engine part (panel, chip, entity card, status badge, tab bar). No engine match = wrong until a fresh critic, shown engine screenshots beside ours (phone + desktop), passes it.
- Features: engine first (embed, share links, gev:view) before our own code (CLAUDE.md rule 1).
- An AI design review (ChatGPT, critic) that picks colours or parts not in the engine is overruled by this section.
The site was redesigned ~7 times in ~10 days, each round adding sections. This design is FROZEN for first release. A change needs a documented defect, evidence, or an owner request, and edits this file first. One build, not three prototypes (no visitors yet, so a "task test" is only another opinion). Spare height stays unused.

## 1. The idea
A visitor arrives with one job ("earthquake map", "wildfire near me", "cameras on I-5"). Each page does that job in the first screen, then offers one next step. Show what people can DO, not our inventory (layer and camera counts are supporting facts, never headlines).

## 2. Look (tokens)
- Colours: page #0a0a0f, card var(--glass), raised #171D25, text #e8eaed, text-2 rgba(232, 234, 237, 0.7), muted rgba(232, 234, 237, 0.5), border var(--glass-line), action cyan #00d4ff (hover #00d4ff), ok #45C58A, warn #F2B84B, error #F07171. Cyan only for actions, links, focus, live dots.
- Type: system sans; mono only for numbers, times, coordinates. Hero H1 36/40 700, page H1 30/36, H2 23/29, card title 17/23, body 16/24, small 14/20, timestamp 12/16 (timestamps only). No other text under 14 px.
- Spacing 4 px scale (4 8 12 16 24 32 40 48 64); phone side padding 20; section gap 40; card padding 16, gap 12; radius 8 input, 10 button, 12 card; inputs and buttons 48 tall; tap targets 44.
- Banned: gradients, glows, glass, neon text, decorative cyan, shadows on cards, stock photos, random camera pictures, empty image boxes, fake live dots.
- Our logo only; never the words "God's Eye" (CLAUDE.md rule 9).

## 3. Shared components (each with its states)
Header 56: logo left; search + menu right (menu: Globe, Cameras, Layers, Sources). Search 52: empty, typing, results, no results, unavailable. Primary button: cyan, dark text, one per section; default, focus, pressed, loading, disabled. Card: one style site-wide; default, focus, unavailable. Live label: LIVE / UPDATED hh:mm / STALE / UNAVAILABLE / UNKNOWN; missing data never shows as zero. Media: fixed aspect ratio; when no licensed picture exists the card has NO picture (never a grey box).

## 4. Home (final, 5 blocks, max 3,376 px at 390 wide; plan 2,920)
1. Hero, 620 incl. header: H1 "Explore the live world." One line: "See what's happening across Earth and find places, roads and events on one interactive globe." Search (places, roads, events, layers). Button "Open the 3D globe". A real still captured from our globe (not an iframe, no engine on home).
2. Happening now, 900: 4 cards: Earthquakes, Wildfires, Weather alerts, Flights (not Ships: ship coverage is 14 boxes until the Open Waters key). Each: its own real picture, one fact from the feed, source time, "Open map". Feed down = card stays, shows the last good value with its age ("LAST GOOD · 9 h ago"); UNAVAILABLE only if never had a value (12-16).
3. Pick a topic, 760: 6 cards: Earth & hazards, Weather, Transport, Space, Water, Infrastructure. Each: name, one line of what's inside, link to the hub. Road cameras are block 4, not a card.
4. Road cameras, 420: "Find cameras along your route." Search road or city; "Cameras near me" (asks location only on tap); links: by country, by road.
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
Empty or broken image box; image unrelated to its heading; home over 3,376 px at 390; text under 14 px (timestamps 12); invented status, time or count; fake progress; dead link, search or button; sideways scroll at 390; any extra promo or inventory section; globe engine loaded on home; info only on hover; camera picture without permission. Then phone 390 + desktop 1536 screenshots of the real build, read by Claude; a fresh critic that must open every image and click every link (looks alone never pass); owner approves.

## 9. Order
1 home (one build). 2 globe loading screen. 3 earthquake layer page. 4 hazards hub. 5 Vancouver city page. 6 layer recordings. 7 roll out per template.

## 10. Open owner choices
Look default = these tokens (plain high-contrast dark) until the owner picks otherwise. New logo: being designed (plan.md).
