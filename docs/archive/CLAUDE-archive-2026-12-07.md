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
