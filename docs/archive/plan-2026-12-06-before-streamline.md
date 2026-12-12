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

--- plan.md before trim 17 ---
# Plan: God's Atlas (godsatlas.com)

Goal: beat argosatlas.com, godsviewai.com, godseyeview.space on user value. Old plans: docs/archive/ (full: plan-2026-12-06-before-streamline.md).

## Next (top to bottom; the Stop hook reads this heading)
Rule (owner 12-06): WAITING only as "WAITING <date> on: <outside who/what>"; waiting on another item = do it now.
0. OWNER HOLD DEPLOY (12-06): production.yml DISABLED (its 3-hourly cron ships main). Re-enable only on owner word: gh workflow enable production.yml.
0b. OWNER say "server deploy": proxy rewrites "God's Eye View" -> God's Atlas on live.godsatlas.com (ops/proxy/nginx.allowlist.conf, committed 12-06, test passes); then screenshot the live map.
1. NOW permission emails (owner 12-06 "email literally everybody"): contacts agent -> data/permission-requests.json; OWNER approves one template; send all from Gmail; log replies in the file; a yes ships only once quoted.
1b. NOW layer history: JSON snapshots, keep 7 days, auto-delete older on every write (CLAUDE.md hard rule 12-06); a test proves deletion; then 1h-7d filter.
1c. NOW nginx -t of the proxy config runs in GitHub tests (no Docker on laptop: 8.6 GB free); read the run result after push.
2. WAITING 2026-12-06 on: ChatGPT structure debate (chatgpt.com/c/6b16052a-8618-83e8-b1db-bc69b4ca0ab3): home every layer card + loop, 6 category hubs, layer pages only with demand, 45 aerial sets -> one page. Then build (item 6). New approved: aurora, DYFI, KartaView+Panoramax. adsb.lol key = OWNER.
4. WAITING 2026-12-07 on: ChatGPT structure answer (chatgpt.com/c/6b16052a-...) to place new layers. World Monitor DECIDED (modified B). Checked 12-06: share links + clustering live in GEV map; ECCC warnings + GDELT licences allow commercial (tracker approved). GEV has no ECCC reader: new layers live outside gev/.
5. WAITING 2026-12-07 on: ChatGPT structure answer: then integration per packet gap-hunt-integration-plan.md (batches of 5 from the tracker; test every approved row is on site; shots + critic PASS).
6. WAITING 2026-12-07 on: ChatGPT structure answer: redesign home + silos + links: EVERY layer a card with a real loop from our globe, by category; Gemini judges shots; critic PASS.
6c. WAITING 2026-12-07 on: ChatGPT structure answer: inputs for 6 (critic 12-06): home phone 1-line copy, cameras under search, one bright action; captions "City, Region" not agency codes; small driving note; nearby link as main button. (Austin 823 cams: page exists, /cameras/united-states/texas/ "City of Austin, Texas".)
7. WAITING 2026-12-06 on: per-file site-test timing run (background job): speed: pre-commit takes 10-20 min; measure the slow steps and cut them (5-step rule).
8. WAITING 2026-12-06 on: Gemini Deep Research reset 20:01 + ChatGPT v1 run: then run v3 parts 1-6 (Gemini, then ChatGPT, then fresh Claude) and add rows.
9. WAITING 2026-12-09 on: agency key emails (MB, NB, WI, AZ 511; NY form; Taiwan TDX). OWNER: Sweden Trafikverket login.
10. OWNER go-live: say deploy; then crawl, ChatGPT GO, "go live", Search Console + Bing, 301 godseyeview.ca, retire old names after 7 green days.
11. WAITING 2026-12-20 on: go-live: page upgrades, brand pages, licensed pictures, Singapore+NZ, uptime pages; Argos re-check 2027-01-06.
12. WAITING 2026-12-13 on: Transpordiamet Tarktee DATEX API (12-06: roadCameraLocations + roadCameraImages time out at 40 s, site home 200; 179 cameras when up). Licence expiry check 2027-05-21.

## Facts to keep
- DO NOT rerun ops/audit/build-inventory.mjs blind: on 12-06 it dropped FIRMS, ECCC, Digitraffic AIS, Esri rows and disabled ski pistes (gev DATA_SOURCES.md changed). Diff by id first. IMF PortWatch OFF 12-06 (needs IMF permission).
- Server (Hetzner) live since 12-06: server-needing layers (ships, AIS key in secrets) are in scope.

## 1. OWNER ONLY
- Say "deploy" and later "go live" (after ChatGPT GO). Sweden Trafikverket login. iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys: gh secret set NAME --repo MwooVancity/live-camera-map.
- About page: name the operator?

## 2. PARKED
- Satellite imagery debug; guides (0 of 5 pass); uses film; Spanish; border/ferry/hazard pages; ads; area search + military bases (paid Overpass); bikeshare fixed feed list (open-proxy risk); Ahrefs city volumes.

## 9. DEBATE LOG (older rows: archive)
(rows: docs/archive/plan-2026-12-06-before-streamline.md)
12-07 archived from plan.md: 1c. OWNER (asked 12-07): Plus trial or paid sign-in to audit GodsView paid tier, or build from the free-tier audit only. Then rebuild drought + felt quakes globe-first per CLAUDE.md "GodsView Plus way" (tables undone 12-07; audit in docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md). Then HPWREN cams. OWNER: UCDP token, Fuel UK dev account. TfL: arrivals only (check). WI/MB/NB keys in secrets.
12-07 archived (owner: delete stupid rules): 1b. WAITING 2026-12-09 on: iNaturalist reply (terms page bot-checked; emailed 12-07). Licence recheck done 12-07: EONET + GVP volcanoes ON, Google News stays OFF (no terms page; headlines are publishers' copyright).
12-07 archived (owner: delete stupid rules): 7. WAITING 2026-12-08 on: next commit window: pre-commit slow = site/tests/health.test.mjs 507 s (4 tests ~90 s each rebuild the site), live 205 s, roads 130 s; share one build across those tests.
12-07 archived 1c (later): Done 12-07: globe + news page (bfc8acd), NASA storm photos (5b43242); white on black chosen for all pages (owner 12-07).
12-07 archived 1c: GEV fully mapped 12-07 (graphify-out/graph.json, 34,794 nodes). Gap list: docs/chatgpt-prompts/2026-12-07-gev-feature-list.md (25 allowed gaps). Build its top 10 globe-first; time cards use GEV feedState words. Then HPWREN. OWNER: GodsView Plus audit?
12-07 archived (owner: delete stupid rules): 8. WAITING 2026-12-06 on: Gemini Deep Research reset 20:01 + ChatGPT v1 run: then run v3 parts 1-6 (Gemini, then ChatGPT, then fresh Claude) and add rows.
12-07 archived (owner: trim, graph list only): Rule (owner 12-06): WAITING only as "WAITING <date> on: <outside who/what>"; waiting on another item = do it now.
12-07 archived (owner: trim, graph list only): 0. OWNER HOLD DEPLOY (12-06): production.yml DISABLED (its 3-hourly cron ships main). Re-enable only on owner word: gh workflow enable production.yml. 12-07: map-freshness red (hurricane data 12 h old) - owner asked to re-enable or keep holding.
12-07 archived (owner: trim, graph list only): 1. WAITING 2026-12-09 on: agency replies (12-07: 6 yes, 4 no, IAEA asked details and was answered; ENTSO-E, GFW, eBird, iNaturalist auto-acks; IODA held by list moderator; CDOT dead address; 4 bounced). 80 sent. OWNER: 18 left that need phone/captcha/public post. 21 no-contact rows (USGS HIVIS not needed): find a contact or keep OFF.
12-07 archived (owner: trim, graph list only): 1a. WAITING 2026-12-08 on: agency replies to 70 emails (check Gmail daily; log each in its row).
12-07 archived (owner: trim, graph list only): 1b. WAITING 2026-12-09 on: iNaturalist reply (terms page bot-checked; emailed 12-07). Licence recheck done 12-07: EONET + GVP volcanoes ON.
12-07 archived (owner: trim, graph list only): 1c. OWNER (asked 12-07): clips from our own glow globe (licence-clean; test clip works) or from the 3D map (Esri imagery in video = licence risk)? Then build: home = Argos-style numbered section per layer with MOVING visuals recorded from our own map + SEO; fresh plan in docs/chatgpt-prompts/2026-12-07-home-motion-seo-answer.md, then build, critic, commit with the staged black/white design.
12-07 archived (owner: trim, graph list only): 1d. OWNER (via 1c clip choice): next gap items become home sections. Whales (Acartia) built 12-07, uncommitted (1c batch). Air quality globe needs OPENAQ_API_KEY locally (only in CI). Rest of docs/chatgpt-prompts/2026-12-07-gev-feature-list.md (graph: graphify-out/graph.json). OWNER: UCDP token, Fuel UK.
12-07 archived (owner: trim, graph list only): 3. OWNER choose (asked 12-07): picture only on cards where one passes, or none. R3 previews: recorder works (~20-26 KB per 3 s). Failed at 300 px: quakes (3 of 71 drawn), wind (hazy), satellites (stars), data centers (sparse); flights + shipwrecks do not load from a deep link. Only radio still PASSES (parked). Then R4 gated layer pages, R5 geo links, R6 QA.
12-07 archived (owner: trim, graph list only): 4. OWNER (item 0 deploy hold): ID/UT/OHGO cameras arrive with the next production run; layer history snapshots go on the live server, not git (git keeps deleted files forever), wired with timelines once deploys resume. World Monitor: modified B.
12-07 archived (owner: trim, graph list only): 9. WAITING 2026-12-09 on: agency key emails (MB, NB, WI, AZ 511; NY form; Taiwan TDX). OWNER: Sweden Trafikverket login.
12-07 archived (owner: trim, graph list only): 10. OWNER go-live: say deploy; then crawl, ChatGPT GO, "go live", Search Console + Bing, 301 godseyeview.ca, retire old names after 7 green days.
12-07 archived (owner: trim, graph list only): 11. WAITING 2026-12-20 on: go-live: page upgrades, brand pages, licensed pictures, Singapore+NZ, uptime pages; Argos re-check 2027-01-06.
12-07 archived (owner: trim, graph list only): 12. WAITING 2026-12-13 on: Tarktee DATEX API (times out 12-06; 179 cams). Licence expiry 2027-05-21.
12-07 archived OWNER ONLY: Say "deploy" and later "go live" (after ChatGPT GO). Sweden Trafikverket login. iPhone map test; 5 people find a named camera in 20 s. Social accounts (post nothing before go-live). About page: name the operator?
12-07 archived PARKED: Satellite imagery debug; guides; film; Spanish; border/ferry/hazard pages; ads; area search + military bases (paid Overpass); bikeshare fixed feed list (open-proxy risk); Ahrefs city volumes. IMF PortWatch OFF.

## Moved from plan.md 2026-12-12 (T09 trim, 4 KB cap)
- Gap tracker 12-08: 38 candidates licence-allowed, 106 unknown (check after). emsc-lastquake, us-drought marked built.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
## Moved from plan.md 2026-12-12 (T06)
- 12-10 live check (curl godsatlas.com): noindex on; NO2, sea ice, GBIF, ports, snow depth, nuclear layers live; cameras AZ 678, WI 461, AK 658, MB 47, NB 66.
