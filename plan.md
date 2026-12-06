# Plan: God's Eye View (godseyeview.ca)

Goal: beat godsviewai.com, argosatlas.com, godseyeview.space. Older text: docs/archive/plan-2026-12-05-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
0. WAITING 2026-12-06 next deploy: re-measure deploy time after the reuse-health change (target <25 min).
1. WAITING 2026-12-06 go-live path: deploy, crawl live pages, fresh ChatGPT GO, Mike "go live", Search Console sitemap.
2. WAITING 2026-12-06 deploy re-measure (new workflow files blocked while slow). Reboot test passed 12-06 (all healthy in <1 min). Prod build dropped: OOMs on 2 GB, dev server fits (~740 MB free). Next (packet server-uses.md): health check + feeds into own workflows; AIS terms for a ship relay (OWNER: may the map server run read-only adapters?), else drop ships after 12-31.
2b. OWNER 12-06 optional: Ahrefs keyword volumes per city to swap the 15. Shipped 7b1a34d (INDEXED_CITIES in pages.mjs).
2e. OWNER 2026-12-06: place search + military bases need an Overpass server (GEV: "only instances you run or pay for"; public = ~10k req/day). Buy/run one, or leave off. Bikeshare needs a fixed feed list (open-proxy risk).
2d. WAITING 2026-12-06 (2c + deploy first): fresh session gap audit (owner 12-06): every GEV layer, godsviewai.com and godseyeview.space feature vs ours, live site crawled; output missing pages/features with source+licence+info gain; none left = ChatGPT GO, then owner "go live".
2c. WAITING 2026-12-06 (server deploy for flights) ChatGPT feature list (packet feature-pages.md, decision at end): cyclones + radio shipped. NEXT: flights/ships/satellite imagery need a server or key (globe showed no planes); air quality, transport, street level conditional.
3. WAITING 2026-12-05 go-live first. Rival gaps (12-01 packets): brand pages (alternative, how-to, compare; guide-gate needs 3 reviews), planes/ships/radar (server), pictures (owner 12-05: show them, browser loads from agency). Launch all 154 gated pages at once (owner 12-05).
4. WAITING 2026-12-05 agents running: BUILDING (agents): camera pictures, Singapore+NZ cameras, search/link-click analytics. NEXT: road coverage score, I-95/I-90/I-10/401 pages, per-camera pages with uptime, search/near-me without JS. KEYS (Mike signs up): Ohio OHGO, 511NY, DriveNC, Ontario, Alberta. Packet: 2026-12-05-rival-gap-crawl.md.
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
