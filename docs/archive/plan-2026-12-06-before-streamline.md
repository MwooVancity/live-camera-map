# Plan: God's Atlas (godsatlas.com)

Goal: beat godsviewai.com, argosatlas.com, godseyeview.space. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
A. NOW design (packet three-site-review.md): pictures+search above fold; slim phone header; free line under H1; tiles day/night+agency+fallback; count in H1.
B. NOW coverage: queue = data/world-coverage.json. 12-06 keys in GH secrets: IDAHO511 UDOT ALASKA511 OHGO GOLEMIO; pending: MB NB WI AZ 511, NY form, TDX email; Sweden login. Licence 12-06: ID/UT/OHGO no terms (OFF unless owner OKs link-only like Georgia); Alaska needs written permission (OFF); Golemio OK but no cameras.
0. WAITING HOLD DEPLOY: production.yml DISABLED 12-06 (re-enable: gh workflow enable production.yml) until gap hunt v3 merged. Done: Claude p1-6, Gemini v2-NA. Running: ChatGPT v1. Gemini resets 12-06 20:01: run v3 p1-6. Order: Gemini, ChatGPT, fresh Claude.
1. WAITING 2026-12-06 go-live path: deploy, crawl live pages, fresh ChatGPT GO, Mike "go live", Search Console sitemap.
2. WAITING go-live: domain moved 2026-12-06 (134 pages identical, all Cloudflare settings copied, contact@ + analytics). At go-live: OWNER adds godsatlas.com to Search Console + Bing; Claude adds 301 godseyeview.ca -> godsatlas.com (Change of Address needs it). Retire old names after 7 green days (OLD_MAP_HOST='').
2b. OWNER optional: Ahrefs volumes per city to swap the 15 (INDEXED_CITIES).
2d. WAITING gap hunt. THEN follow docs/chatgpt-prompts/2026-12-06-gap-hunt-integration-plan.md steps 1-7: merge to data/gap-candidates.json; GEV-first check (README, DATA_SOURCES, src/layers); licence gate; ChatGPT debate on structure; build in batches of 5; verify all (test + phone/desktop shots + critic PASS); deploy only on owner word.
2h. WAITING gap merge: World Monitor features = debate first (ChatGPT vs Claude, packet world-monitor-features.md: A layers only / B /world-now/ hub + layer pages / C country "now" pages / D clone); build only the decided option, 5 features first, each with "Beats Argos by".
2g. WAITING go-live: /argos-atlas-alternative/ built (details: docs/archive/).
2e. OWNER later: area search, military bases need paid Overpass. Bikeshare: fixed feed list first (open-proxy risk).
3. WAITING go-live: brand pages (guide-gate), camera pictures, Singapore+NZ cameras, per-camera uptime pages.
5. WAITING go-live. Then (ChatGPT 12-05): improve road and corridor pages, then city pages, honest status labels, mobile finding, coverage page.
6. WAITING: Estonia feed times out (cached page); iPhone map test; licence expiry 2027-05-21.

## 1. OWNER ONLY
- Say "go live" after ChatGPT GO.
- iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- About page: name the operator? Brand: keep name, rename on complaint (owner 11-29). NEW 12-06: ChatGPT says GEV brand policy bars hosted copies using the name (launch blocker); rename to match godsatlas.com? (packet argos-alternative-seo.md)

## 2. PARKED (not now)
- Satellite imagery debug (live site); Guides (0 of 5 pass), uses film (rights open), Spanish, border/ferry/hazard pages, sign-up keys (Ontario, WSDOT, Georgia...), ads.

## 9. DEBATE LOG (older rows: archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-12-06 | Parity with 37,761 pages? Yes by source cohorts; towns all kept | PROMPT: docs/chatgpt-prompts/2026-12-06-full-parity.md (decision at end). MISSING: gazetteer join, licence register, event thresholds. |
| 2026-12-06 | Do skipped duplicates lose traffic? D: town pages via gazetteer, gated | PROMPT: docs/chatgpt-prompts/2026-12-06-traffic-coverage.md (decision at end). MISSING: gazetteer join, coord accuracy, demand per type. |
| 2026-12-06 | Skipped duplicates lose traffic? D: town pages via gazetteer, gated | PROMPT: docs/chatgpt-prompts/2026-12-06-traffic-coverage.md. MISSING: coord accuracy, demand. |
| 2026-12-06 | Parity with 37,761 pages? Yes by source cohorts | PROMPT: docs/chatgpt-prompts/2026-12-06-full-parity.md. MISSING: gazetteer join, licence register. |

- Gemini 12-06 (unverified): Argos's 222,324 mixes road cams with tourist/beach/port/ski webcams; US road universe ~46,100. Match Argos on road agencies, beat it on layers. Biggest new road sources: FL511 ~5,000, MN 1,932, Ontario ~1,700, CO 1,145, NE 1,056, FAA WeatherCams 994 sites.