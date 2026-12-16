# DESIGN: the master design for every God's Atlas page

One source of truth for how every page looks and works (owner 12-16: "I need a master prompt design for literally every page"). Every page change follows this file; a design change edits this file first. Rules: SPEC S5, S8, S41, S42. History: docs/chatgpt-prompts/2026-12-06-home-silo-structure-answer.md, 2026-12-07-clean-design.md, 2026-12-16-site-design-hater.md.

## 1. The idea
A visitor arrives from Google with one job ("earthquake map", "wildfire near me", "cameras on I-5"). Each page does that job in the first screen, then offers one next step. Show what people can DO, not our inventory (95 layers and 29,301 cameras are supporting facts, never headlines).

## 2. Look (every page)
- Dark background, high contrast: near-white text on near-black; cyan only for actions and live accents.
- Sans-serif for headings and text; monospace only for numbers, times, coordinates.
- Few boxes: no glowing borders on text panels; one card style site-wide.
- Our logo only; never the words "God's Eye" (CLAUDE.md rule 9).
- Phone first: 390 px, 16 px body text, 44 px tap targets, no sideways scroll.

## 3. Every page has the same skeleton
1. Header: logo, Search, Globe, Layers, Cameras (5 items max).
2. First screen: H1 that matches the search, a one-sentence answer, the key live number with its data time, ONE main button (usually "Open on the globe").
3. A picture of the real data for THIS subject (never an unrelated camera, never an empty box).
4. Highlights (3-5 items), then the full list collapsed or searchable.
5. Next steps: 3 related pages.
6. Source, licence, limits, data time: short here, full detail on /sources/.

## 4. Page templates
- Home: hero (one line, search, Open the globe, real globe picture) -> 6 interest cards (Earth & hazards, Weather, Transport, Space, Road cameras, Infrastructure)
  -> What's happening now (4-5 live highlights with time and an "unavailable" state) -> Find road cameras (search) -> More to explore (6 unusual layers) -> all layers, collapsed -> coverage and trust.
  Never on home: alternating promo sections, random camera pictures, camera walls, long country/road/city lists.
- Topic hub: chooser cards for its layers (name, one line, live number, picture). No data tables.
- Layer page: the skeleton exactly; one layer per page when it has its own search (earthquakes and wildfires separate).
- Camera country/region page: search, map of camera spots, roads and cities as cards, then the list.
- City page: map, search/filter by road, list grouped by road, nearby layers (weather, quakes).
- Road page: cameras in driving order with a strip map, conditions on the road.
- Guides, sources, privacy, status: plain readable text, same header and footer.
- Globe (/map/): loading screen with a stage progress bar (page, engine, globe drawn, layer data) and 2-3 links while waiting. Never a blank screen.

## 5. Pictures and recordings
- Each layer gets one real picture: a still or a 2-4 s silent loop recorded from our own globe showing that layer (poster + WebM, plays only when visible, max 3 at once, reduced motion = still). Only layers whose licence allows display.
- Recorded by a script, looked at by Claude at phone size, passed by a fresh critic before use (CLAUDE.md taste rule). Kept until the layer's look changes.
- Camera pages show an agency picture only where its terms allow; else a link.

## 6. Speed
Useful content under 1.5 s on mid-range 4G; the globe shows progress at once; pages under 200 KB before pictures; pictures lazy-loaded.

## 7. How a design is accepted
Phone (390) and desktop (1536) screenshots of the real built page, read by Claude, then a fresh critic told "brutal visitor: would you stay?" must PASS (SPEC S41, S42). One template at a time: build it on one page, pass, then roll it out to every page of that type.

## 8. Order of work
1 home: three prototypes (atlas-first, search-first, live-events-first), owner picks. 2 layer template on the earthquake page. 3 topic hub on hazards. 4 city page on Vancouver. 5 globe loading screen. 6 layer recordings. 7 roll out each template.

## 9. Open owner choices
- Look: engine-style dark HUD (owner 12-14) or plain high-contrast dark (owner 12-07). Default until answered: plain high-contrast dark with cyan accents.
- New logo: being designed (plan.md).
