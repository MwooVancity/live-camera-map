# Handoff: where godseyeview.ca stands, what is next, how close to go-live

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner. Open https://godseyeview.ca yourself if you can (it is live but noindex). "Could not verify" beats a guess.

## 1. OWNER SAID (verbatim, 2026-12-05)
> "Okay, talk to ChatGPT. Give it a plan MD. What's next for our website? Upload as many files as we need so ChatGPT understands where we're at. Master prompt it. Handoff calc to ChatGPT. Just don't miss anything to ChatGPT. I feel we're close to going live, but I'm not really too sure yet."
Earlier (2026-12-03): "I kind of want to do index right now just to get some traffic in, but I don't want to do it unless it's going to trigger penalties, because triggering a Google penalty will take years to come back from."
On Google Analytics with no consent pop-up: "Stop adding the pop-up cookie shit." Chose full GA4, no pop-up, accepts the privacy-law risk.

## 2. GOAL AND WHO IT SERVES
Free, search-first world traffic-camera directory (link-out only, no camera pictures shown) plus the God's Eye View map at /map/. Readers: drivers and travellers checking roads before a trip. Money comes later from traffic (no ads yet). Target: beat argosatlas.com, godsviewai.com, godseyeview.space on helpfulness and information gain; reach Argos-level traffic (~500k visits/month by Ahrefs). Owner is a solo non-coder; Claude (an AI coding agent) writes all code; you (ChatGPT) are the outside reviewer. Go live needs BOTH you and Claude to agree, then the owner says "go live".

## 3. SITUATION (facts with sources)
- Site: https://godseyeview.ca, Astro static site on Cloudflare Pages, deployed by GitHub Actions (production.yml, every 3 h). Every page is noindex and robots.txt disallows all, on purpose, until go-live.
- Go live means: robots Allow, noindex removed from the pages that pass our quality gate, sitemap to Google Search Console (Bing already has it). The gate (site/src/lib/pages.mjs): a city page needs 3+ distinct camera links and at least half (or 20) of its checked links working; only curated pages are indexed.
- Your last review (2026-12-03, live site, full reply read): VERDICT NO-GO on 4 checks, "I would not predict a manual action". GA4 without consent and the contact-email test: WAIVED BY OWNER. No server needed. The 4 checks and what happened since are in section 5.
- Link checker: ops/health/check.mjs runs in each deploy, HEAD requests (one 4 KB ranged GET for Caltrans), polite per-host pace, checks each source's whole set over 1-4 runs (Caltrans: whole set every 4 runs = 12 h). Live health.json 2026-12-05T00:31Z.
- Analytics: GA4 G-BWG2QY8MM1 on every page, plus Cloudflare Web Analytics. No visitor data yet (site hidden).
- Social: plan agreed with you on 2026-12-03 (Buffer free for X/Instagram/TikTok, Bluesky and Facebook direct, YouTube Shorts with owner approval, Reddit manual, max 3 posts/day/platform). No accounts yet; owner signs up himself. Nothing posted before go-live.

## 4. CONSTRAINTS (verbatim from the project CLAUDE.md, full file attached below in section 6)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed; only Mike sets allowed."
- "Noindex stays until a fresh ChatGPT says GO and Mike says "go live" in chat. Never set LAUNCH=live or remove noindex on silence."
- "Regional pages need 3+ cameras; only curated pages are indexed."
- "No database, backend server for the site, or mass page generation."
- From the owner's global rules: "The point of every website is to make as much money as possible, inside truth and Google's rules (a penalised site earns $0)." Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review. No spending (owner 2026-12-01: NO SPEND).

## 5. WHAT CLAUDE DID SINCE YOUR LAST REVIEW (2026-12-04/05, commits 5289f61, 235730c, 9f08a10, all deployed and read back on the live site)
1. Your check 1 (Caltrans licence wording /sources/ vs /data/): FIXED. Caltrans has only an owner decision, not a source licence, so it is now OUT of the CSV/GeoJSON/KML downloads (download manifest now 10,834 rows, 18 sources, no Caltrans); it stays on the map as links. /data/ no longer says "allowed_per_owner".
2. Your check 2 (owner-approved sources labelled "unverified"): FIXED wording. /sources/ now says, live: "We found no sentence in the source's terms that grants reuse; the site owner decided on 2026-11-24 to list these cameras as links only, and they are left out of the downloads (terms read ...)". Pictures line: "Not shown: we only link to the official picture."
3. Your check 3 (placeholder detection for other sources): Claude measured every source's picture sizes in health.json for clusters (one fixed size across many cameras = a "no picture" sign). Result per source, top size bucket share: all under 4% except Caltrans (9%). Caltrans was the real hole: on 2026-12-04 its "Temporarily Unavailable" sign was 13,417 / 16,614 / 16,704 bytes (three versions, opened and seen by Claude), all outside the old 16,740-17,000 band, so 12-14% of sampled Caltrans cameras were wrongly counted as working. New method: one 4 KB ranged GET per Caltrans camera, hash 320 bytes after the JPEG start-of-scan (top-left corner, where every real view prints its camera name); a hash shared by 2+ cameras = the sign. Sample of 400: 54 signs, all borderline ones opened and checked by eye. First live run: 795 signs site-wide. Other sources keep fixed-size signatures each measured against a made-up camera id (King County 11,565, DriveBC 8,883, Toronto 20,955, WSDOT 49,783, Hong Kong 5,892/8,054, Tallinn 30,251, Georgia 7,574, MLIT 30,685 PNG/32,983). Sources the checker cannot test honestly (NSW, A22, Taiwan THB) are never requested: every camera shows "not checked".
4. Your check 4 (exact URL list of indexed pages): NOT DONE YET, on purpose. A local build with the 2026-12-01 health file gave 93 indexable URLs (48 city, 23 road, 5 corridor, 6 layer pages, home, about, data, sources, status, privacy, map, near, passes, observability, gods-eye-view). It must be rebuilt from the live health file after the Caltrans full recheck (by about 2026-12-05 13:00 UTC). KNOWN WRONG RIGHT NOW: live Los Angeles page says "48 of 51 checked links answered"; 46 of those were last checked before the fix. It corrects itself within 12 h.
5. Small items you raised: four malformed licence quotes fixed (Quebec, A22, Baton Rouge, NSW) with full sentences cut from each row's own licence text; Iceland heading now "cameras whose picture file header changed in the last 24 hours"; About page now says "built and run by one independent person, not a company, with no ads and no paid placements" (owner name not published: his call, still open). ODOT/MLIT row left as is: it is God's Eye View's own mixed row and starts with "Mixed:". 5 BC towns with 4 cameras, empty /guides/ (noindex), New Braunfels (noindex): unchanged.

## 6. EXACT EVIDENCE
The project's plan.md (whole file) and CLAUDE.md (whole file) follow, then the live counts.

### plan.md
```
# Plan: God's Eye View (godseyeview.ca)

Older: docs/archive/plan-2026-11-28-sweep.md (SWEEP), plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
1. WAITING search data: local time; road pages up to 15 phone screens with closures. Near, layers, home checked live 2026-11-30.
2. WAITING Mike: uses film failed review twice; not posted. Open: rights (California, NASA GIBS), phone overlays, post text, takedown plan. Packet: 2026-11-30-video-end-to-end.md.
3. WAITING owner: 0 of 5 guides pass guide-gate; first pass needs its PAGES.md line.
4. WAITING iPhone: map service worker (ops/deploy/map-sw) runs radar, clouds, lightning, bikes, some transit and rail; not seen on an iPhone.
5. WAITING server: 813 parity gaps (old pin); adsb.lol 500 a day. NO SPEND (Mike 12-01): no voice, Google 3D. Free keys: OpenAQ, AISStream, TomTom. iNaturalist terms unread. Cables: open data. Directions off at high traffic.
6. WAITING feed: Estonia road page is an old cached copy (feed times out). Never merge the 558 views; tfl and taiwanwra keep their last good rows.
7. WAITING search data (minute-fresh; few places): I-10 truck parking (6 sites), Hong Kong journey times. WAITING go-live: reliability history, refresh interval, incident to camera.
8. WAITING search data: border, agency, ferry, hazard pages, Photon, Queensland, Kentucky, Spanish.
9. WAITING go-live: HSTS, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. WAITING go-live: free listings (awesome-lists, OSM wiki), owner posts;
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers; /api/firms and /api/mapillary/status in the proxy. SWEEP 12.

## 1. OWNER ONLY
- NAME: owner 2026-11-29 "Keep the name change it later if googlr penalty". Trademark (godseyeview.ai/brand); rename on a complaint or penalty.
- Ask 5 people to find a named camera on their phone (4 must do it in 20 s).
- GO LIVE: ChatGPT 12-03 NO-GO on 4 checks. 12-04 fixed: Caltrans out of downloads, /sources/ says links-only by owner date, Caltrans sign found by picture bytes (size band missed 12-14%), 4 bad quotes. Left: deploy, URL list from live health.json, re-ask ChatGPT (limit resets 7:25 PM), go-live.json, Mike. About page: name the operator? Mike's call.
- Keys by `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign-ups: Georgia, Utah, Alaska, Wisconsin, Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC.
- Social: no account yet. Mike: email, password, birthday, codes, terms. Post nothing before go-live.
- Fix: build-inventory.mjs run locally drops the ECCC row. Stop the staging schedule? OpenSky not bought until traffic (owner 11-30).
- Before ads: licence rows, Cesium credit, Esri imagery, OSM tiles. Optional: OpenSky.

## 2. STATUS
- Site: godseyeview.ca, live, noindex; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified.
- Counts: `node ops/status-counts.mjs`.

- After go-live measure US ranking (.ca is a Canada signal). Open-Meteo is restricted.

## 9. DEBATE LOG (older rows: archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-12-01 | Better than rivals? ChatGPT, Gemini: MIXED | PROMPT: docs/chatgpt-prompts/2026-12-01-better-than-rivals.md (decision at end). MISSING: phone, testers, Caltrans picture permission UNKNOWN. |
| 2026-12-01 | Rival 38,000 pages: copy? ChatGPT: no; 10-20 pages first | PROMPT: docs/chatgpt-prompts/2026-12-01-rival-38000-pages.md (decision at end). MISSING: their index count UNKNOWN. |
```

### CLAUDE.md (project)
```
# CLAUDE.md: God's Eye View (godseyeview.ca)

Read `plan.md` first ("## Next" list on top; a turn ends only when it is done, blocked on the owner, or the owner asked a question). Full pre-trim rules with every dated owner quote: `docs/archive/CLAUDE-2026-11-28-before-trim.md`. Rules that a test can check live in `ops/harness/rules.mjs`; this file keeps only what a test cannot check.
  A new owner correction goes in `ops/harness/failures.jsonl` with a test, not a new paragraph here.

## Goal
Free, search-first world traffic-camera directory plus the GEV map at /map/. Beat argosatlas.com, godsviewai.com and godseyeview.space on helpfulness and information gain; pass Argos traffic (Search Console vs Ahrefs, ~500k visits/month). Before building a page or block, one line "Beats Argos by: ...", else do not build it. Floor: everything GEV and Argos Maps do.
  Never call a feature "blocked": give it a next action in plan.md.

## Hard rules
- **Link-out only.** No image embed, proxy or cache unless `sources.json` permission is `allowed`; only Mike sets `allowed` (data/owner-approvals.json).
- **Licences.** Every source ships with a row in data/source-permissions.json quoting its terms. Public free data with no terms = use it with credit, remove same day if asked. Off only if terms say paid, non-commercial, no reuse or written permission needed. If GEV's own data notes say a source is usable, use it (quote GEV). No permission emails. Unknown commercial use = disabled.
  OpenSky OFF until written commercial permission. TeleGeography never ships or is reachable.
- **gev/ is immutable.** Never edit, delete, rename, reformat or patch it. Check: in gev/, `git status --porcelain` empty and `git rev-parse HEAD` = ops/upstream-base.txt. Upstream edit needed = stop, explain, offer an external workaround. A hidden button is not a disabled feature: the route must be unreachable too. Never weaken GEV security or strip proxy headers.
- **Argos:** copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand. Claude does not browse argosatlas.com (robots.txt disallows ClaudeBot). Other sites: obey robots.txt, stop on 403 or bot check, captures in research-private/.
- **Noindex stays** until a fresh ChatGPT says GO and Mike says "go live" in chat. Never set LAUNCH=live or remove noindex on silence.
- **Secrets:** never commit; `.env` gitignored, keep `.env.example` current. Owner stores keys with one Run line: `gh secret set NAME --repo MwooVancity/live-camera-map`.
- **Data safety:** never overwrite a good health.json with an empty or partial one; a 200 is not proof (check content-type, HTML error pages fail); bulk endpoints before per-camera requests; respect rate limits; registry text goes in via textContent, never as HTML.
- **No** database, backend server for the site, or mass page generation. Regional pages need 3+ cameras; only curated pages are indexed.

## Working style
- **HARD RULE: GEV first.** Before any page, style or wording change: read the GEV repo (gev/src/ui, gev/docs) or open the running GEV. The whole site looks and works like the GEV terminal. Gate: ops/harness/gev-first.mjs.
- **ChatGPT** (Chrome guest/temporary chat) for plan-changing decisions and big reviews, not small lookups. Save the packet first as docs/chatgpt-prompts/YYYY-MM-DD-slug.md from TEMPLATE.md (owner's exact words, facts with sources, evidence, question, GAP CHECK block); read the whole reply; verify claims; log in plan.md section 9 with PROMPT: and MISSING: (harness test enforces).
- **HARD RULE: videos.** Only Mike uploads, after `node ops/harness/video-gate.mjs --post` passes. godseyeview.ca on screen throughout. Real footage, no stills, no agency picture; Mike sees it.
- **Info-gain debate:** each page type goes through ChatGPT rounds until a round where nobody names anything new that is helpful, true and sourced.
- **HARD RULE: one plan.** Every task and decision goes in plan.md the moment it is found, one line. No new .md files (hook and harness test refuse them); only ChatGPT packets in docs/chatgpt-prompts/ (decision text goes at the packet's end) and docs/archive/.
- HARD RULE, trim: plan.md (4 KB) and CLAUDE.md (5 KB), no finished items, no line over 400 characters. A commit over the limit is refused (harness test). Cut text goes to docs/archive/.
- Pre-commit runs the site tests (~6-8 min). Deploy: `gh workflow run production.yml --ref main`.

## Stack and commands
Astro static site in site/, GEV map in an iframe, JSON data in git (data/camera-registry/cameras.json, sources.json), health checks in GitHub Actions (ops/health/check.mjs), Cloudflare Pages. Node 22+ (GEV needs Node 24). `npm run dev | build | validate | import:<source>`.

## Data conventions
Camera ids stable, prefixed by source (`ontario-511-123`). Source ids kebab-case. Dates ISO 8601 UTC. Coordinates decimal degrees, lat, lon. Site name and URL only in site/src/config.mjs.
```

### Live counts (node ops/status-counts.mjs, 2026-12-05)
```
Cameras (2026-11-29): 24,562 from 31 sources in 15 countries: GDOT 511 Cameras (Georgia DOT 511GA, copy published by Georgia Emergency Management, ArcGIS) 3,829; Caltrans CCTV (California DOT) 3,443; Provincial road CCTV list (Highway Bureau, MOTC, Taiwan) 2,354; Traffic Cameras (Iowa Department of Transportation, ArcGIS) 1,252; Washington State Department of Transportation: highway cameras 1,199; Oregon Department of Transportation (TripCheck): traffic and road cameras 1,137; MLIT river cameras (Japan): river cameras (they watch rivers, not roads) 1,054; DriveBC HighwayCams (Government of British Columbia) 1,036; Traffic Snapshot Images (Transport Department, DATA.GOV.HK) 1,011; Statens vegvesen: road cameras 898; Traffic Cameras (City of Austin Open Data, Austin Transportation & Public Works) 823; Fintraffic Digitraffic weather cameras (Finland) 805; JamCams (Transport for London) 792; Camera de circulation (Ministere des Transports et de la Mobilite durable du Quebec, via Donnees Quebec) 672; Texas Department of Transportation: highway cameras (Austin and San Antonio districts) 575; Road cameras (Icelandic Road and Coastal Administration, Vegagerðin) 499; Traffic Cameras (Maryland DOT State Highway Administration, CHART, via State of Maryland open data) 451; Ville de Montréal camera locations (OpenStreetMap): intersection cameras 426; DelDOT (Delaware Department of Transportation): traffic cameras 367; Madrid traffic cameras (Ayuntamiento de Madrid open data, Tráfico. Cámaras) 357; Traffic Cameras (City of Toronto Open Data) 334; City of Tallinn: intersection cameras 255; Live Traffic Cameras (Transport for NSW) 250; Traffic Cameras (City of Calgary Open Data) 222; Water Resources Agency river cameras (Taiwan) 130; Traffic Camera (Louisiana DOTD cameras in Greater Baton Rouge, via City of Baton Rouge open data) 118; CITA motorway webcams (Ponts et Chaussees, Luxembourg) 96; Medellín SIMM CCTV cameras (GeoMedellín) 70; King County Road Services: county road cameras 58; Servei Català de Trànsit: traffic cameras 36; A22 Brenner motorway webcams (Autostrada del Brennero, via the Open Data Hub) 13.
  georgia-511: 3,829
  caltrans: 3,443
  taiwan-thb: 2,354
  iowa-dot: 1,252
  wsdot-cameras: 1,199
  odot-tripcheck: 1,137
  mlit-river: 1,054
  drivebc: 1,036
  hongkong-traffic: 1,011
  vegvesen-cameras: 898
  austin-traffic: 823
  digitraffic: 805
  tfl-jamcams: 792
  quebec-mtmd: 672
  txdot-its: 575
  iceland-vegagerdin: 499
  maryland-chart-cameras: 451
  montreal-osm-cameras: 426
  delaware-deldot: 367
  madrid-camaras: 357
  toronto-traffic: 334
  tallinn-ristmikud: 255
  nsw-live-traffic: 250
  calgary-traffic: 222
  taiwan-wra-cameras: 130
  brla-dotd: 118
  cita-lu-cameras: 96
  medellin-simm-cameras: 70
  king-county-roads: 58
  catalonia-transit: 36
  a22-brennero: 13
```

### Live health.json per-source summary (2026-12-05T00:31Z)
```
a22-brennero             total 13 ok 0 unavail 0 unknown 13 skip:host-blocks-automated-checks
austin-traffic           total 824 ok 822 unavail 0 unknown 2 
brla-dotd                total 118 ok 114 unavail 4 unknown 0 
calgary-traffic          total 221 ok 221 unavail 0 unknown 0 
caltrans                 total 3443 ok 3130 unavail 313 unknown 0 
catalonia-transit        total 36 ok 0 unavail 0 unknown 36 skip:head-proves-nothing
cita-lu-cameras          total 96 ok 0 unavail 0 unknown 96 skip:link-is-a-web-page
delaware-deldot          total 371 ok 0 unavail 0 unknown 371 skip:link-is-a-web-page
digitraffic              total 805 ok 793 unavail 12 unknown 0 
drivebc                  total 1036 ok 1019 unavail 17 unknown 0 
georgia-511              total 3829 ok 3736 unavail 93 unknown 0 
hongkong-traffic         total 1011 ok 976 unavail 35 unknown 0 
iceland-vegagerdin       total 499 ok 499 unavail 0 unknown 0 
iowa-dot                 total 1247 ok 1108 unavail 138 unknown 1 
king-county-roads        total 58 ok 57 unavail 1 unknown 0 
madrid-camaras           total 357 ok 0 unavail 0 unknown 357 
maryland-chart-cameras   total 451 ok 0 unavail 0 unknown 451 skip:host-blocks-automated-checks
medellin-simm-cameras    total 70 ok 70 unavail 0 unknown 0 
mlit-river               total 1054 ok 767 unavail 287 unknown 0 
montreal-osm-cameras     total 426 ok 0 unavail 0 unknown 426 skip:link-is-a-web-page
nsw-live-traffic         total 252 ok 0 unavail 0 unknown 252 skip:host-blocks-automated-checks
odot-tripcheck           total 1131 ok 1131 unavail 0 unknown 0 
quebec-mtmd              total 672 ok 0 unavail 0 unknown 672 skip:host-blocks-automated-checks
taiwan-thb               total 2358 ok 0 unavail 0 unknown 2358 skip:host-ignores-range-and-head
taiwan-wra-cameras       total 130 ok 0 unavail 0 unknown 130 skip:head-proves-nothing
tallinn-ristmikud        total 255 ok 248 unavail 7 unknown 0 
tfl-jamcams              total 792 ok 792 unavail 0 unknown 0 
toronto-traffic          total 334 ok 317 unavail 17 unknown 0 
txdot-its                total 573 ok 0 unavail 0 unknown 573 skip:link-is-a-web-page
vegvesen-cameras         total 891 ok 891 unavail 0 unknown 0 
wsdot-cameras            total 1199 ok 1160 unavail 39 unknown 0 
```

Open facts Claude has not explained yet: Madrid shows 357 of 357 "unknown" in this run with no skip reason (it was checked on earlier runs); Iowa 138 unavailable. Both get looked at next.

## 7. MY QUESTION
(a) Where are we, honestly, against go-live? List every remaining blocker, smallest fix for each, and who does it (Claude, owner, or nobody yet).
(b) Claude's proposed order: wait for the Caltrans 12 h recheck -> build the exact indexable URL list from the live health file -> send you that list plus a fresh live crawl -> your GO/NO-GO -> owner says "go live" -> Search Console sitemap -> social accounts. Attack this order. Is anything missing, wrong, or not worth doing?
(c) After go-live, the first 30 days: what should we build or change to reach real traffic, ranked by expected visits, inside the constraints in section 4 (no spend, link-out only, no mass pages)? For each: "Beats Argos by: ...".
(d) Is anything in plan.md dead weight we should drop, or missing that should be there?
(e) Would you predict a manual action or helpful-content demotion if the indexable list stays near 93-154 pages of this kind? Say why.

## 8. WHAT I WANT BACK
Table first (item, status, evidence, smallest fix, owner), then the ordered next-steps list, then (c) and (d), then the GAP CHECK. Last line exactly one of: READY-AFTER-LIST (go live once the URL list and fresh crawl pass) / NOT-READY (and why).

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# REPLY (fresh ChatGPT temporary chat, Think, 33,302 chars, read whole 2026-12-05): NOT-READY / NO-GO
- Could not open the live site itself (DNS failure on its side): its review is of this packet only.
- Manual action risk "Low based on supplied facts"; bigger risk is Google not indexing thin city/road pages. Keep the 3-camera rule as a minimum, add a per-page-type value gate ("can a searcher do something here they could not as easily on competing results?").
- Blockers: (1) exact indexable URL list from the fresh health file, plus a crawl of EVERY public route (status, canonical, robots, sitemap, links); (2) Madrid 357 unknown, Iowa 138 unavailable, Estonia cached page: explain or keep those pages noindex; (3) per-type gates for road/corridor/layer pages and the exact pages.mjs formula; (4) real iPhone + one Android test, 5-person test; (5) old domain worldtrafficcameras.com; (6) HSTS; (7) map layer attribution (Esri, Cesium, OSM, GIBS); (8) robots Disallow + noindex is wrong (Google cannot read noindex when crawling is blocked).
- plan.md: move server/813 gaps, guides, Spanish, border/ferry pages out of launch scope; drop Rich Results Test as a gate; add launch checklist and 7/30-day Search Console review. Brand rename is a trademark question, not a penalty one.
- First 30 days: improve existing road/corridor pages, then city pages, then honest status labels, mobile finding, coverage overview (river cameras apart from road), genuine listings; social low priority.
- Claude verified 2026-12-05: (8) VERIFIED (live robots.txt "Disallow: /" while pages carry noindex; fixed: hidden mode now Allow). (5) VERIFIED: worldtrafficcameras.com answers 200 with the whole site (canonical points to .ca, noindex for now). (6) VERIFIED: no Strict-Transport-Security header on godseyeview.ca. Count 24,562 vs 24,552: NOT MATERIAL (different snapshots). Rest: UNKNOWN until checked.
