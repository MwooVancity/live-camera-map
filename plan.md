# Plan: God's Eye View (godseyeview.ca)

Goal: beat godsviewai.com, argosatlas.com, godseyeview.space. Older text: docs/archive/plan-2026-12-05-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
0. WAITING 2026-12-06 next deploy: re-measure deploy time after the reuse-health change (target <25 min).
1. WAITING 2026-12-06 go-live path: deploy, crawl live pages, fresh ChatGPT GO, Mike "go live", Search Console sitemap.
2. OWNER 2026-12-06 (DNS first) MOVE: whole site to godsatlas.com, no redirects; godseyeview.ca and worldtrafficcameras go away AFTER the new domain works. OWNER: add godsatlas.com to Cloudflare + nameservers at registrar. Code swapped (not pushed until DNS works).
2b. OWNER 12-06 optional: Ahrefs keyword volumes per city to swap the 15. Shipped 7b1a34d (INDEXED_CITIES in pages.mjs).
2c. WAITING 2026-12-06 (website deploy 47679221299 running): seen live: flights, fires, cyclones, radio. Keyed routes (Mapillary, OpenAQ) refuse proxied requests by GEV design (localRequestGate: protects keys); never strip headers, so use our own pages instead (OpenAQ page like ships). NEXT: OpenAQ air quality page; satellite imagery debug; flight tracker page.
2d. WAITING 2026-12-06 (same deploy): fresh-session gap audit (GEV layers, godsviewai.com, godseyeview.space vs live site); none left = ChatGPT GO, then owner "go live".
2f. WAITING 2026-12-06 (flights commit in tests; trains/Canada commit next) gap audit: built Canada alerts (weather page), trains page, imagery help line. LEFT: live planes panel on the 15 city pages; whales skipped (map crashes on its share link); skip news pages, Smithsonian volcanoes (check USGS). Imagery: help line "zoom in, USE VIEW".
2g. WAITING 2026-12-06 (ChatGPT answer, packet argos-alternative.md) owner 12-06: "Argos Atlas alternative" page, indexed. Facts via ChatGPT packet (Claude cannot open argosatlas.com); nominative use only, no logo; guide-gate 3 reviews.
2e. OWNER later: "every X in an area" search + military bases need a paid Overpass server; leave off until revenue. "Go to a place" search works (Photon). Bikeshare: fixed feed list first (open-proxy risk).
3. WAITING go-live: brand pages (guide-gate), camera pictures, Singapore+NZ cameras, per-camera uptime pages; keys (Mike): Ohio, 511NY, DriveNC, Ontario, Alberta.
5. WAITING go-live. Then (ChatGPT 12-05): improve road and corridor pages, then city pages, honest status labels, mobile finding, coverage page.
6. WAITING: Estonia feed times out (cached page); iPhone map test; licence expiry 2027-05-21.

## 1. OWNER ONLY
- Say "go live" after ChatGPT GO. Buy server; Hetzner console: add SSH key, send IP.
- iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- About page: name the operator? Brand: keep name, rename on complaint (owner 11-29).

## 2. PARKED (not now)
- Guides (0 of 5 pass), uses film (rights open), Spanish, border/ferry/hazard pages, sign-up keys (Ontario, WSDOT, Georgia...), ads.

## 9. DEBATE LOG (older rows: archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-12-06 | Fewest pages, no traffic lost? ~110 pages (ChatGPT 118, Gemini 104) | PROMPT: docs/chatgpt-prompts/2026-12-06-no-traffic-lost.md (decision at end). MISSING: keyword demand per city/road UNKNOWN, URL-level rival traffic UNKNOWN. |
| 2026-12-06 | Parity with 37,761 pages? Yes by source cohorts; towns all kept | PROMPT: docs/chatgpt-prompts/2026-12-06-full-parity.md (decision at end). MISSING: gazetteer join, licence register, event thresholds. |
| 2026-12-06 | Do skipped duplicates lose traffic? D: town pages via gazetteer, gated | PROMPT: docs/chatgpt-prompts/2026-12-06-traffic-coverage.md (decision at end). MISSING: gazetteer join, coord accuracy, demand per type. |
| 2026-12-06 | Scale to 1,200 pages vs rival 13,000? C: 154, then 25, then ~415 | PROMPT: docs/chatgpt-prompts/2026-12-06-scale-pages.md (decision at end). MISSING: rival traffic, backlinks, demand per page. |
