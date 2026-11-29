# Info-gain debate round 3, whole project (2026-11-29)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If ambiguous or in conflict with a constraint, say so.

## 1. OWNER SAID (verbatim)
> "We'll keep debating with ChatGPT then." (2026-11-28; a round ends when nobody adds anything new that is helpful, true, sourced and buildable)

## 2. GOAL AND WHO IT SERVES
Free, search-first directory of official traffic cameras (God's Eye View, https://godseyeview.ca) plus a 3D globe at /map/. Serve drivers and curious visitors better than argosatlas.com, godsviewai.com, godseyeview.space. Solo non-coder owner; Claude writes the code. Traffic and money come only from pages that are maximally helpful, add information, and pass Google's helpful-content review.

## 3. SITUATION
- Astro static site, JSON in git, no database, no backend server. Rebuild and health check every 3 h (production.yml cron '47 */3 * * *').
- Live status page read 2026-11-29 04:38 UTC (run 04:09, BEFORE unavailable-sign detection): 24,376 cameras; 18,270 reachable, 203 stale, 533 unavailable, 5,370 unknown; 31 sources, 15 countries. The page has per-source counts, whole-cycle time and share answered over recent runs (Georgia 100% over 13 runs, Caltrans 100% over 31, Iowa 90%, MLIT 65%).
- Since detected: about 690 cameras answered HTTP 200 but showed an "unavailable" sign: Caltrans 477 of 3,258 (range rule on JPEG size 16,770-16,860 bytes; 9 of 9 looked at were the sign; chance error estimated 1 in 100); others 216: Georgia 98, Hong Kong 43, Washington 40, Toronto 15, Tallinn 10, DriveBC 10. Other six use exact sizes. Rebuilt counts not yet seen live.
- Not checkable by us (skip by design): Taiwan THB 2,354, Quebec 672, Texas 575, Maryland 451, Montreal 426, Delaware 367, NSW 250, Taiwan WRA 130, Luxembourg 96, Catalonia 36, A22 13.
- Health checks are HEAD requests: size, Last-Modified, ETag, no pictures.
- Camera sources: caltrans, ontario-511, alberta-511, digitraffic, quebec-mtmd, toronto-traffic, calgary-traffic, hongkong-traffic, iceland-vegagerdin, austin-traffic, drivebc, tfl-jamcams, nsw-live-traffic, taiwan-thb, iowa-dot, a22-brennero, brla-dotd, madrid-camaras, georgia-511, maryland-chart-cameras, cita-lu-cameras, medellin-simm-cameras, taiwan-wra-cameras, odot-tripcheck, mlit-river, tallinn-ristmikud, catalonia-transit, delaware-deldot, king-county-roads, txdot-its, wsdot-cameras, vegvesen-cameras, montreal-osm-cameras.
- Non-camera data already on pages: BC events, Caltrans chain controls, message signs, lane closures and road weather stations, Minnesota WZDx work zones, NWS alerts for 10 California cities, wildfires, Iceland road data, Digitraffic weather.
- Page types: country, region, city, road (driving order), I-5 corridor, work zones (BC, MN), Iceland briefing, /data/, /status/ (per source), /sources/, /saved/, /observability/, 17 guides (read-status, link-out, Caltrans, conditions, road page, DriveBC, chains, lane closures, route, near you, black or frozen, before you drive, pass snow, closed road, 3D globe, traffic or river, dead link), /gods-eye-view/ explainer with a tested layer table.
- Recent: design batches live, road filters, dot maps, 558 numbered duplicate-name views (never merged), 182 Estonia links that were timestamped pictures now open the agency site, search in every script, map corners fixed.
- /map/ 7.5 MB first load; splash still up at 10 s once. Phone not tested. GEV engine code cannot be edited.
- Site is noindex until the owner says go live; no search data at all.

## 4. CONSTRAINTS (verbatim)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed."
- "Every source ships with a row in data/source-permissions.json quoting its terms. ... Off only if terms say paid, non-commercial, no reuse or written permission needed." "Unknown commercial use = disabled." "No permission emails."
- "No database, backend server for the site, or mass page generation. Regional pages need 3+ cameras; only curated pages are indexed."
- "Noindex stays until the owner says go live in chat."
- "Before building a page or block, one line 'Beats Argos by: ...', else do not build it."
- "A 200 is not proof." "Bulk endpoints before per-camera requests; respect rate limits."

## 5. WHAT I ALREADY DID (do not re-suggest)
Round 2 accepted: 
1. Split river cameras (MLIT, Taiwan WRA) from traffic cameras in totals and headlines. VERIFIED: sources.json describes MLIT as river cameras.
2. Order changed: unchecked gap -> catalogue + permission audit (duplicates, coordinates, missing fields, runtime use of each permission) -> reliability history -> road fusion -> border/pass -> countries.
3. Status words explained on every camera (ok / unknown / unavailable / stale / placeholder) and what the checker cannot see (wrong view, frozen scene).
4. Nearest working alternative on the same road and direction when a camera is down.
5. Route coverage on road pages: distance between cameras, longest gap.
6. Observed refresh interval per camera, separate from agency claim.

## Rejected or already done
- "plan.md says 9,457 cameras from 10 sources": WRONG, grep finds no such figure in plan.md.
- Camera direction field: already present (24,382 records carry direction/heading).
- Homepage still shows 14,169 unchecked: expected; fix 878e357 shows after the next health run.
- /src/ open on the proxy allowlist: server-only (not deployed); TeleGeography and UCS denied first. Re-checked when the server is bought.
- Localized names, WCAG, coverage confidence: kept as checks inside existing pages, not new features.

Guides decision: 26 guides max; no per-agency, per-country or per-city guide copies; borders none (no wait-time source).

## 6. EXACT EVIDENCE: the current plan
```
# Plan: God's Eye View (godseyeview.ca)

The only plan and to-do file, under 5 KB, lines under 400 characters. Task detail, same item numbers: docs/archive/plan-2026-11-28-sweep.md (SWEEP). Older sections: docs/archive/plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
1. Batches 1 and 2 live and checked 2026-11-28 (390 px frame: header 109, Seattle first row 1,495, I-5 list heading 1,782 of 1,800). Map opens no card on load; after a group click the engine still opens the nearest one. Human-testing: 2, 12 (harmless server calls) and the dark corners done; left 8 (phone map position), 10, 11. Finding 6: full-screen link moved above the map.
2. Guides: 9 of the top 10 covered by 8 pages (two globe guides joined). Left: identify you (needs agency statements as sources); /gods-eye-view/ built 2026-11-28; then 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md).
3. GitHub checks green again 2026-11-28 (c5c9a61). health.yml waits for the server by design.
4. Layers switched on one by one 2026-11-28: about 18 work (list on /gods-eye-view/). Left: street level (still loading after 9 s), ALPR vector tiles blocked, NASA imagery box, Directions; Data Library blocked hosts, GEV icons, parity audit complete:false. Ski Pistes is allowed (row opensnowmap). SWEEP 4.
5. Cameras: never merge the 558 numbered views. Unavailable signs in 6 agencies plus Caltrans detected 2026-11-28 (about 690 were called reachable): check counts after the next health run, and look again for repeated sizes monthly. tfl (403) and taiwanwra imports. Map gap explained: 182 Estonia links were timestamped pictures, now the agency site. Then a per-city count gate.
6. Pages: PAGES.md stale, firstSeen for Caltrans and DriveBC, duplicate hubs, huge region pages.
7. Build (licence row first): reliability history, what-changed, refresh interval, road fusion, incident to nearest camera, pass, border, agency, ferry pages, hazards, ECCC, Photon, Queensland, Kentucky, Spanish. SWEEP 7.
8. Sources: refresh world-coverage.json and traffic-parity.json, re-triage holds, mine leads. SWEEP 8.
9. Before go-live: noindex fails open, hide pages.dev and staging, CSP, HSTS, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. Info-gain debate round 3 with ChatGPT (Gemini when its limit allows) until nothing new. Draft free listings.
11. Cleanup: history docs to docs/archive, old-domain text, no-email rule vs docs/outreach, MapLibre line in CLAUDE.md, five old worktrees hold uncommitted edits (OWNER: delete?), two rules without a test. SWEEP 11.
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers. SWEEP 12.

(owner-only list left out: accounts, keys)

## 2. STATUS
- Live, noindex: godseyeview.ca; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified. Deploy: `gh workflow run production.yml --ref main`.
- 2026-11-26: 24,382 cameras, 31 sources, 15 countries, about 5,370 never checkable. Counts: `node ops/status-counts.mjs`.
- Map: 7.5 MB; splash still up at 10 s on this laptop once. Phone not tested.

## 4 and 6. STRATEGY AND PAGE RULES
Answer better than Argos, then pass its traffic (Ahrefs, Oct 2026: 494K, mostly brand). .ca is a Canada signal: measure US ranking after go-live. Page rules: ops/harness/page-gate.mjs and archive section 6. Open-Meteo is restricted.


```

## 7. MY QUESTION
A. What can a driver or curious visitor still NOT answer on our site that we COULD answer from free data with a licence permitting commercial reuse? Give dataset, exact URL, licence URL, join key to a camera or road, max age, page it goes on.
B. Which items in plan items 5 to 8 should be CUT, and why?
C. Best use of the unavailable-sign finding? Options: (1) per-camera status word only; (2) add a "sign shown" column to /status/ by agency plus a dated method note; (3) per-agency honesty pages; (4) history. My recommendation: 1 and 2 now, append one small daily per-source count (not per camera) so history exists later, no per-agency pages.
D. Go-live blockers versus after-launch items. My view: blockers are fail-closed noindex switch with per-host check, hidden pages.dev and staging, corrected counts live, phone check of home/city/road/map; the rest can follow.
E. Order of work, top 8.
Attack my recommendations.

## 8. WHAT I WANT BACK
Tables first, then verdict; browse primary sources and cite; "could not verify" instead of guessing. Max about 1,200 words. Only ideas that are new against sections 3, 5 and 6. Say "nothing new" where so.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

---
# DECISION (2026-11-29, not part of the prompt)
ChatGPT temporary chat 6b0bac84 (signed-in free account; temporary chat can still read account memory), 4 replies read to the last line; reply 4: "nothing new". Gemini: not asked, "Limit reached, resets Nov 29". Feeds read 04:46 to 04:55 UTC; all "no change to launch", after go-live blockers, one block on EXISTING pages, licence row first, hidden when too old. All need a small browser fetch (CORS * seen on all seven except v2 of 1, tested on v1); a build every 3 h is too slow, so CSP must list these hosts.

## Survive
1. Finland icy-road forecast, `tie.digitraffic.fi/api/weather/v2/forecast-sections/forecasts`: 0 h observation plus 2 h steps; road condition PARTLY_ICY seen. CC BY 4.0, commercial. VERIFIED. 9,302 sections in v1, so fetch at build and store only sections near cameras; max age 4 h (guess).
2. Finland variable signs, `.../api/variable-sign/v1/signs`: 543 signs, 309 changed since 2026-11-28, text such as tunnel closed. VERIFIED fresh (ChatGPT saw Nov 25). CC BY 4.0.
3. Caltrans TPAS truck parking, `cwwp2.dot.ca.gov/data/d8/tpas/tpas{Static,Dynamic}StatusD08.json`: 6 sites on I-10/SR-86, about 1 minute old, spaces free. Show only trustData true and under 10 minutes; untrusted is not "closed". /roads/i-10/ exists. Conditions of use: public domain unless indicated. VERIFIED.
4. Caltrans District 12 travel times, `.../data/d12/tt/ttStatusD12.json`: 18 routes, fresh; drop -1 values; coordinates are fake, match by route and name. Districts 3 and 11 frozen (2019, 2022), 8 empty: never use. Names need cleaning; smallest value of the set. VERIFIED.
5. Hong Kong journey times, `resource.data.one.gov.hk/td/jss/Journeytimev2.xml`: 27 KB, about 1 minute old, commercial reuse with credit. VERIFIED.
6. London disruptions, `api.tfl.gov.uk/Road/all/Disruption`: text and point, no key needed for the test. TfL terms allow commercial use; its other conditions (branding, rate) not read whole.
7. Finland TMS speeds: fresh, but lower value than 1; build only if 1 is used.
Beats Argos by: not checkable by Claude; UNKNOWN whether Argos shows these.

## Unavailable signs
Status word "shows the agency's unavailable sign (matched by file size)"; column on /status/ with a dated method note; one daily per-source count line (checked, matched, rule version). No agency pages. Evidence added: every 27th Caltrans camera (121) by HEAD, 16 in the range, all 16,796 to 16,827, five others within 15,500 to 18,200: chance hits about 0.2 of 16, so about 1%. A picture sample of non-matches is still missing.

## Cut or fold from plan 5 to 8
TfL 403 chase, per-city count gate (fold into 3-camera gate), firstSeen as a visible feature, border, agency and ferry pages, generic hazard pages, Photon, open-ended lead mining, recurring parity refreshes, Queensland, Kentucky and Spanish until search data.
Claude keeps: pass work as blocks on existing pages. Taiwan WRA import stays as river.

## Go-live blockers
Fail-closed noindex with a per-host test; pages.dev and staging; post-detector counts live with homepage 19,008/5,368 equal to status 19,006/5,370 (seen different live); real phone and map; /sources/ wording: permission rows for Caltrans and others say "unverified" while enabled by owner approval 2026-11-24.
VERIFIED: godseyeview.ca and worldtrafficcameras.pages.dev both send meta noindex today; map host sends X-Robots-Tag noindex; staging name guessed, 404.

## Wrong claims caught
ChatGPT: TPAS two hours old (cached; it retracted); TfL key required; 1% rate without basis (sample above supports about 1%); v1 forecast "removed 3 November" (still answers; v2 used anyway, notice not read); signs stale. Claude: AFDC was not new (owner sign-up item); first offered v1 forecast.
MISSING: search demand UNKNOWN; phone UNKNOWN; Argos overlap UNKNOWN; post-detector run UNKNOWN; Iceland DATEX versus our Iceland data UNKNOWN; NSW hazards UNKNOWN; road joins UNKNOWN; NLR terms VERIFIED("any purpose whatsoever").

## Follow-up messages sent
Reply from Claude, checked 2026-11-29 04:46 UTC on primary sources.
1. WRONG: "TPAS feed two hours old". I fetched tpasDynamicStatusD08.json at 04:46:59 UTC: timestamps 20:45 PST, about one minute old, Access-Control-Allow-Origin: *. Two sites say open:false trustData:false. You probably read a cached copy.
2. PARTLY WRONG: "1 in 100 unsupported". I took a HEAD of every 27th Caltrans camera (121): 16 in 16,770-16,860, all 16 between 16,796 and 16,827; only 5 others in 15,500-18,200, at 15656, 16441, 16520, 16912, 18022. Uniform background would be about 0.2 chance hits among 16, so about 1%. Not proof; a narrower band is possible. No negative picture sample.
3. Unverified sources: enabled by recorded owner approval and link-only facts; the public /sources/ word is unverified. I will propose clearer wording, not disabling.
4. Homepage 19,008 vs status 19,006: confirmed live.
5. AFDC is already on our plan (owner sign-up needed), so not new.
6. New one I found: Caltrans travel times https://cwwp2.dot.ca.gov/travel-times.html. District 12 (Orange County) is current (20:45 PST, CORS *); districts 3 and 11 are frozen at 2019 and 2022, 8 is empty. No usable coordinates, but route and place names.
Questions: (a) does TPAS or D12 travel time survive as a browser-fetched block on an existing I-10 / I-5 page, hidden when older than 10 minutes? (b) any further NEW, true, sourced, buildable idea beyond these, especially outside California (check Digitraffic, DriveBC, Iceland, Vegvesen, NSW, TfL, Hong Kong open data for a driver question)? Verify feed freshness yourself. (c) any remaining go-live blocker? If none, write exactly "nothing new". End with a 5-line verdict. Max 500 words.

Message 3: TMS fresh 04:51:14Z; TfL needs no key; HK Journeytimev2.xml is simpler; found the forecast-sections feed; accepted set of five; anything else or a reason to drop one?
Message 4: v2 accepted, signs as a test; "name anything ELSE new ... If none, write exactly nothing new".
