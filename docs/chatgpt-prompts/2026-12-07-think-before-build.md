# ChatGPT packet: think before we build (data design) - 2026-12-07

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, typos kept, 2026-12-07)
> "I don't understand these tables. How is God's View AI and Argos Atlas showing these tables? How do we force us to think about the design of any data we show before we do it? That is enforced as a hard rule in Claude MD to be maximum helpfulness, maximum prettiness, maximum visuals. Improve this prompt."

Then, after Claude proposed a hard rule with a pre-commit check that blocks tables:
> "It doesn't need to have restrictions. I just want you to actually think before you build. Give ChatGPT the prompt and a Claude MD, and the prompt that it needs to know, the massive prompt for where we're at. Improve this prompt."

Earlier owner words that set the bar (same project):
> "crush Argos Atlas" ; "home page shows every layer, one GIF each" ; "You're being lazy. We need to have hard rules in Claude MD."

## 2. GOAL AND WHO IT SERVES
God's Atlas (godsatlas.com) is a free atlas of official live road cameras plus world data layers (weather, quakes, fires, space, ships, planes) on a 3D globe. Competitors: argosatlas.com (we may not browse it: robots.txt), godsviewai.com, godseyeview.space. The site will earn from ads and search traffic, so every page must be the most helpful answer to a real visitor question, inside Google's helpful-content rules. The owner is a solo non-coder; an AI coding agent (Claude Code) writes all code. Claude builds fast and data-first; the owner wants it to think like a product designer first.

## 3. SITUATION (facts, each with its source)
- Stack: Astro static site in `site/`, Cloudflare Pages. The globe is the open-source God's Eye View (GEV), embedded at /map/ and hosted at live.godsatlas.com; `gev/` is immutable (we may not edit it). Source: CLAUDE.md below.
- Layer topic pages `/layers/<topic>/` (weather, hazards, space, sky, sea, ...) are built from `site/src/pages/layers/[silo].astro`: H1, one lead line, chips "Open on the globe: <layer>", a notice, then one panel per data "part": H2 title, one note line, then a TABLE (sticky header, scroll box 34rem; on phones each cell gets its column label), "and N more, on the globe", and a "Data time ... Source: ..." line. Every panel is a table. Source: the template (section 6).
- Data comes from `ops/importers/layers.mjs` (one request per source, every 3 hours) into `data/conditions/layers.json`; tables are defined in `site/src/lib/layer-pages.mjs`.
- 2026-12-07 Claude added two new tables after written licence permission: (a) EMSC "Earthquakes people reported feeling, past 7 days" (felt reports count, magnitude, region in CAPS from EMSC, time UTC, road cameras within 100 km); (b) "US drought, share of land by class": rows = week x area (All US / Lower 48), columns D0+, D1+, D2+, D3+, D4 as % of land. The owner looked at them and does not understand them. They are NOT committed yet.
- Existing tables on the same pages: USGS quakes past day (magnitude, where, when, felt reports, road cameras), US weather alerts (alert type, count, states), Canada alerts, Canada air quality index, wind model run, US wildfires (name, county, acres, % contained, updated, cameras), satellite heat detections by sensor, aurora forecast (hemisphere, highest chance, 1-degree squares at 50%+, reaches latitude, forecast time), space stations orbits, launches, trains, ships, flights, dams/data centers by operator.
- How GEV (the globe) shows the same data: never as tables. Markers, coloured dots sized by value, shaded areas, a side panel with a small card per item on tap, a layer list with one-line descriptions. Source: gev/src/ui (read earlier in this project).
- Argos Atlas: unknown in detail (robots.txt forbids our crawler). From public descriptions: a map-first product with a free account and view limit. Treat any claim about Argos as UNVERIFIED.
- godsviewai.com: not checked in this packet.
- Home page already has topic chips and 4 cards per topic with a Globe link; owner wanted "one GIF each" per layer; a recorder works but most layers failed a 300 px phone-size quality check (quakes 3 of 71 dots drawn, wind hazy, satellites look like stars), so card pictures are on hold.
- Production deploys are held by the owner; site is noindex until owner says go live.

## 4. CONSTRAINTS AND CURRENT RULES (the full project CLAUDE.md, verbatim)
```
# CLAUDE.md: God's Atlas (godsatlas.com)

Read `plan.md` `## Next` first; finish it or record owner + next action. Old versions: `docs/archive/`. Test-checkable rules: `ops/harness/rules.mjs`; corrections: `ops/harness/failures.jsonl` + test.
Read first, never re-research a built/blocked row without new evidence: `data/gap-candidates.json` (THE tracker of every layer/source; add a row before building; check the site against it before go-live), `data/world-coverage.json` (cameras per country), `docs/chatgpt-prompts/` (decisions).

## Goal
A trusted, beautiful, free road-camera atlas with world layers and a 3D globe. Win on user value, not volume or keyword tricks. Before building a page or block, one line "Beats Argos by: ..." with a provable user advantage; else do not build it.

## Hard rules
- `gev/` immutable: never edit/patch/rename/reformat; Never weaken GEV security or strip proxy headers. A hidden button is not a disabled feature.
- Brand: God's Atlas (owner 2026-12-06). MIT covers GEV code, not its name or logo: never present as God's Eye View; credit it only as "built on the open-source God's Eye View".
- Licences: every source has a row in `data/source-permissions.json` quoting its terms; paid/non-commercial/no-reuse/permission-needed/unknown commercial use = OFF. Public is not licensed. Permission emails: data/permission-requests.json; a written yes ships once its row quotes it. OpenSky OFF until written commercial permission; TeleGeography never ships or is reachable.
- OFF needs proof (owner 12-07): before switching a source OFF, quote the sentence that restricts it + URL in statusReason, after reading the page AND its publisher's data policy (US federal = public domain; NASA/NOAA/USGS open data). "No licence on this page" alone is not proof: search the parent policy, else email. Test: tests/licensing/off-needs-proof.test.mjs.
- Agency `<img>` only when `sources.json` image_display is allowed (owner-approvals.json pictureDisplay); straight from the agency, never proxy/cache/store; obey rate limits.
- Argos: copy ideas, page types, fields, UX; never prose, code, images, logos, brand. Never browse argosatlas.com (robots.txt); obey robots.txt, stop on 403/bot checks.
- Layer history: JSON snapshot files only (no database), kept 7 days, older deleted automatically on every write (owner 12-06). No site backend or mass page generation. Index curated pages only; regions need 3+ cameras and unique value.
- Noindex until a fresh ChatGPT GO and Mike says "go live" in chat; never on silence.
- Secrets never committed; `.env` ignored, `.env.example` current; keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- Never replace a good health.json with empty/partial data; a 200 proves nothing (check type/body).
- Videos: upload only after `node ops/harness/video-gate.mjs --post` passes.

## Page standard (not lazy)
- Phone first: check 390 px and desktop; no overflow; 44 px targets; keyboard focus; reduced motion respected.
- First screen shows the product: real agency pictures (LiveWall) or real-data map, the main action, one short line of copy. No text walls, no stock filler.
- Motion only from real pictures/data, limited (on screen, few rounds, data saver off), with a pause.
- Sans-serif text; monospace only for labels, IDs, times, numbers. Cards over long lists.
- Task first: short intro, scannable labels, agency link, place, check result and time; missing = "Unknown".

## SEO standard
- One search intent per page type: home = free cameras + all layers; country/region/city = local cameras; road/pass = that road; layer pages = that layer; /map/ = exploration. No near-duplicates.
- Each indexable page: unique title (~60 chars), one H1, factual meta (~155), canonical, real image alt; plain crawlable links; parent > child > nearby links, natural anchors.
- JSON-LD only what is visible: WebSite on home, BreadcrumbList. No FAQPage.

## Facts and wording
- Every figure from a source, file or command; Argos's map is free with a free account and view limit.
- Say "answered our check at [time]", never "working" or "live" from HTTP alone; image time differs from check time.
- Never promise "free forever"; "No paid plan is currently offered" while true.

## Review loop
- GEV first: read gev/src/ui or gev/docs before a style change (gate `ops/harness/gev-first.mjs`).
- Before/after screenshots (phone + desktop) per template change; a fresh critic told "REJECT if you would not want this" must PASS; machine tests prove rules, not quality.
- Plan-changing decisions: ChatGPT packet `docs/chatgpt-prompts/YYYY-MM-DD-slug.md` from TEMPLATE.md (owner words, evidence, GAP CHECK); read it all; verify; log PROMPT:/MISSING: in plan.md section 9.
- One plan: tasks in plan.md; no new .md except packets and docs/archive/. plan.md <= 4 KB, this file <= 5 KB, lines <= 400 chars.
- Stack: Astro static `site/`, Cloudflare Pages, GEV iframe at /map/, JSON in `data/`, Node 22+ (GEV 24). Pre-commit runs site tests (~10 min). Deploy: `gh workflow run production.yml --ref main`. Dates ISO UTC; site name only in site/src/config.mjs.
```
Owner's global rules that touch this (verbatim excerpt from ~/.claude/CLAUDE.md):
```
## Taste before production (HARD, owner 2026-12-05, ChatGPT root-cause review)
- Any visual or creative output (video, page, image, example): Claude itself makes the real result first (real input + real tool output), looks at it at phone size, and a fresh critic told "brutal viewer, REJECT if you would not want this" passes it before any recording, batch or build.
- Never delegate creative choices (example, photo, layout, wording) to sub-agents; they only execute an approved storyboard. Machine checks prove rules, never quality: a machine PASS never overrides a creative FAIL.
## Websites: money first, inside the rules
- Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review. Fail one = do not build, or delete.
```
Size limit: project CLAUDE.md must stay under 5 KB (it is at ~5.1 KB now), so any new rule must be short and replace or merge weaker lines.

## 5. WHAT CLAUDE ALREADY DID AND WHY (including what failed)
- Built the two tables because the data was newly licensed and the existing page pattern is "one table per source". It checked: real data, phone width no overflow, credits. It did NOT ask "what question does a visitor have and what is the fastest visual answer". That is the failure the owner is pointing at.
- Proposed rule (owner rejected the enforcement part, kept the spirit): a 5-line "design card" before any block: (1) who + the one question, (2) answer in 3 seconds, visual first, table only as "see all", (3) how GEV shows it + "Beats Argos by", (4) plain words, no codes like D0-D4 without labels, (5) phone screenshot + brutal critic PASS. Plus a pre-commit check. Owner: no restrictions, just think.
- Claude's own ideas for the two blocks: drought = a US map coloured by drought class + one line ("About 1 in 3 of US land is in drought this week, down from last week"), table under "See all"; felt quakes = cards with a map dot and "355 people felt it", no raw table first. Static site constraint: any map must be a pre-rendered image/SVG or a link into the globe; no heavy JS map per page.

## 6. EXACT EVIDENCE
Topic page template (site/src/pages/layers/[silo].astro, key part):
```
{tables.map((t) => (
  <section class="panel" data-layer={t.id}>
    <h2 id={t.id}>{t.title}</h2>
    <p>{t.note}{t.link && <> <a href={t.link.href}>{t.link.text}</a></>}</p>
    <div class="scroll"><table class="stack"><thead>...{t.head}...</thead><tbody>...{t.rows}...</tbody></table></div>
    {t.more > 0 && <p class="meta">and {t.more} more, on the globe.</p>}
    <p class="meta">Data time ... UTC. Rebuilt about every three hours. Source: {t.credit}.</p>
  </section>
))}
```
Drought table as rendered today:
```
WEEK FROM   AREA             D0+    D1+    D2+    D3+   D4
2026-12-01  All US           48.9%  31.6%  14.8%  6.8%  2.4%
2026-12-01  Lower 48 states  58.1%  37.8%  17.8%  8.2%  2.9%
2026-11-24  All US           53.9%  33.6%  16.7%  7.7%  2.1%
2026-11-24  Lower 48 states  64.2%  40.2%  20.0%  9.2%  2.6%
```
Felt-quake table as rendered today:
```
FELT REPORTS  MAGNITUDE  WHERE                         WHEN                  ROAD CAMERAS
355           5.4        CENTRAL TURKEY                2026-12-03 12:01 UTC  none listed
339           2.6        CROATIA                       2026-12-03 16:13 UTC  none listed
231           4.0        SANTA MONICA BAY, CALIFORNIA  2026-12-03 20:05 UTC  1,028 within 100 km
```
Data available per source (what we could draw): drought = weekly % of land per class for US and states, plus the official weekly map image/GeoJSON from droughtmonitor.unl.edu; felt quakes = lat, lon, magnitude, region, time, number of felt reports.

## 7. MY QUESTIONS (attack my recommendation)
A. Rewrite the rule. Write the short CLAUDE.md text (max ~600 bytes) that makes an AI coding agent actually THINK like a product designer before it builds any data block, page or layer, with no mechanical gate. My draft is the 5-line design card in section 5 minus the pre-commit check. Make it sharper, shorter, and harder to fake. Say which existing CLAUDE.md lines it should replace or merge with to stay under 5 KB.
B. Write the "thinking prompt" the agent should run through (in its head or in the commit message) before building: the exact questions, in order, that a top product designer for a map/data site would ask. Max 8 questions.
C. Apply it to the two blocks: what should a visitor see for (1) US drought and (2) felt earthquakes on a static, phone-first page? Give layout, the one-line headline answer, the visual, what goes under "see all", and wording. Is a table ever right here?
D. Apply it to the whole /layers/<topic>/ page pattern: should every panel be a table? What should the page look like instead (for a phone visitor arriving from Google for "earthquakes today" or "is there drought near me")? Keep it buildable as a static Astro site plus links into the globe.
E. What do map-first data products that people love (e.g. Windy, USGS Latest Earthquakes, FlightRadar24, drought.gov) do on these exact data types that we should copy as ideas (not code/images)? Mark anything you are not sure of as UNVERIFIED.

## 8. WHAT I WANT BACK
1. Restatement (3 lines). 2. GAP CHECK. 3. Answers A to E, each starting with the deliverable (rule text, question list, layouts), then reasons. Plain words; no jargon without a gloss. "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
