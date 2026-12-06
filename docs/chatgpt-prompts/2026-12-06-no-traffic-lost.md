# Research packet (ChatGPT + Gemini Deep Research): fewest pages that lose no reachable search traffic

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "Debate with ChatGPT so we don't lose any possible traffic. Tell it to scrape our competitors. Ask Gemini Deep Research to do the same with a massive prompt."
> Earlier: "I want less pages but the same traffic. How do we restructure our website, silo structure, open to Google, etc.?" and "Keep it the same" (keep the site name).

## 2. OUR SITE AND GOAL
godseyeview.ca (not launched; noindex until GO). Free world traffic-camera directory, static pages (Astro on Cloudflare Pages) plus a 3D live map built on the open-source God's Eye View engine (MIT code; the name is a trademark of Metaversity LLC; the owner chose to keep our name). Data: 24,570 official camera links from road agencies in 45 regions, 16 countries (US states incl. California, Washington, Oregon, Georgia, Iowa, Texas, Maryland, Delaware, Louisiana; Canadian provinces incl. British Columbia, Quebec regions, Toronto, Calgary; Finland, Norway, Iceland, Estonia, UK/London, Spain/Madrid/Catalonia, Italy A22, Luxembourg, Hong Kong, Taiwan, Japan rivers, Singapore, Australia NSW, Colombia Medellin). Health check every 3 h. Pages show camera names in driving order, per-camera status, official links/credit, nearest cameras with distance and direction, live incidents/alerts where we have feeds. Goal: Google traffic, then ads, no penalty.
Today: 154 indexable pages: home, map, status, sources, data, about, privacy, near-me, 6 map-layer pages, 5 country, 42 region, 61 city, 22 road, 5 corridor, 1 mountain pass.
A previous round proposed ~100 pages: 16 countries, 45 regions with a town table, 10-15 cities, 8-12 roads, 0-3 corridors/passes, 1-4 layer pages, 4 guides, 6 trust pages.

## 3. COMPETITORS (our measurements, 2026-12-06)
- godsviewai.com: 37,972 sitemap URLs in 26 sitemaps, all asking to be indexed (161 random + 1,529 crawled: 3 noindex). Town x topic templates: earthquakes/near/<town> 8,409; live-cameras/<town> 3,869 (cameras within 30 km, nearest camera with bearing, 10/20/30 km counts, video share, operator and road breakdowns, nearby cities); place 5,576; air quality 4,749; space weather 3,006; weather warnings 2,861; aurora 2,085; planes-over 1,803; accidents 1,600 (NTSB); wildfires 1,594; also accounts, paid plan, news, blog. Traffic estimates: owner's Ahrefs ~150,000/month; third parties 138,573 (Similarweb, Sep) to 395,200 (Oct). Mostly brand-like keywords per one third-party source (UNVERIFIED).
- opencam.live: 5,545 URLs (4,376 /cameras/ place pages, 1,068 /traffic-cameras/ road pages, e.g. I-75 "1,397 live cameras across 5 states" with per-state counts, live frames, 9 sources). Owner's Ahrefs ~20,000/month. Claims ~255,000 cameras.
- godseyeview.space: 13 URLs: app home, 7 landing pages of 515-763 words each (live flight tracker 3D globe, satellite tracker, live earthquake map 3D, wildfire map, military aircraft tracker, live public camera map 3,600 cameras, world radio map), 4 guides of 1,171-1,507 words (how to use God's Eye View, 22 layers explained, data sources, vs alternatives). Traffic: UNKNOWN.
- argosatlas.com: country/region/city camera pages (e.g. /en/cameras/canada/alberta/, /en/cameras/canada/calgary-alberta/); claims 22,839 cameras, 80 countries. We (Claude) do not crawl it (robots disallows ClaudeBot); you may if your crawler is allowed.
- Official project: godseyeview.ai (27 URLs).

## 4. CONSTRAINTS (verbatim)
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review. Fail one = do not build, or delete. Nothing for a count or ranking trick (no padding, no forced internal links)."
- "Argos: copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand." (applies to every rival)
- "Datasets, rules, prices and any figure on a page come from a downloaded or searched primary source with evidence, never from memory."

## 5. WHAT I NEED YOU TO DO (research, not opinion)
1. Crawl or open each competitor's sitemap and top pages yourself (obey robots.txt). List every page TYPE (URL pattern), its count, and 3 example URLs per type.
2. For each page type, find evidence of search traffic: which of their URLs rank on Google for which queries (use any public SEO data you can reach: Ahrefs/Semrush/Similarweb free pages, Google results pages you can see, third-party traffic reports). Name the source for every number. Mark UNVERIFIED where it is an estimate.
3. Build the full list of search intents in this niche (traffic cameras, highway cameras, live cams by city/state/country/road/pass/border/bridge/airport, 3D globe, live map, earthquakes/wildfires/flights near X, brand terms), with monthly volume where you can find it (say the source) and which competitor URL ranks for it today.
4. For each intent decide: needs its own page / covered by a broader page (which) / not worth it. The goal: the FEWEST pages that still catch every intent with real volume; one page may catch many queries.
5. Give our final page tree with exact counts, and for each page: target queries, what it must contain to beat the page ranking now, and whether it is indexable.
6. List what we would lose (queries and estimated traffic) under your tree versus building every town page, so the owner sees the trade-off in numbers.

## 6. WHAT I WANT BACK
Tables: (A) competitor page types with counts and examples; (B) intents with volume, source, current ranking URL, our page; (C) our page tree with counts; (D) losses vs all-towns. Then 5 plain lines for a non-coder. Every number with its source or "could not verify".

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (2026-12-06; ChatGPT Think 54k chars and Gemini Deep Research 63k chars, both read in full)
Agree: no evidence town-page volume drives rival traffic; both trees ~104-118 pages; nobody could verify keyword volumes or URL-level traffic. ChatGPT tree 118: core 9, countries 16, regions 45, cities 15 (from 61), roads 22 (keep all), corridors/passes 6 (keep), layer pages 2, guides 3; keep the 46 dropped city pages' code so any can come back. Gemini tree 104: core 8, countries 16, regions 37 (merge regions that equal their country: Singapore, Luxembourg, Iceland, Estonia, London, A22, NSW, Medellin), metro cities 15 (30+ cameras), roads 20 (15+ cameras, cross-border), passes/border hubs 4, guides 4, layer pages 0.
Gemini new evidence (UNVERIFIED by Claude): driver queries (I-75, California, Calgary, near me) were won by official 511/DOT sites and road-structured aggregators (livetrafik.com, milecheckapp.com, wasatchroads.com, calgarypulse.ca), not by the 3D-globe sites; searched from Edmonton. godsviewai.com registered 2026-04-13 (Gridinsoft). Map layers with non-commercial data (OpenSky, TeleGeography, others) must be off before ads (our licence register already keeps OpenSky off and TeleGeography never ships).
Both: biggest gap is keyword demand per city/road (owner's Ahrefs or Google Keyword Planner) to pick the 15 cities; trademark review stays an owner risk (owner 12-06: keep name).
Merged plan: ~110 pages: core 8, countries 16, regions ~40 (no country/region duplicates), cities 15, roads ~20, passes/corridors ~5, layer pages 0-2, guides 3-4. Dropped city pages: noindex and out of the sitemap, code kept.
