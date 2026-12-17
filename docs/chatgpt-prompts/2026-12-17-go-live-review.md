# Packet 2026-12-17: go-live (indexing) review, GO / NO-GO, for godsatlas.com

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, copied, typos kept)
> 2026-12-16 (relayed by the agent that ordered this packet; NOT found in plan.md or docs/archive by grep this session, so treat the exact wording as UNVERIFIED): "do index tonight"
> plan.md:19 (agent's plan, recording the rule): "6 go-live packet for ChatGPT (TEMPLATE.md, engine rule pasted); noindex stays until owner says \"go live\"."
> plan.md:81: "8. OWNER before go-live: test mail to the contact address; Search Console; say \"go live\". IAEA wants the nuclear page link."
> Earlier go-live round, 2026-12-10 (docs/archive/2026-12-10-go-live-review.md:7-9):
> "I don't want anything missed in Plan MD. Build all the shit. I want to wake up in 8 hours with the final decision from you and ChatGPT that you have done everything that you can and there's nothing left to do except go live. No fucking around."
> "I'm worried we have so many things still missing and important in this situation that you know of but haven't brought up or assessed yet"
> "We're not spending any more money."

## 2. GOAL AND WHO IT SERVES
godsatlas.com (God's Atlas) puts an open-source 3D world-data engine on the web, free, with a page per data layer (earthquakes, hazards, road cameras, etc.) (project CLAUDE.md line 3). The money goal: as many helpful, licensed, truthful pages as possible that earn later, inside Google's rules; a penalised site earns $0. Readers: people looking for live hazards, cameras and world data on phone and desktop. Going live = removing noindex, publishing the sitemap, Search Console on day 1.

## 3. SITUATION (facts, each with its source)
Live now
- Every page serves `<meta name="robots" content="noindex,nofollow" />` (curl https://godsatlas.com/, 2026-12-17). Live sitemap.xml is an empty `<urlset>` (curl, same time). Live robots.txt is `User-agent: * / Allow: /` (curl). Note: production.yml:4 comment says hidden mode means "robots.txt Disallow"; live robots is Allow. Allow is what lets Google see the noindex, but the comment and the live file disagree (UNRESOLVED which is intended).
- Mechanism: repository variable LAUNCH; site is hidden unless LAUNCH is exactly `live` (.github/workflows/production.yml:4-5, :60-62, :159-166 via ops/deploy/noindex-copy.mjs and ops/harness/deploy-noindex.mjs). `gh variable list` shows only HEALTH_BASE_URL, so LAUNCH is unset (2026-12-17). Build-side check: site/tests/seo-launch.test.mjs (with PUBLIC_NOINDEX unset, robots lets crawlers in; no noindex page in the sitemap, :46, :70).
- Built pages: 245 (docs/verifications/4279190.md, `npm run build`). Page types live: home, /map/ (the engine), layer pages on one shared template [layer].astro (earthquake page is the accepted template, plan.md:36), hazards hub, city pages (e.g. /cameras/canada/british-columbia/vancouver/), /sources/, /privacy/, /about/ (commit 199898e, 4279190).
- Last production deploys: 49998425007 success (b6a24b4, 07:11 UTC); 50009061360 in progress at 08:20 UTC for 4f9a69c (gh run list). Last push checks for 4279190: tests 50008273120, site 50008272874, immutability 50008272900, all success.
- Tests (docs/verifications/4279190.md): site 427/427 pass; licensing 79/79; page gate OK, no orphans; exactly one search box on home; no DriveBC `<img>` in any built page; no engine (gev/) edits.
- Licences (data/source-permissions.json, 391 rows, counted 2026-12-17): commercialStatus allowed_per_doc 218, allowed_per_owner 155, restricted 18; enabled true 371 / false 20. imagePermission (may we show their pictures): unverified 355, restricted 23, allowed 13.
- Pictures: DriveBC pictures removed (link only) because gov.bc.ca copyright says it "may not be reproduced or redistributed without the prior written permission" (plan.md:38). Esri imagery still replaced by an OpenStreetMap still, credited "Map © OpenStreetMap contributors" (4279190.md). OSM imagePermission stays "unverified" until the owner approves it (plan.md:26).
- Still showing pictures with imagePermission "unverified": maryland-chart, medellin-simm, taiwan-wra, ontario-511 (plan.md:27). DriveBC links go to the raw .jpg, not a camera page (plan.md:27).

Open items (plan.md)
- Owner security steps: split Cloudflare token, server host key, deploy user instead of root (plan.md:75). Audit #48: deploy SSHes as root and trusts the host key fetched the same run (docs/verifications/audit-2026-12-17.md:240-241).
- npm audit in site/: was 8 (1 critical astro 5.18.1, 3 high); astro upgraded to 7.5.2 in commit 569cf26 -> 0 critical, 0 high, 4 moderate (css-what). Fresh verifier PASS: docs/verifications/569cf26.md.
- CSP allows 'unsafe-inline' scripts (audit:110-112, :260).
- Taiwan WRA importer optional, failing (ECONNRESET); re-check by 2026-12-24 else drop its pages (plan.md:32).
- NWS per-city forecasts fail our own "forecast old" rule (plan.md:33-34).
- iOS Safari loses glass blur (-webkit-backdrop-filter stripped) (plan.md:29).
- Budget: hand deploy 12.5 min vs 10 min budget; another took 25 min (plan.md:30, :33).
- Earthquake template cosmetic items: desktop empty right half, phone breadcrumb cut, leftover "Show the live globe here" panel, long related-button label; click-through of every link and search NOT yet run (plan.md:36).
- Deep audit 12-17: 84 findings, backlog (plan.md:21).
- Owner-only before go-live: test mail to contact address, Search Console, the words "go live" (plan.md:81).

## 4. CONSTRAINTS (hard rules, pasted verbatim from CLAUDE.md)
1. Do what the engine does: its layers, entries, fetching, caching, throttling. Ours only where it has none, or measured better (`data/engine-deviations.json`). An engine way past a limit goes first, the day it is found.
   Engine fault (route down, key refused, layer blank, licence gap): STOP that work, write it in EDGE-CASES.md, tell Mike; no workaround first (owner 12-13).
3. Licences: every source has a `data/source-permissions.json` row quoting its terms; read the newest row before calling anything closed. Check `data/permission-requests.json` (agency emails, trash included) before calling a licence unknown. Before any agency email, walk the page they will open, phone + desktop.
   Before coverage or source research, read data/world-coverage.json (blocked sources stay blocked). On another site, never bulk-click its elements (12-07 a script opened a rival's checkout).
5. Noindex until a fresh ChatGPT GO and Mike says "go live".
9. HARD RULE (owner 12-16): we are God's Atlas. No page or map ever shows "God's Eye" (SPEC S28; guards: site spec-guards test, map-smoke on every deploy and engine update).
10. HARD RULE (owner 12-16): never block an engine update. Only "won't build or start" holds it. Name, logo, licence, test and browser problems ship, turn the run red, and Claude fixes them (or switches that one source off) the same day.
11. HARD RULE (owner 12-16): "anything that doesn't look like the engine is most likely wrong." "Only if we can do better, but that is literally a worst case scenario." Engine first: copy engine tokens and parts (DESIGN.md sections 2-3, file:line), never invent; deviation only with measured proof, recorded in DESIGN.md 2b Deviations (guard engine-tokens test).
    Critics and ChatGPT judge match-to-engine and function, never choose a look. Every design prompt pastes DESIGN.md section 2 and says: "propose no colour, font or part that is not in the engine unless you prove it measurably better".

Global owner rule: three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review.

DESIGN PROMPTS: propose no colour, font or part that is not in the engine unless you prove it measurably better.

DESIGN.md section 2 (verbatim):
## 2. Look (engine tokens; file:line in gev/src/ui/styles/)
- Page bg #0a0a0f (foundation.css:7). Text #e8eaed (:41), text-2 rgba(232,234,237,0.5) (:42), dim rgba(232,234,237,0.3) (:43, never for reading text, see 2b). Accent #00d4ff (:32), accent-dim rgba(0,212,255,0.15) (:36), soft accent text #9defff (:38). Menu surface #12121c (:45).
- Glass (panels, header, search, cards over the globe): bg rgba(14,16,22,0.72) (:13), strong rgba(14,16,22,0.8) (:16), well rgba(255,255,255,0.05)/hover 0.09 (:19-20), border rgba(255,255,255,0.1)/hover 0.18 (:21-22), focus border rgba(170,232,255,0.55) + ring 0 0 0 3px rgba(150,225,255,0.14) (:24-25), divider 0.08 (:26), blur 22px saturate(1.6) (:27-28), elevation inset 0 1px 0 rgba(255,255,255,0.12) + 0 10px 30px rgba(0,0,0,0.42), 0 1px 3px rgba(0,0,0,0.3) (:29-31). Focus outline 2px solid text colour, offset 2px (:105-106).
- Status (entity-card.css view-context dots): ok/live #4be3a0 (:1156), loading #36dcff (:1161), attention/stale #ffb547 (:1171), unavailable #ff5c6c (:1181). Status text: error #ff9b8e (panel-surfaces.css:40, status.css:223), warn/last-known #ffd488 (status.css:230, last-known :254). Accent only for actions, links, focus, loading.
- Type: Inter body (foundation.css:47), JetBrains Mono for labels, buttons, badges, numbers, times, coordinates (:46); labels uppercase, letter-spaced (controls.css:10-13 panel-title; status-badge.css:17-19). Engine sizes are 8-10 px; ours are bigger (2b).
- Radii: panel 16 (foundation.css:48), button/field 10 (:49), card 10 (entity-card.css:10), omnibar/search 18 (omnibar-dock.css:59), box badge 8 (status-badge.css:25), pill 999 (status-badge.css:14, chip.css:8). Motion 150/300 ms cubic-bezier(0.4,0,0.2,1) (foundation.css:50,56).
- Heights: header/search 56 (omnibar-dock.css:43), phone tab bar 58 (mobile-shell.css:6), tab bar bg rgba(8,14,22,0.94) + blur 18 (mobile-shell.css:40-42).
- Banned (not in engine): gradients on page backgrounds, neon text, invented colours, stock photos, random camera pictures, empty image boxes, fake live dots.
- Our logo only; never the words "God's Eye" (CLAUDE.md rule 9).

DESIGN.md section 2b (verbatim):
## 2b. Deviations (the only allowed ones; each needs a measured reason)
| What | Engine | Ours | Measured reason |
|---|---|---|---|
| Text size | 8-10 px (status-badge.css:18, controls.css:11, mobile-shell.css:57) | body 16, min 14, timestamps 12; headings H1 30-36, H2 23, card title 17 | WCAG/readability on phone pages; engine has no page headings (it is an app, not pages) |
| Reading-text colour | text-dim 0.3 on #0a0a0f = 2.3:1 | text-2 (0.5 = 4.5:1 on #0a0a0f) or text; dim only for decoration | WCAG 4.5:1 |
| Tap targets | buttons ~1.9rem (action-button.css:115), padding 6px 9px (:17) | min 44x44 | WCAG 2.5.5 / phone thumbs |
| Phone tab bar items | 3 tabs that open panel sheets over the globe, labels 500 10px/1.2 (mobile-shell.css:28-58; mobileShell.js) | same bar (58 px, rgba(8,14,22,0.94), blur 18, text-2 labels, accent current) but 4 links to site sections (Globe, Cameras, Layers, Sources: the section 3 menu names, same as the desktop header; roads live under Cameras, r5 12-17), labels 14 px (r3 12-17 decision) | a page site has no sheets to open; header links are hidden at <=720 px, so without the 4 links phone visitors cannot reach the sections (critic 12-16 #3). 14 px: section 8 hard-fails text under 14; at 390 wide each of 4 columns is 97 px and the longest label fits on one line |
| Breadcrumb | none (one-screen app) | text-2 line above H1, 14 px | engine has no page depth; Google shows it in results (BreadcrumbList) and it is the only way up from a layer page on a phone (critic 12-16 #14) |
| Globe loading stage text | loading status pill (status.css:155-185 #global-loading-status) inside the engine frame | the same pill on our page, showing the current real stage (page, engine, globe drawn, layer data), 14 px | the engine's own pill runs inside the frame and the page cannot see it; 14 px per the text-size row (r3 12-17: segmented bar removed, it was ours) |
| List search box (layer pages) | omnibar search is the only field | field under the list heading, filters the rows | a 41-row or 3,000-row list must be reachable on a phone without scrolling a box (critic 12-16 #11) |
Anything else differing from section 2 is a bug: fix the site, or add a row here with the measurement.

## 5. WHAT I ALREADY DID, DECIDED AND WHY (including what failed)
- 12-10 go-live packet asked the same question; site stayed noindex (docs/archive/2026-12-10-go-live-review.md).
- 12-16/17: rebuilt page types to match the engine look; critic rounds r1-r6 on the earthquake page; r6 passed with no blockers on the live deploy (plan.md:36).
- Verifier FAIL on 35d5a97 (two search boxes on home) fixed in 4279190, then verifier PASS (docs/verifications/4279190.md).
- Removed pictures we may not show (DriveBC), swapped Esri imagery for an OSM still (35d5a97).
- Rule 9 brand scrub: built files contain the banned brand only inside the engine's GitHub credit link URLs; one dataset viewpoint named "God's eye" renamed to "Viewpoint" (docs/verifications/0324e58.md:10-11).
- NOT done: click-through of every link and search; home/hazards/city critic rounds (plan.md:36 "Next page types: home, hazards hub, city"); phone screenshots of the 4279190 home (4279190.md notes).

## 6. EXACT EVIDENCE (pasted, not described)
```
docs/verifications/4279190.md:
Verdict: PASS (no blocker)
- `cd site && npm run build`: OK, 245 pages.
- Site test list from package.json (tap, concurrency 4): 427 tests, 427 pass, 0 fail.
- `node --test tests/licensing/*.test.mjs`: 79 pass, 0 fail.
- `node ops/harness/page-gate.mjs site/dist site/PAGES.md`: PAGE GATE OK (no orphans).
- No `<img src=...drivebc...>` in any dist page (0 files); DriveBC still appears as links (6 pages).
- `git diff 35d5a97~1 4279190 -- gev`: empty, no engine edits.
Notes: og:image:alt text is hard-coded in Base.astro ... OSM row stays "unverified" pending owner approval.
Home road block now has no input; it relies on the header search. Phone layout not screenshotted in this verification.

plan.md:36: TEMPLATE PASS 12-17 (critic r6 on live deploy 07:28 UTC, no blockers; all layer pages share [layer].astro).
Cosmetic: desktop empty right half; phone breadcrumb cut; leftover 'Show the live globe here' panel; long related-button label.
Still to run: click every link + search (critic did screenshots only). Next page types: home, hazards hub, city.

docs/verifications/0324e58.md:7: `npm test` (full list in package.json, includes brand-data.test.mjs): 407 pass, 0 fail.

Link check: run by Claude on the local build of 2026-12-17 (offline: every href="/..." in 245 built pages resolved to a built file): 8,729 internal links, 0 broken; /map/ and /share/ excluded (served by the map server). Recorded in plan.md. Search box clicks not tested.

data/source-permissions.json (391 rows): openstreetmap imagePermission {"status":"unverified","quote":"different rules apply ... a browsable map, a printed map or a static image","url":"https://www.openstreetmap.org/copyright"}
drivebc-government-of-british-columbia imagePermission {"status":"unverified","quote":"","url":""}
esri-world-imagery imagePermission {"status":"restricted","quote":"This layer is not intended to be used to export tiles for offline", ...}

curl https://godsatlas.com/ -> <meta name="robots" content="noindex,nofollow" />
curl https://godsatlas.com/sitemap.xml -> <urlset ...></urlset> (empty)
curl https://godsatlas.com/robots.txt -> User-agent: * / Allow: /
```

## 7. MY QUESTION
Is godsatlas.com ready to be indexed by search engines tonight? Browse https://godsatlas.com yourself (home, /map/, /layers/hazards/, /layers/hazards/earthquake-map/, /cameras/canada/british-columbia/vancouver/, /sources/, /privacy/, /about/) on phone and desktop sizes and attack it: content quality vs Google helpful-content, thin pages, licences/attribution, brand rule, broken things, anything that would get the site penalised. Give GO or NO-GO with the blocker list.

My recommendation (attack it): NO-GO tonight, GO-WITH-CONDITIONS soon. Likely blockers from the facts above:
1. Four sources still show pictures with imagePermission "unverified" (maryland-chart, medellin-simm, taiwan-wra, ontario-511): switch to link-only or prove permission.
2. OSM still on every page's og:image is "unverified" pending owner approval (cheap to settle; OSM's copyright page allows static images with credit).
3. Only the earthquake template has passed a critic; home, hazards hub and city pages have not; full click-through not run.
4. Search Console and a test mail to the contact address are not done (owner steps).
5. Link check figure is unrecorded; I would re-run it and save the output.
Not blockers in my view (fix after): security hardening (root SSH, token split, CSP), Taiwan/NWS importers, iOS blur, deploy budget. Tell me if any of these is actually a launch blocker.

## 8. WHAT I WANT BACK
1. Table first: page | problem | evidence (URL, what you saw, phone or desktop) | fix | blocker before indexing? (yes/no).
2. Then verdict: GO, GO-WITH-CONDITIONS (list them), or NO-GO.
3. Anything in my facts that looks wrong. Write "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## ANSWER (ChatGPT, 2026-12-17 ~08:45 UTC, chat "Launch Readiness Review") + Claude's labels
Verdict: NO-GO tonight; GO-WITH-CONDITIONS after: 4 unverified-image sources link-only or proven; OSM share image licence verified (ODbL/OSMF attribution guidance) or removed; fresh reviews of home, hazards hub, city (several cities); broken-importer layers excluded or disclosed; populated canonical sitemap; no noindex/nofollow in HTML or X-Robots-Tag headers; zero banned brand; contact mail test; Search Console; owner "go live".
Not blockers per ChatGPT: deploy redesign, iOS blur, template cosmetics, deploy time, moderate npm advisories.
Extra asks: 245-page content inventory (thin template pages), per-layer live function, privacy page vs real third-party requests, canonical/redirect crawl.
Labels:
- WRONG: "home claims 29,301 cameras, 95 map layers, every layer drew Nov 30" — live home 2026-12-17 has 0 matches for "29,301" and "95 map layers"; it read a stale cached copy (same failure as the 12-16 review).
- VERIFIED (by its own statement): it fetched only the home page; the other 7 pages were not retrieved, so no page-level findings are its own observations.
- VERIFIED: robots meta is noindex,nofollow (curl); sitemap empty (curl) — expected while hidden.
- UNKNOWN: X-Robots-Tag header (to check with curl -I at launch).
- NOT MATERIAL: "OSM must be owner-approved" is our internal rule, not the licence; both stand.
