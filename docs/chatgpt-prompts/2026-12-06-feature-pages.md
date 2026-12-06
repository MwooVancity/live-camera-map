# ChatGPT packet: feature landing pages (godseyeview.space pattern)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "I want less pages but the same traffic."
> "It's 100k visits" (owner's Ahrefs estimate for godseyeview.space)
> "Why no flight, satellite, or radio? Are they all open sky?"

## 2. GOAL AND WHO IT SERVES
godseyeview.ca: free world traffic-camera directory plus a 3D live map (open-source God's Eye View engine, MIT code). Goal: Google traffic, then display ads, no penalty. Not launched (noindex until owner says "go live").

## 3. SITUATION (facts, each with its source)
- We now index ~102 pages: 15 metro cities, 18 roads, 42 regions, 5 countries, 6 passes/corridors, 2 layer pages (weather, hazards), ~14 core. Source: commit 7b1a34d, site/src/lib/pages.mjs.
- godseyeview.space: 13 sitemap URLs (our crawl 2026-12-06): home, 7 feature landing pages of 515-763 words (live flight tracker 3D globe, satellite tracker, live earthquake map 3D, wildfire map, military aircraft tracker, live public camera map, world radio map), 4 guides of 1,171-1,507 words, guides index. Traffic: ~100,000 visits/month (owner's Ahrefs, 2026-12-06; one estimate, UNVERIFIED elsewhere).
- Third-party estimate: "gods eye view" ~165,370 searches/month (cited by ChatGPT 2026-12-06, UNVERIFIED). Name is a trademark of Metaversity LLC; owner keeps our name, renames on complaint.
- Data we may use, from our licence register data/source-permissions.json: flights adsb.lol (ODbL 1.0); satellites CelesTrak (US-government origin, citation requested) and UCS Satellite Database (free unrestricted use); radio Radio Browser (PDDL 1.0, station stream terms apply); earthquakes USGS; wildfires NIFC WFIGS; weather layers already shipped.
- Off: OpenSky (non-commercial only). adsbdb route data may not be copied without permission, so no flight-route lines.
- Our edge over that site: 24,570 official traffic cameras in 45 regions with health checks every 3 h, so each event can list nearest cameras with distance and direction.

## 4. CONSTRAINTS (verbatim)
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review. Fail one = do not build, or delete. Nothing for a count or ranking trick (no padding, no forced internal links)."
- "Copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand."
- "Datasets, rules, prices and any figure on a page come from a downloaded or searched primary source with evidence, never from memory."

## 5. WHAT I ALREADY DID
- Cut indexable pages 154 to ~102 after ChatGPT (118) and Gemini Deep Research (104) found no evidence that thousands of town pages drive rival traffic.
- I first wrongly said flights/satellites/radio were blocked by OpenSky; only OpenSky is.

## 6. EXACT EVIDENCE
```
opensky-network      licence: Non-commercial research/education   commercialStatus: restricted
adsb-lol             licence: ODbL 1.0                            commercialStatus: allowed_per_doc
celestrak            US-government-origin data, citation requested commercialStatus: allowed_per_owner
ucs-satellite-db     Free, unrestricted use                       commercialStatus: allowed_per_owner
radio-browser        PDDL 1.0; broadcaster stream terms apply     commercialStatus: allowed_per_owner
```

## 7. MY QUESTION
Should we add feature landing pages like godseyeview.space, and which? Options:
A) none; keep the camera directory only.
B) 4 pages where we beat the ranking page: live earthquake map, wildfire map, flight tracker, satellite tracker; each with live data, plain how-to, sources, and nearest official cameras to each event.
C) B plus radio map and 1-2 guides (how to use, layers explained).
My recommendation: B, then C only if B pages get impressions in Search Console within 8 weeks. For each page: target queries, what currently ranks, what ours must contain to beat it, and the risk (brand, licence, thin content, ads policy).

## 8. WHAT I WANT BACK
Table: page | target queries | volume + source or "could not verify" | current top result | what beats it | risk | build yes/no. Then verdict A/B/C in one line, then 5 plain lines for a non-coder.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
