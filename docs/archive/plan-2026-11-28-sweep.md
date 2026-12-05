# Plan: God's Eye View (godseyeview.ca)

The only plan and to-do file. Keep it under 8 KB (harness test). Everything cut is in `docs/archive/plan-2026-11-28-full.md` (same section numbers); `docs/` is evidence, never plans.

## Next (NOW list, top to bottom; the Stop hook reads this heading)
1. Live check of design batches 1 and 2; no camera card on /map/ before a click. Then docs/human-testing-2026-11-26.md findings 5 to 13: recheck map controls, map below the fold on phones, console 404s, Cameras near me.
2. Guides: 4 built 2026-11-28 (route, near you, black or frozen, before you drive). Next 6 of the top 10: pass snow, 3D globe, cameras on the globe, is the road closed, East Asia traffic vs river, can cameras identify you; then 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md), /gods-eye-view/, screenshots in the status guide.
3. GitHub checks green: tests and immutability were red on every recent push; fixes 2026-11-28 to confirm. Dead alarm: health.yml never runs (HEALTH_BASE_URL unset).
4. Map layers to test: Panoramax, ALPR (licence row first), NWS count, NASA imagery, dams and datacentres, topo, night lights, styles, share links (also with a removed camera), Stories. Submarine Cables loads nothing; Ski Pistes off. Data Library lists blocked hosts; GEV icons remain. GEV parity audit still complete:false.
5. Cameras: the "2,635 duplicates" are separate views (558 numbered 2026-11-28, none merged). 940 links open an agency main page (Texas 574, Delaware 366): say so on those rows. MLIT 32,983-byte and 511GA "Stream not available" placeholders count as reachable: detect. tfl licence page 403 from CI, refresh by hand; taiwanwra feed not JSON from CI. Map feed 24,375 vs registry 24,382: explain the 7, then a per-city count gate.
6. Pages: /cameras/estonia/estonia-roads/ promised in PAGES.md but absent; PAGES.md status text stale for nine sources; search drops Cyrillic, Greek, Hangul and kana; firstSeen missing for Caltrans and DriveBC; duplicate one-region country hubs; huge region pages.
7. Build: reliability history, what-changed feed, refresh interval, road fusion, incident to nearest camera, pass pages, link-only border page, agency and ferry and bridge pages, USGS and NOAA hazard context, ECCC alerts, Photon city search, Queensland (132), Kentucky (256), Spanish. Licence row first.
8. Sources: refresh data/world-coverage.json (64 of 80 say blocked) and traffic-parity.json (5 countries); re-triage no-terms holds; leads OpenTrafficCamMap, canada-cams, Latvia, Lithuania, Faroe, Taiwan freeway. Sign-ups: docs/research/2026-11-28-signup-triage.md (this laptop only).
9. Before go-live: LAUNCH=live also un-hides the map engine host (build-static-map.mjs): keep it noindex; noindex fails open (config.mjs); hide worldtrafficcameras.pages.dev and staging; site CSP, HSTS; OFL font licence file; real phone, mobile speed, Rich Results Test; licence rows expire from 2027-05-21.
10. Info-gain debate round 3 (ChatGPT; Gemini when its limit allows) until nothing new. Free listings drafts (awesome-lists by stars, OSM wiki).
11. Cleanup: move pure-history docs to docs/archive, stale old-domain text (runbook, mn-wzdx user agent, staging), no-email rule vs docs/outreach, MapLibre line in CLAUDE.md, six stale worktrees (check for uncommitted edits first). Harness rules without a test: one-number-one-source, revenue-slots.
12. WAITING server or keys: Ontario, WSDOT over 1,200; gaps BK-1, BD-1, CCTV-NOSWITCH (docs/decisions/session4-findings.md), /api/route throttle (FOSSGIS 1 a second), proxy CSP, load and rollback rehearsal; then AIS, radar, transit, rail, news, GBFS, photos. Conditions: docs/decisions/red-team-round3.md.

## 1. OWNER ONLY
Say "go live" (removes noindex). Buy the server last (about EUR 6/month). Store keys with `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign in for Georgia, Utah, Alaska, Wisconsin 511 keys. Roll the Cloudflare token pasted in chat earlier if not done. Sign-ups: Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC. Iowa DOT indemnity clause: accept or drop. Esri imagery and OSM tiles: decide before ads. Stop the staging schedule? Optional: docs/argos-hands-on-checklist.md (10 steps in your own browser). Email forwarding for contact@godseyeview.ca. Before ads: OK the rows in data/source-permissions.json and the Cesium ion credit. Optional paid: OpenSky. Name God's Eye View kept by the owner 2026-11-28 although godseyeview.ai/brand asks builders for their own name and logo; footer says not official.

## 2. STATUS
- Live, noindex: godseyeview.ca (moved 2026-11-28; worldtrafficcameras.com dropped, still attached in Cloudflare, no redirects). Google and Bing verified. Deploy: `gh workflow run production.yml --ref main`.
- 2026-11-26: 24,382 cameras, 31 sources, 15 countries; about 5,370 never checkable. Counts: `node ops/status-counts.mjs`.
- First map load 7.5 MB, about 9 s on a fast desktop (GEV code, immutable). Phone and server: not tested.

## 4. STRATEGY
Better answer than Argos for the same query, then pass its traffic (Ahrefs free, Oct 2026: 494K visits, mostly brand). Scoreboard: Search Console non-brand clicks, /map/ share links. .ca is a Canada signal (Google); measure US ranking after go-live. Archive section 4.

## 6. PAGE RULES
3+ cameras or noindex; conditions above the list; block with no licensed data is omitted; blocks hide past max age; "Beats Argos by:" line in site/PAGES.md. Blocks and max ages: archive section 6; enforced by ops/harness/page-gate.mjs.

## 9. DEBATE LOG (ChatGPT every plan-changing round; Gemini when available)
Procedure: archive section 9 and docs/chatgpt-prompts/TEMPLATE.md. Older rows: archive.

| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-28 | Beautiful design, SEO, helpfulness (ChatGPT temp chats 6b0b8507 and 6b0b8611, Gemini temp chat, 3 rounds each read whole; both ended "nothing new"; signed-in sessions, not guest) | PROMPT: docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. Decision: docs/decisions/2026-11-28-beautiful-design-seo-helpfulness.md. 8-step spec: field borders, header, camera row, city order, road filter, content-visibility, guides and schema, dot map then /map/. Both saw 4 real screenshots. ChatGPT wrong: popup seen in a screenshot not attached; all 12 Seattle roads link (7 do). Corrects the website design row: weather stars are deliberate, attachments work. MISSING: real phone UNKNOWN; mobile CWV UNKNOWN; search demand UNKNOWN (noindex); map popup origin UNKNOWN; field border 1.35:1 VERIFIED(w3.org 1.4.11, computed); Dataset eligible type VERIFIED(Search Central). |

## Finished, moved from plan.md 2026-11-29
1. DONE: batches 1 and 2 live; map opens no card on load (a group click still opens the nearest). Human-testing 8 (phone map now starts 337 px down), 10 (Save on region lists, 3,829 buttons on Georgia) and 11 (signs detected) checked live 2026-11-29.
3. DONE: GitHub checks green 2026-11-28; health.yml waits for the server by design.

## plan.md and CLAUDE.md before the 2026-11-29 trim

### Plan: God's Eye View (godseyeview.ca)

The only plan and to-do file, under 5 KB, lines under 400 characters. Task detail, same item numbers: docs/archive/plan-2026-11-28-sweep.md (SWEEP). Older sections: docs/archive/plan-2026-11-28-full.md.

#### Next (top to bottom; the Stop hook reads this heading)
2. WAITING search data: guides 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md). 18 guides live or queued; no demand evidence for the rest (prove with the first ones). Owner may overrule.
4. WAITING server: parity audit has 0 unreviewed rows (2,282 in the map, 49 in the site, 1,356 excluded, 813 gaps); Data Library hosts, Directions. Layers: list on /gods-eye-view/ tested 2026-11-29. ALPR off (FlockHopper terms say nothing on third-party tile use). GEV icons DECIDED no: not licensed to us. Ski pistes not looked at.
5. WAITING deploy of 3cebd4b: Cameras: sign wording and /status/ sign column built; check them live after the next deploy (about 690 expected). Daily per-source count cut: nobody reads it. Never merge the 558 views. tfl and taiwanwra keep their last good rows.
6. WAITING deploy of 3cebd4b: Pages: check the deploy with the region wording fix live (Georgia, Baton Rouge, King County, Medellin no longer say "unchecked"). Georgia page: 27,606 page elements, check speed on a phone. Estonia road cameras: page 404 until the feed answers at import.
7. WAITING go-live: After go-live, licence row first, on existing pages (round 3): Finland icy-road forecast, Finland signs, I-10 truck parking, Orange County times, Hong Kong journey times, London disruptions. Then reliability history, refresh interval, incident to camera.
8. WAITING search data: Cut by round 3 unless search data asks: border, agency, ferry, hazard pages, Photon, lead mining, parity refreshes. Waiting for search data: Queensland, Kentucky, Spanish.
9. WAITING deploy of 3cebd4b: check live the noindex headers on pages.dev and the old domain, and the narrow CSP. Staging already noindex and robots-blocked. At launch: HSTS, real phone, mobile speed (PageSpeed quota was used up 2026-11-29), Rich Results Test, licence expiry 2027-05-21.
10. WAITING go-live: draft free listings (awesome-lists by stars, OSM wiki), owner posts; one Gemini info-gain run when its limit resets.
11. OWNER: five old worktrees hold uncommitted edits, delete? Other history docs stay where links point.
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers. SWEEP 12.

#### 1. OWNER ONLY
- Say "go live". Buy the server last. Roll the Cloudflare token pasted in chat earlier, if not done.
- Keys by `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign-ups: Georgia, Utah, Alaska, Wisconsin, Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC.
- Email forwarding for contact@godseyeview.ca. Iowa DOT indemnity clause. Stop the staging schedule?
- Before ads: licence rows, Cesium credit, Esri imagery, OSM tiles. Optional: OpenSky, docs/argos-hands-on-checklist.md.
- Name God's Eye View kept 2026-11-28 against godseyeview.ai/brand's request; footer says not official.

#### 2. STATUS
- Live, noindex: godseyeview.ca; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified. Deploy: `gh workflow run production.yml --ref main`.
- 2026-11-26: 24,382 cameras, 31 sources, 15 countries, about 5,370 never checkable. Counts: `node ops/status-counts.mjs`.
- Map: 7.5 MB; splash still up at 10 s on this laptop once. Phone not tested.

#### 4 and 6. STRATEGY AND PAGE RULES
Answer better than Argos, then pass its traffic (Ahrefs, Oct 2026: 494K, mostly brand). .ca is a Canada signal: measure US ranking after go-live. Page rules: ops/harness/page-gate.mjs and archive section 6. Open-Meteo is restricted.

#### 9. DEBATE LOG (ChatGPT every plan-changing round; Gemini when available; older rows in SWEEP and the archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-28 | Beautiful design, SEO, helpfulness (ChatGPT and Gemini, 3 rounds, both "nothing new") | PROMPT: docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. MISSING: phone, speed and search demand UNKNOWN; full row in SWEEP. |
| 2026-11-29 | Info-gain round 3 (ChatGPT 4 replies, last "nothing new"; signed-in temporary chat; Gemini limit) | PROMPT: docs/chatgpt-prompts/2026-11-29-info-gain-round3.md (decision at end). 7 data blocks after go-live, items 5 to 8 cut. MISSING: demand, phone, road joins UNKNOWN; feeds fresh VERIFIED(fetched by the agent). |


### CLAUDE.md: God's Eye View (godseyeview.ca)

Read `plan.md` first ("## Next" list on top; a turn ends only when it is done, blocked on the owner, or the owner asked a question). Full pre-trim rules with every dated owner quote: `docs/archive/CLAUDE-2026-11-28-before-trim.md`. Rules that a test can check live in `ops/harness/rules.mjs`; this file keeps only what a test cannot check. A new owner correction goes in `ops/harness/failures.jsonl` with a test, not a new paragraph here.

#### Goal
Free, search-first world traffic-camera directory plus the GEV map at /map/. Beat argosatlas.com, godsviewai.com and godseyeview.space on helpfulness and information gain; pass Argos traffic (Search Console vs Ahrefs, ~500k visits/month). Before building a page or block, one line "Beats Argos by: ...", else do not build it. Floor: everything GEV and Argos Maps do. Never call a feature "blocked": give it a next action in plan.md.

#### Hard rules
- **Link-out only.** No image embed, proxy or cache unless `sources.json` permission is `allowed`; only Mike sets `allowed` (data/owner-approvals.json).
- **Licences.** Every source ships with a row in data/source-permissions.json quoting its terms. Public free data with no terms = use it with credit, remove same day if asked. Off only if terms say paid, non-commercial, no reuse or written permission needed. If GEV's own data notes say a source is usable, use it (quote GEV). No permission emails. Unknown commercial use = disabled. OpenSky OFF until written commercial permission. TeleGeography never ships or is reachable.
- **gev/ is immutable.** Never edit, delete, rename, reformat or patch it. Check: in gev/, `git status --porcelain` empty and `git rev-parse HEAD` = ops/upstream-base.txt. Upstream edit needed = stop, explain, offer an external workaround. A hidden button is not a disabled feature: the route must be unreachable too. Never weaken GEV security or strip proxy headers.
- **Argos:** copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand. Claude does not browse argosatlas.com (robots.txt disallows ClaudeBot). Other public sites: polite pace, obey robots.txt, stop on 403 or bot check, raw captures only in gitignored research-private/.
- **Noindex stays** until Mike says "go live" in chat. Never set LAUNCH=live or remove noindex/robots Disallow on silence or a green deploy.
- **Secrets:** never commit; `.env` gitignored, keep `.env.example` current. Owner stores keys with one Run line: `gh secret set NAME --repo MwooVancity/live-camera-map`.
- **Data safety:** never overwrite a good health.json with an empty or partial one; a 200 is not proof (check content-type, HTML error pages fail); bulk endpoints before per-camera requests; respect rate limits; registry text goes in via textContent, never as HTML.
- **No** database, backend server for the site, or mass page generation. Regional pages need 3+ cameras; only curated pages are indexed.

#### Working style
- Mike is a solo non-coder. Hands off: do every step allowed, no questions with a sensible default. Ask only for passwords, CAPTCHAs, payment, accepting terms, go live, or an irreversible step. Batch those into one short request.
- **Proof:** before saying a page, map or feature works, use the live build in a real browser and look at desktop and phone screenshots. Tests and curl do not count. Say what could not be tried.
- **ChatGPT** (Chrome guest/temporary chat) for plan-changing decisions and big reviews, not small lookups. Save the packet first as docs/chatgpt-prompts/YYYY-MM-DD-slug.md from TEMPLATE.md (owner's exact words, facts with sources, evidence, question, GAP CHECK block); read the whole reply; verify claims; log in plan.md section 9 with PROMPT: and MISSING: (harness test enforces). Gemini on "Deeper analysis" when available.
- **Info-gain debate:** each page type goes through ChatGPT rounds until a round where nobody names anything new that is helpful, true and sourced.
- **HARD RULE: one plan.** Every task and decision goes in plan.md the moment it is found, one line. No new .md files (hook and harness test refuse them); only ChatGPT packets in docs/chatgpt-prompts/ (decision text goes at the packet's end) and docs/archive/. Subagents get this rule too.
- plan.md: trim as much as possible after every batch (5 KB, 400 characters a line, harness test); cut text goes to docs/archive/, nothing deleted.
- Commit and push after every batch. Pre-commit runs the site tests (~6-8 min). Deploy: `gh workflow run production.yml --ref main`.
- End each task with: what changed, what was verified, what is unverified.

#### Stack and commands
Astro static site in site/, GEV map in an iframe, JSON data in git (data/camera-registry/cameras.json, sources.json), health checks in GitHub Actions (ops/health/check.mjs), Cloudflare Pages. Node 22+ (GEV needs Node 24). `npm run dev | build | validate | import:<source>`. Run GEV locally in the Terminal panel: `npm --prefix gev run dev -- --port 5173 --host 127.0.0.1` (the Bash hook blocks write verbs mentioning gev/).

#### Data conventions
Camera ids stable, prefixed by source (`ontario-511-123`). Source ids kebab-case. Dates ISO 8601 UTC. Coordinates decimal degrees, lat -90..90, lon -180..180. Site name and URL only in site/src/config.mjs.


- 2026-11-29: bb773fe live and checked: status sign column (845 signs), region wording, recording guide 200, noindex headers on pages.dev and old domain, CSP.

| 2026-11-30 | Master scrutiny of home, layers, near (ChatGPT, screenshot, whole reply): READY AFTER | PROMPT: docs/chatgpt-prompts/2026-11-30-master-scrutiny.md (decision at end). MISSING: user test, real phone, search data UNKNOWN. |

| 2026-11-29 | Ready to go live? Fresh ChatGPT: NO-GO | PROMPT: docs/chatgpt-prompts/2026-11-29-go-live-readiness.md (decision at end). MISSING: rights, 50-camera sample, demand, phone, testers UNKNOWN. |

| 2026-12-01 | Free server, massive traffic? Fresh ChatGPT: launch with no server | PROMPT: docs/chatgpt-prompts/2026-12-01-free-server-traffic.md (decision at end). MISSING: requests per visitor, Oracle terms UNKNOWN. |
1. WAITING next staging run (75 min limit).
3. WAITING ChatGPT upload limit: same screens to a fresh ChatGPT. First pages to index: /, /roads/i-5/, /cameras/finland/finland/, /cameras/united-kingdom/london/, /cameras/united-states/california/los-angeles/. Positions: docs/chatgpt-prompts/2026-11-29-go-live-readiness.md.

## Moved out 2026-12-04 (trim)
| 2026-11-30 | Hosting design: GEV server, river, browser or current? (ChatGPT x2): keep current | PROMPT: docs/chatgpt-prompts/2026-11-30-hosting-design.md (decision at end). MISSING: Safari iframe, server load, Argos internals UNKNOWN. |
