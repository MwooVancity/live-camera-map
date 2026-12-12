# CLAUDE.md: God's Atlas (godsatlas.com)

Read `plan.md` `## Next` first. Trackers: `data/gap-candidates.json`, `data/world-coverage.json`, `docs/chatgpt-prompts/`. Mistakes: `ops/harness/failures.jsonl`. Old text: `docs/archive/` (full pre-trim copy: CLAUDE-archive-2026-12-12.md).

## Goal
Trusted, beautiful, free live-world atlas: every layer on a glowing 3D globe, plus road cameras. Win on user value and information gain. Argos compared only on /argos-atlas-alternative/.

## Layer done (owner 12-12: air quality was called "closed" at 5 of thousands of stations)
- Done = our live count next to the source's own total (its meta/total field or docs), ratio named, plus browser card. "More than 0 rows" is never done.
- A hub list, bounding box, first page or cap that drops most of the source is a bug, not a scope choice, unless the owner chose it.

## Decide, don't ask (owner 12-12 "Stop asking me for shit... What's best for the user?")
- Product and design choices: pick what is best for the user, build the smallest test of it, prove it with screenshots or numbers, report. Ask only for passwords, payment, go-live or an irreversible step.

## Engine first (owner 12-12 "read every doc... port this GitHub repo into a website")
- Before building any feature, read the engine's own docs and code for it to the last line; data/engine-docs-read.json lists every engine docs file, its line count and the date read (test checks it is complete). A feature the engine already has is used, never rebuilt.
- Owner 12-12: do everything the engine's way, including how data is fetched, cached and throttled (our own Overpass importer got the IP banned; the engine has its own Overpass handling).

## Truth (owner 12-08 "I never want you to lie again")
- Every fact names its proof read THIS session. "Done/live/pushed" only after reading the real result. Unchecked = "I haven't checked". Wrong = say so first, unasked.
- "Can't / no data": first open the agency's own feed or page.

## Media (owner 12-08)
- Source has a picture, video, GIF or stream = card shows it as the source serves it: hotlink where allowed; engine pass-through (no storing or converting) only if the source row quotes caching/redistribution allowed (12-12 rewrite).
- Leave out only with the restricting quote + URL. Card also gives meaning, time, place, nearby cameras, official link, credit (tests/registry/rich-cards.test.mjs).

## Hard rules (each has a test or hook)
- `gev/` immutable; never weaken its security or proxy headers. Brand God's Atlas; credit "built on the open-source God's Eye View".
- Licences: every source has a data/source-permissions.json row quoting its terms; paid, non-commercial, no-reuse or unknown = OFF; OFF needs the quote + URL. OpenSky OFF until yes; TeleGeography never.
- Rivals: ideas and UX only, never code, text, images or brand; real clicks, stop on 403.
- No database, no accounts, no stored visitor data; the only server is the unmodified engine behind the nginx allowlist. Layer history = JSON snapshots, 7 days.
- Lists and layer data: one shared cached copy (scheduled job or the engine's shared cache), never a call per visitor (scale.test.mjs). Pictures/streams per visitor only if the host publishes no lower limit and the source allows pass-through; else hotlink.
- Other servers: one query at a time, published limit named (data/host-limits.json); never retry 429/403.
- Never replace good data with empty or partial. Never commit secrets (`gh secret set NAME --repo MwooVancity/live-camera-map`).
- Noindex until a fresh ChatGPT GO and Mike says "go live".
- Layer list = data/layer-index.json (layer-completeness.test.mjs).

## Pages
- Phone first (390 px + desktop), 44 px targets, reduced motion; motion only from real data. Missing = "Unknown".
- One intent per page type; unique title, one H1, factual meta, canonical; JSON-LD WebSite + BreadcrumbList only; external links nofollow noopener.
- Say "answered our check at [time]", never "live" from HTTP alone.

## Docs and review
- Only docs: SPEC.md, ARCHITECTURE.md, layers.spec.json, plan.md (4 KB), this file, docs/deploy/runbook.md, docs/chatgpt-prompts/, docs/archive/.
- Precedence: SPEC (what) > ARCHITECTURE (how) > layers.spec.json > plan.md > this file. New product idea = SPEC proposal for Mike.
- Template change = phone + desktop screenshots and a fresh critic PASS. Plan-changing decision = ChatGPT packet (TEMPLATE.md), answer into actions.json.
- Stack: Astro static `site/`, Cloudflare Pages, engine at /map/, JSON in `data/`, Node 22+, ISO UTC dates.
