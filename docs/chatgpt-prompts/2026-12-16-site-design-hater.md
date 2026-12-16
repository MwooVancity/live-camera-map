# Hater review of the whole God's Atlas site design (12-16)

## Owner's exact words
"Our homepage sucks. We have so many cards showing live traffic, but not much of everything else. We have so many layers and so many things that people can use, but we're just stuck on that. Our entire website, solid structure and homepage and layers, it's just not optimized and helpful to the user." / "all our pages is just data dump of text, where this is just so unorganized. And I click globe ... it doesn't even load in 5 to 10 seconds. Give ChatGPT our entire website UI design and tell it to scrutinize like a hater."

## What the site is
godsatlas.com: free live-world atlas. A real 3D globe (open-source engine, embedded at /map/) with ~95 live layers: earthquakes, wildfires, weather alerts, radar, flights, ships, trains, satellites, launches, air quality, news, infrastructure, plus 29,301 official road-camera links in 16 countries. One static page per layer, topic hubs, camera lists by country/region/city/road. No accounts, no ads (yet). Visitors come from Google searches like "earthquake map", "wildfire map", "road cameras near X", plus map lovers. Owner is a solo non-coder; Claude builds everything. Look: dark HUD, cyan accent, mono labels (to match the engine).

## Attached screenshots (live site, 12-16)
home desktop + phone (full page; desktop 7,112 px tall, phone 10,880 px), /layers/ phone (13,929 px), /layers/hazards/ desktop, earthquake layer page desktop, the globe on phone. Globe became usable in ~2.5 s on a fast desktop connection; owner reports 5-10 s on his device (not measured).

## Facts I see
- Home: hero + 9 alternating sections (earthquakes, weather, flights, ships, trains, news, data centers, shipwrecks), each paired with a random live road-camera thumbnail (several black/empty), then a 6-camera wall, 4 stat tiles, 95 layer cards in 5 groups, "What else you can do" 8 tiles, cameras by country list, roads, cities.
- Layer pages and lists are long text and tables.

## Question
Scrutinize like a hater who would leave in 5 seconds. Then design it properly:
1. What is wrong, worst first (home, hub, layer page, city page, globe entry), with the screenshot evidence.
2. Your homepage design: section by section, top to bottom, what each shows and why, for phone first. What to delete.
3. A template for a layer page and a topic hub that is not a data dump.
4. How to make the globe feel fast (first paint, what to show while it loads).
5. What 3 changes give the biggest win first.

## Answer format
Numbered lists, concrete (sizes, counts, copy examples). No generic advice.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## ChatGPT answer 12-16 (temporary chat, read to the end)
Verdict: "the product is ahead of the website"; showing database inventory instead of visitor jobs. Rebuild home, layer and hub templates; fix globe loading feel.
- Home (phone first): hero (one line, search, one "Open the globe" button, real globe preview) -> 6 interest cards (Earth & hazards, Weather, Transport, Space, Road cameras, Infrastructure) -> "What's happening now" 4-5 live highlights with time + unavailable state -> road-camera search -> "More to explore" (shipwrecks, radio, satellites...) -> full directory collapsed -> coverage + trust. DELETE: 9 alternating sections, random camera thumbnails, 6-camera wall, duplicate directories, long country/road/city lists, long source text.
- Layer page: H1, 1-2 sentences, coverage + freshness above the fold, one globe button, summary numbers, 3-5 featured items, full table below (searchable), source + limits, related layers. Earthquakes and wildfires = separate pages.
- Topic hub = chooser cards, not tables. City page: map, search/filters, roads, then list.
- Typography: sans-serif for text, mono only for data; fewer boxes and glows.
- Globe: instant page shell + static globe preview + "while you wait" links; measure on a cheap Android (cold/warm cache, 4G/3G).
- Process: build 3 competing phone homepage prototypes (atlas-first, search-first, live-events-first), judge at 390 px, then one layer page + one city page as templates; never roll an unapproved design to all pages.
Claims checked by main session:
- WRONG (stale cache): "browser title says God's Eye View" (live 12-16: "... | God's Atlas"); "counts disagree 23,367 vs 29,301" (live home 29,301, US 19,011 consistent); "H1 Find public traffic cameras" (live H1 "Traffic cameras and the live world on one globe.").
- WRONG: "could not see the screenshots" (upload confirmed 6 files; its model did not read them) - critique is from text + its own crawl.
- KNOWN: flights OpenSky non-commercial = owner approval while no ads (data/owner-approvals.json).
- VERIFIED by my screenshots: random/empty camera thumbnails, 9 alternating sections, 7,112 px desktop / 10,880 px phone home.
- UNKNOWN: globe 5-10 s on owner phone (my desktop 2.5 s).
