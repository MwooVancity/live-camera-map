# CLAUDE.md: God's Atlas (godsatlas.com)

## Brain map (brain-map.test.mjs: every doc/tracker listed, no dead paths)
Start: `plan.md` `## Next`. Precedence: SPEC > ARCHITECTURE > layers.spec.json > plan > this file. New doc or tracker = listed here in the same commit.
- What: `SPEC.md`. How: `ARCHITECTURE.md` (engine-way data rule). Layers: `layers.spec.json`, `data/layer-index.json`. Ops: `docs/deploy/runbook.md`. Pages: `site/PAGES.md`. Repo: `README.md`, `data/camera-registry/README.md`.
- Done-ness: `data/scoreboard.json`, `data/coverage.json`, `data/browser-proof.json`, `data/world-coverage.json`, `data/gap-candidates.json`, `data/gap-report.json`.
- Licences: `data/source-permissions.json`, `data/source-permissions.manual.json`, `data/permission-requests.json`, `data/owner-approvals.json`, `data/source-cards.json`, `docs/source-audits/` (evidence).
- Engine: `data/engine-deviations.json`, `data/engine-docs-read.json`, `data/engine-runtime-inventory.json`, `data/route-inventory.json`, `data/gev-parity.json`, `data/gev-parity-overrides.json`, `data/gev-design-tokens.json`, `data/visual-parity.json`, `data/traffic-parity.json`, `data/argos-maps-matrix.json`.
- Server: `data/host-limits.json`, `data/proxy-allowlist.json`, `data/exclusion-map.json`, `data/places.json`.
- Rules and mistakes: `ops/harness/hard-rules.json`, `ops/harness/failures.jsonl`. AI debates: `docs/chatgpt-prompts/` (`docs/chatgpt-prompts/actions.json`). Old text: `docs/archive/`.

## Goal
Trusted, beautiful, free live-world atlas: every layer on a glowing 3D globe, plus road cameras.

## Layer done
- Done = our live count next to the source's own total (its meta/total field or docs), ratio named, plus browser card. "More than 0 rows" is never done.
- A hub list, bounding box, first page or cap that drops most of the source is a bug, not a scope choice, unless the owner chose it.

## Decide, don't ask
- Product and design choices: pick what is best for the user, build the smallest test of it, prove it with screenshots or numbers, report. Ask only for passwords, payment, go-live or an irreversible step.

## Engine first
- HARD (owner 12-12 "do what the engine does... unless we can do it better"): the engine's layer, entry, fetch, cache and throttle are the default; copy them, do not redesign. Ours only where the engine has none, or with a `data/engine-deviations.json` row measured on both sides (ours > engine, same day, same unit). engine-deviations.test.mjs; its todo list only shrinks.
- Before any feature, read the engine's docs and code for it to the last line (data/engine-docs-read.json).

## Truth (owner 12-08 "I never want you to lie again")
- Every fact names its proof read THIS session. "Done/live/pushed" only after reading the real result. Unchecked = "I haven't checked". Wrong = say so first, unasked.
- "Can't / no data": open the agency's own feed first.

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

## Review
- New product idea = SPEC proposal for Mike.
- Template change = phone + desktop screenshots and a fresh critic PASS. Plan-changing decision = ChatGPT packet (TEMPLATE.md), answer into actions.json.
