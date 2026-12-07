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
