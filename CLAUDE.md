# CLAUDE.md: God's Atlas (godsatlas.com)

Read `plan.md` `## Next` first. Trackers (no re-research of a built/blocked row without new evidence): `data/gap-candidates.json` (add a row before building), `data/world-coverage.json`, `docs/chatgpt-prompts/`. Rule tests: `ops/harness/rules.mjs`; mistakes: `ops/harness/failures.jsonl`. Old text: `docs/archive/`.

## Goal
Trusted, beautiful, free live-world atlas: every layer on a glowing 3D globe, plus road cameras. Win on user value and information gain. Argos is compared only on /argos-atlas-alternative/ (owner 12-08).

## Truth (HARDEST, owner 12-08 "Why did you lie? I never want you to lie again.")
- Every fact names its proof (URL, file or command read THIS session). No proof = not said as fact.
- "Can't", "impossible", "no data": first open the real source (the agency's own feed or page), never our copy, memory, a summary or another AI.
- "Done", "fixed", "working", "live", "pushed": only after reading the real result (git log, page, file).
- Unchecked = "I haven't checked"/"my guess".
- Found I was wrong = first line of my next reply says so, unasked.
- Enforced: Stop hook ops/harness/hook-truth.mjs blocks a claim with no tool run or named proof.

## Media (HARD, owner 12-08 "cameras, photos, videos, GIFs, webms, streams, etc. straight from the source")
- Source has it = card shows it: camera picture, photo, video, webm, GIF, live stream (HLS, YouTube embed). Straight from the source URL; never proxied, stored or re-encoded.
- No asking, skipping or link-only card when media exists. Licensed media is pre-approved (check licence same turn). Leave it out only with the restricting quote + URL.
- Card also gives: meaning, trend or forecast, time, place, nearby cameras, official link, credit. Never thinner than the source.
- Enforced: tests/registry/rich-cards.test.mjs. Privacy page names every media host.

## Hard rules
- Globe way (owner 12-07): every layer = a globe switch with a time card. Copy only what docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md saw.
- Rivals (Argos, GodsView): ideas, page types, fields, UX only; never code, text, images, icons, colours, brand. Real clicks, never bulk; stop on 403/bot checks.
- `gev/` immutable: never edit, rename or reformat; never weaken its security or strip proxy headers.
- Brand: God's Atlas. Never present as God's Eye View; credit only "built on the open-source God's Eye View".
- Licences: every source has a `data/source-permissions.json` row quoting its terms; paid, non-commercial, no-reuse or unknown = OFF. Public is not licensed. A written yes (data/permission-requests.json) ships once quoted. OpenSky OFF until yes; TeleGeography never.
- OFF needs proof: quote the restricting sentence + URL after reading the page and publisher policy (US federal = public domain). Test: tests/licensing/off-needs-proof.test.mjs.
- No database or site backend; layer history = JSON snapshots, 7 days. Index curated pages only.
- Noindex until a fresh ChatGPT GO and Mike says "go live" in chat.
- Never commit secrets; keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- Never replace good data with empty/partial; a 200 proves nothing.
- Other servers (12-09, public Overpass banned our IP): never public Overpass; loops/hand-run importers only with RATE-OK (source's published limit) in the command; never retry 429/403. Guard: hook-pretool.mjs politeness().
- Scale (12-09): upstream calls never grow with visitors: scheduled jobs write static JSON, one shared cache; browser APIs allowlisted, hotlinked pictures lazy. Guard: ops/harness/scale.test.mjs.
- Layers (12-11): data/layer-index.json is the layer list; tests/registry/layer-completeness.test.mjs must pass.
- One background job max; no task to wait on or poll it (owner 12-07).

## Pages and SEO
- Phone first (390 px + desktop): no overflow, 44 px targets, focus, reduced motion. First screen = product + main action + one line.
- Motion only from real data, with a pause. Sans-serif; monospace only for labels and numbers. Missing = "Unknown".
- One search intent per page type; unique title (~60), one H1, factual meta (~155), canonical, real alt text. JSON-LD: WebSite, BreadcrumbList only.
- External links rel="nofollow noopener" (tests/nofollow.test.mjs).
- Say "answered our check at [time]", never "live" from HTTP alone. Never promise "free forever".

## Review
- Screenshots phone + desktop per template change; fresh critic must PASS.
- Plan-changing decisions: ChatGPT packet (docs/chatgpt-prompts/TEMPLATE.md); read all; verify; answer = rows in actions.json (test).
- Only docs: SPEC.md 8 KB, ARCHITECTURE.md 4 KB, layers.spec.json, plan.md 4 KB, this file 5 KB, docs/deploy/runbook.md; plus docs/chatgpt-prompts/, docs/archive/. Lines <= 400.
- Precedence: SPEC.md (what) > ARCHITECTURE.md (how) > layers.spec.json (per layer) > plan.md (order) > CLAUDE.md (agent behaviour). New product idea = SPEC change proposal for Mike, never a silent task.
- Stack: Astro static `site/`, Cloudflare Pages, GEV at /map/, JSON in `data/`, Node 22+. ISO UTC dates; site name only in site/src/config.mjs.
