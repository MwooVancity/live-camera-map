# Plan: God's Eye View (godsatlas.com)

Goal: beat godsviewai.com, argosatlas.com, godseyeview.space. Older text: docs/archive/plan-2026-12-05-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
A. NOW design (Gemini + fresh Claude, packet three-site-review.md): (1) pictures + search above the fold, caveats below; (2) slim phone header; (3) "free, no account, no view limit" under H1; (4) tiles: day/night, agency, fallback; (5) count in H1 + stat pills.
B. NOW coverage (Argos 222k/81 vs our 24.6k/16): Spain DGT 1,982 cams CC BY (pictures off until terms); Sweden Trafikverket CC0 (key); Taiwan TDX (key, owner); 511 family NY/WI/AZ/UT/ID/AK (read agreements); New Taipei 451, Taichung 315.
0. WAITING 2026-12-06 next deploy: re-measure deploy time after the reuse-health change (target <25 min).
1. WAITING 2026-12-06 go-live path: deploy, crawl live pages, fresh ChatGPT GO, Mike "go live", Search Console sitemap.
2. WAITING go-live: domain moved 2026-12-06 (134 pages identical, all Cloudflare settings copied, contact@ + analytics). At go-live: OWNER adds godsatlas.com to Search Console + Bing; Claude adds 301 godseyeview.ca -> godsatlas.com (Change of Address needs it). Retire old names after 7 green days (OLD_MAP_HOST='').
2b. OWNER 12-06 optional: Ahrefs keyword volumes per city to swap the 15. Shipped 7b1a34d (INDEXED_CITIES in pages.mjs).
2c. WAITING (live site) satellite imagery debug.
2d. WAITING 2026-12-06 (same deploy): fresh-session gap audit (GEV layers, godsviewai.com, godseyeview.space vs live site); none left = ChatGPT GO, then owner "go live".
2g. WAITING go-live: /argos-atlas-alternative/ built 2026-12-06 (critic PASS round 2). Re-check Argos prices and counts monthly (next 2027-01-06, via ChatGPT packet); demand check in Search Console after go-live.
2e. OWNER later: "every X in an area" search + military bases need a paid Overpass server; leave off until revenue. "Go to a place" search works (Photon). Bikeshare: fixed feed list first (open-proxy risk).
3. WAITING go-live: brand pages (guide-gate), camera pictures, Singapore+NZ cameras, per-camera uptime pages; keys (Mike): Ohio, 511NY, DriveNC, Ontario, Alberta.
5. WAITING go-live. Then (ChatGPT 12-05): improve road and corridor pages, then city pages, honest status labels, mobile finding, coverage page.
6. WAITING: Estonia feed times out (cached page); iPhone map test; licence expiry 2027-05-21.

## 1. OWNER ONLY
- Say "go live" after ChatGPT GO. Buy server; Hetzner console: add SSH key, send IP.
- iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- About page: name the operator? Brand: keep name, rename on complaint (owner 11-29). NEW 12-06: ChatGPT says GEV brand policy bars hosted copies using the name (launch blocker); rename to match godsatlas.com? (packet argos-alternative-seo.md)

## 2. PARKED (not now)
- Guides (0 of 5 pass), uses film (rights open), Spanish, border/ferry/hazard pages, sign-up keys (Ontario, WSDOT, Georgia...), ads.

## 9. DEBATE LOG (older rows: archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-12-06 | Fewest pages, no traffic lost? ~110 pages (ChatGPT 118, Gemini 104) | PROMPT: docs/chatgpt-prompts/2026-12-06-no-traffic-lost.md (decision at end). MISSING: keyword demand per city/road UNKNOWN, URL-level rival traffic UNKNOWN. |
| 2026-12-06 | Parity with 37,761 pages? Yes by source cohorts; towns all kept | PROMPT: docs/chatgpt-prompts/2026-12-06-full-parity.md (decision at end). MISSING: gazetteer join, licence register, event thresholds. |
| 2026-12-06 | Do skipped duplicates lose traffic? D: town pages via gazetteer, gated | PROMPT: docs/chatgpt-prompts/2026-12-06-traffic-coverage.md (decision at end). MISSING: gazetteer join, coord accuracy, demand per type. |
| 2026-12-06 | Scale to 1,200 pages vs rival 13,000? C: 154, then 25, then ~415 | PROMPT: docs/chatgpt-prompts/2026-12-06-scale-pages.md (decision at end). MISSING: rival traffic, backlinks, demand per page. |
