# CLAUDE.md lines replaced 2026-12-07 (trim for the design-before-data rule)

- Design before data (owner 12-07): for every page, layer or block, name the visitor's question and the answer they grasp in 3 s. Pick the clearest truthful form (map, card, chart, timeline, table); never copy the source's row shape.
Read first, never re-research a built/blocked row without new evidence: `data/gap-candidates.json` (THE tracker of every layer/source; add a row before building; check the site against it before go-live), `data/world-coverage.json` (cameras per country), `docs/chatgpt-prompts/` (decisions).
- First screen shows the product: real agency pictures (LiveWall) or real-data map, the main action, one short line of copy. No text walls, no stock filler.
- Stack: Astro static `site/`, Cloudflare Pages, GEV iframe at /map/, JSON in `data/`, Node 22+ (GEV 24). Pre-commit runs site tests (~10 min). Deploy: `gh workflow run production.yml --ref main`. Dates ISO UTC; site name only in site/src/config.mjs.
(fragment) Before building a page or block, one line "Beats Argos by: ..." with a provable user advantage; else do not build it.
(fragment) never copy the source's row shape
(fragment)  OpenSky OFF until written commercial permission; TeleGeography never ships or is reachable.
(fragment)  (US federal = public domain; NASA/NOAA/USGS open data). "No licence on this page" alone is not proof: search the parent policy, else email.
(replaced by GEV way rule) - GEV first: read gev/src/ui or gev/docs before a style change (gate `ops/harness/gev-first.mjs`).
(replaced by GEV way rule) - Design before data (owner 12-07): for any page, layer or block, name the visitor's question and the answer they grasp in 3 s. Pick the clearest truthful form (map, card, chart, table); not the source's row shape. Explain units, thresholds, date, limits plainly. Answer + next action first; detail under "See all". Check at 390 px, revise until a stranger gets it; judgment, not a gate.
(fragment) - Before/after screenshots (phone + desktop) per template change; a fresh critic told "REJECT if you would not want this" must PASS; machine tests prove rules, not quality.
(fragment)  (owner words, evidence, GAP CHECK); read it all; verify; log PROMPT:/MISSING: in plan.md section 9.
(fragment)  Read the matching gev/src/ui/styles file, name it, and build with
(fragment) - Layer history: JSON snapshot files only (no database), kept 7 days, older auto-deleted on every write.
(fragment) - Motion only from real pictures/data, limited (on screen, few rounds, data saver off), with a pause.
(replaced by GodsView Plus way, owner 12-07) - GEV way (HARDEST, owner 12-07): before any visible block ask "how would the GEV repo do it?" Read the matching gev/src/ui/styles file, name it, build with site/src/styles/terminal.css classes (.panel, .tiles, [data-status], .road-chips). No GEV match: say so, same classes. Before commit: 390 px screenshot beside the GEV original; critic asks "same product?" (gate ops/harness/gev-first.mjs).
(replaced after recording pass) - GodsView Plus way (HARDEST, owner 12-07): every layer is a switch on a live glowing 3D globe; tap a dot = card (what, where, when checked, source, nearby cameras). Copy only what docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md SAW in GodsView AI; never guess: unseen = UNVERIFIED, look first. Ideas only, never their code/icons/colours/text; licences win; pages keep a text summary.
(shortened) - Design before data: name the visitor's question and the answer they get in 3 s; pick the clearest truthful form, not the source's row shape. Plain units, date, limits. Answer + next action first; rest under "See all". Judgment, not a gate.
(trimmed)  (it opened a checkout 12-07)
(trimmed) - Rival audits: record motion (frames/GIF), not only stills;
(trimmed) tap empty map = something useful.
(trimmed) - Videos: upload only after `node ops/harness/video-gate.mjs --post` passes. (still enforced by ops/harness/video-gate.mjs)
12-07 trimmed: A trusted, beautiful, free road-camera atlas with world layers and a 3D globe. Win on user value, not volume or keyword tricks. Before building, state the provable visitor advantage ("Beats Argos by: ..." only with evidence).
12-07 trimmed: - Rival audits: record motion (frames/GIF); real clicks only, never bulk-click their page (12-07 it opened a checkout). Ideas only, never their code/icons/colours/text; licences win; pages keep a text summary.
12-07 trimmed: - Every figure from a source, file or command; Argos's map is free with a free account and view limit.


## CLAUDE.md before trim 2026-12-08 (owner: "Trim Claude MD")

# CLAUDE.md: God's Atlas (godsatlas.com)

Read `plan.md` `## Next` first; finish it or record owner + next action. Old versions: `docs/archive/`. Test-checkable rules: `ops/harness/rules.mjs`; corrections: `ops/harness/failures.jsonl` + test.
Read first; never re-research a built/blocked row without new evidence: `data/gap-candidates.json` (THE layer/source tracker; add a row before building), `data/world-coverage.json`, `docs/chatgpt-prompts/` (decisions).

## Goal
A trusted, beautiful, free live-world atlas: every layer on a glowing 3D globe, plus road cameras. Win on user value, not volume or tricks; state "Beats Argos by: ..." with evidence.

## Hard rules
- GodsView Plus way (HARDEST, owner 12-07): every layer = a switch on a live glowing 3D globe with a time card (source, checked N min ago, play if forecast); tap a dot = card (picture if licensed, what, where, when, source, nearby cameras); tap empty map = useful. Copy only what docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md SAW; unseen = UNVERIFIED, look first.
- Rival audits: record motion (frames/GIF); real clicks only, never bulk-click their page (12-07 it opened a checkout). Ideas only, never their code/icons/colours/text; licences win; pages keep a text summary.
- `gev/` immutable: never edit/patch/rename/reformat; Never weaken GEV security or strip proxy headers. A hidden button is not a disabled feature.
- Brand: God's Atlas (owner 2026-12-06). MIT covers GEV code, not its name or logo: never present as God's Eye View; credit it only as "built on the open-source God's Eye View".
- Licences: every source has a row in `data/source-permissions.json` quoting its terms; paid/non-commercial/no-reuse/permission-needed/unknown commercial use = OFF. Public is not licensed. Permission emails: data/permission-requests.json; a written yes ships once its row quotes it. OpenSky OFF until written yes; TeleGeography never ships.
- OFF needs proof: before switching a source OFF, quote the sentence that restricts it + URL in statusReason, after reading the page AND its publisher's data policy (US federal = public domain). No licence on a page is not proof: search the parent policy, else email. Test: tests/licensing/off-needs-proof.test.mjs.
- Agency `<img>` only when `sources.json` image_display is allowed (owner-approvals.json pictureDisplay); straight from the agency, never proxy/cache/store; obey rate limits.
- Argos: copy ideas, page types, fields, UX; never prose, code, images, logos, brand. Real-browser looks at argosatlas.com OK (owner 12-07; its robots.txt allows browsers); stop on 403/bot checks.
- Layer history: JSON snapshots only (no database), 7 days, auto-deleted on write. No site backend or mass page generation. Index curated pages only; regions need 3+ cameras and unique value.
- Noindex until a fresh ChatGPT GO and Mike says "go live" in chat; never on silence.
- Secrets never committed; `.env` ignored, `.env.example` current; keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- Never replace a good health.json with empty/partial data; a 200 proves nothing (check type/body).

## Page standard (not lazy)
- Phone first: check 390 px and desktop; no overflow; 44 px targets; keyboard focus; reduced motion respected.
- First screen shows the product (real pictures or real-data map), the main action, one short line. No text walls or stock filler.
- Motion only from real pictures/data, limited, with a pause.
- Design before data: name the visitor's question and the 3-second answer first, never the source's row shape; detail under "See all".
- Sans-serif; monospace only for labels, IDs, times, numbers. Missing = "Unknown".

## SEO standard
- One search intent per page type: home = free cameras + all layers; country/region/city = local cameras; road/pass = that road; layer pages = that layer; /map/ = exploration. No near-duplicates.
- Each indexable page: unique title (~60 chars), one H1, factual meta (~155), canonical, real image alt; plain crawlable links; parent > child > nearby links, natural anchors.
- JSON-LD only what is visible: WebSite on home, BreadcrumbList. No FAQPage.
- External links rel="nofollow noopener" (owner 12-07; tests/nofollow.test.mjs).

## Facts and wording
- Every figure from a source, file or command.
- Say "answered our check at [time]", never "working" or "live" from HTTP alone.
- Never promise "free forever"; "No paid plan is currently offered" while true.

## Review loop
- Phone + desktop screenshots per template change; fresh critic must PASS; tests prove rules, not quality.
- Plan-changing decisions: ChatGPT packet `docs/chatgpt-prompts/YYYY-MM-DD-slug.md` (TEMPLATE.md); read all; verify.
- Tasks (HARD, owner 12-07): one background job max; no second task to wait on or poll it.
- One plan: tasks in plan.md; no new .md except packets and docs/archive/. plan.md <= 4 KB, this file <= 5 KB, lines <= 400 chars.
- Stack: Astro static `site/`, Cloudflare Pages, GEV at /map/, JSON in `data/`, Node 22+. Deploy: `gh workflow run production.yml --ref main`. Dates ISO UTC; site name only in site/src/config.mjs.
