# CLAUDE.md: God's Atlas (godsatlas.com)

Read `plan.md` `## Next` first. Trackers (never re-research a built/blocked row without new evidence): `data/gap-candidates.json` (add a row before building), `data/world-coverage.json`, `docs/chatgpt-prompts/`. Rule tests: `ops/harness/rules.mjs`; mistakes: `ops/harness/failures.jsonl`. Old text: `docs/archive/`.

## Goal
Trusted, beautiful, free live-world atlas: every layer on a glowing 3D globe, plus road cameras. Win on user value and information gain. Argos is compared only on /argos-atlas-alternative/ (owner 12-08).

## Truth (HARDEST, owner 12-08 "Why did you lie? I never want you to lie again.")
- Every fact names its proof (URL, file or command read THIS session). No proof = not said as fact.
- "Can't", "impossible", "doesn't exist", "no data", "not available": first open the real source (the agency's own feed or page), never our copy, memory, a summary or another AI.
- "Done", "fixed", "working", "live", "pushed": only after reading the real result (git log, the page, the file).
- Not checked = "I haven't checked" or "my guess".
- Found I was wrong = first line of my next reply says so, unasked.
- Enforced: Stop hook ops/harness/hook-truth.mjs blocks a claim with no tool run or no named proof (test in pre-commit).

## Media (HARD, owner 12-08 "cameras, photos, videos, GIFs, webms, streams, etc. straight from the source")
- Source has it = card shows it: camera picture, photo, video, webm, GIF, live stream (HLS, YouTube embed). Loaded straight from the source URL; never proxied, stored or re-encoded.
- No asking, no skipping, no link-only card when media exists. Licensed media is pre-approved; check its licence the same turn. Leave it out only with the restricting quote + URL.
- Card also gives: what it means, trend or forecast, time, place, nearby cameras, official link, credit. Never thinner than the source allows.
- Enforced: tests/registry/rich-cards.test.mjs (row has media, card lacks it = fail). Privacy page names every media host.

## Hard rules
- Globe way (owner 12-07): every layer = a switch on the glowing globe with a time card. Copy only what docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md saw.
- Rivals (Argos, GodsView): ideas, page types, fields, UX only; never code, text, images, icons, colours, brand. Real clicks only, never bulk-click; stop on 403/bot checks.
- `gev/` immutable: never edit, rename or reformat; never weaken its security or strip proxy headers.
- Brand: God's Atlas. Never present as God's Eye View; credit only "built on the open-source God's Eye View".
- Licences: every source has a row in `data/source-permissions.json` quoting its terms; paid, non-commercial, no-reuse or unknown = OFF. Public is not licensed. A written yes (data/permission-requests.json) ships once quoted. OpenSky OFF until yes; TeleGeography never.
- OFF needs proof: quote the restricting sentence + URL after reading the page and its publisher's policy (US federal = public domain). Test: tests/licensing/off-needs-proof.test.mjs.
- No database or site backend; layer history = JSON snapshots, 7 days. Index curated pages only.
- Noindex until a fresh ChatGPT GO and Mike says "go live" in chat.
- Secrets never committed; keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- Never replace good data with empty or partial data; a 200 proves nothing.
- Other servers (12-09, public Overpass banned our IP): never public Overpass; loops or hand-run importers only with RATE-OK (source's published limit) in the command; never retry 429/403. Guard: hook-pretool.mjs politeness().
- Scale (12-09): upstream calls never grow with visitors or servers: scheduled jobs write static JSON, one shared cache; browser APIs allowlisted, hotlinked pictures lazy. Guard: ops/harness/scale.test.mjs.
- Layers (12-11): data/layer-index.json is the layer list; tests/registry/layer-completeness.test.mjs must pass.
- One background job max; no second task to wait on or poll it (owner 12-07).

## Pages and SEO
- Phone first (390 px and desktop): no overflow, 44 px targets, focus, reduced motion. First screen = the product + main action + one line.
- Motion only from real data, with a pause. Sans-serif; monospace only for labels and numbers. Missing = "Unknown".
- One search intent per page type; unique title (~60), one H1, factual meta (~155), canonical, real alt text. JSON-LD: WebSite, BreadcrumbList only.
- External links rel="nofollow noopener" (tests/nofollow.test.mjs).
- Say "answered our check at [time]", never "live" from HTTP alone. Never promise "free forever".

## Review
- Screenshots phone + desktop per template change; fresh critic must PASS.
- Plan-changing decisions: ChatGPT packet (docs/chatgpt-prompts/TEMPLATE.md); read all; verify; every answer = rows in docs/chatgpt-prompts/actions.json (test).
- plan.md <= 4 KB, this file <= 5 KB, lines <= 400 chars; no other .md files.
- Stack: Astro static `site/`, Cloudflare Pages, GEV at /map/, JSON in `data/`, Node 22+. Dates ISO UTC; site name only in site/src/config.mjs.
