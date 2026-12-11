# ChatGPT packet 2026-12-10: how do we become "God's Eye View on a website" without winging it?

Attached: godsatlas-context-v2.zip, 4.6 MB. our-site/ = our rules, plan, mistake log, every hook and test, workflows, importers, licence list, the 80-candidate list, layer code, page templates, FILE-TREE.txt, and data-sample-3-rows-per-layer.json. engine-gev/ = the engine's docs plus ~900 source files (all layers, library, render, data, layer panel). screenshots/ = our dot globe vs the engine. No secrets are in it.

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, typos kept)
> 2026-12-10: "Before we research rest of the 80 lqyers, we'll tell chatgpt everything we know about gev github repo and our current site ipload as many files jn a zip to it as possible. Ask it for as many master prompts attacking at all angles how to be like gev for github repo at bare minimum. Ask it for hard rules. U alrwwdy fucked up overpass, u knlg now using engjne jnstwad of making a dumb globe, we are completely lost and winging it as w we're going. Im tired of asking u to tell me what we are still missing"
> 2026-12-10 (after my first version of this packet): "You sure there's nothing missing in that? What you gave to ChatGPT? Improve it. Attack it."
> 2026-12-10: "I felt we had enough rules when we first started this project to be like the GEV version except on a website, and we clearly failed to be only discovering this at this point. I can prompt you 1,000,000 times to be like GEV. I want you to prompt yourself."
> 2026-12-10: "And I don't want just stupid tables. It needs to be beautiful visuals for the layers, right? Just like how GEV would do it. ... each layer has multiple layers."
> 2026-12-10: "Make it impossible to have rules that live in your heads. It must exist in tests."

## 2. GOAL AND WHO IT SERVES
God's Atlas (godsatlas.com, not yet indexed, not live to search): a free, trusted, beautiful live-world atlas. Every live layer (quakes, fires, flights, weather, volcanoes, EV chargers, ...) on a glowing 3D globe, plus ~25,000 public road cameras. Money comes later from search traffic (Google rules apply). Owner is a solo non-coder; an AI coding agent (me, Claude) writes all code.

## 3. SITUATION (facts, each with its source)
- The engine: open-source "God's Eye View" (GEV), github.com/bilawalsidhu/gods-eye-view, a CesiumJS 3D globe app with ~37 built-in layers, each switchable, with legends, sliders, time, context cards. We host an unmodified copy pinned to one commit at /map/ (ops/upstream-base.txt). Our rule: never edit the engine checkout (tests/immutability/check.mjs).
- Our site: Astro static site (site/), Cloudflare Pages. Data importers on GitHub Actions write JSON snapshots (data/conditions/layers.json, 41 MB). 78 data jobs listed in data/layer-index.json. Pages: /layers/<topic>/ and /layers/<topic>/<layer>/ with OUR OWN 2D canvas globe of dots (site/src/components/LayerGlobe.astro) plus long text lists.
- Discovered only today (3 weeks in): our dot globe is far below the engine (no lines, areas, legends, time, sub-layers). Of 78 layers, the engine has its own built-in layer for 19 (site/src/lib/layer-looks.mjs ENGINE).
- Today's fix (commit 017c577, deploying, NOT yet seen working live): the engine has a "Data Library" (gev/docs/DATA-LIBRARY.md, gev/src/library/). We add 53 of our layers as Data Library entries at BUILD time through our own Vite plugin (ops/deploy/gev-static.vite.config.mjs addOurLayers), so the engine checkout stays unchanged. Each reads https://godsatlas.com/engine-data/<id>.geojson. Entries pass the engine's own validator (tests/registry/engine-layers.test.mjs). 6 layers remain (picture overlays, ships). A ratchet test fails if that number grows (tests/registry/layer-looks.test.mjs).
- Mistake log: ops/harness/failures.jsonl (30 rows). Worst: 2026-12-09 bulk queries to the public Overpass API got our IP permanently banned; we lost trails and power lines.
- Scheduled GitHub workflows are mostly dropped by GitHub (24 h: health 2/48, deploy 1/8 runs); a server cron now triggers them once the owner adds a token.
- Deploys take 32-36 min (budget 25).

## 4. CONSTRAINTS (from our CLAUDE.md, verbatim; full file in the zip)
- "`gev/` immutable: never edit, rename or reformat; never weaken its security or strip proxy headers." (Owner allowed ADDING layers to the engine on 2026-12-10; we do it at build time.)
- "Globe way (owner 12-07): every layer = a switch on the glowing globe with a time card."
- "Licences: every source has a row in data/source-permissions.json quoting its terms; paid, non-commercial, no-reuse or unknown = OFF. Public is not licensed."
- "No database or site backend; layer history = JSON snapshots, 7 days."
- "Other servers (12-09, public Overpass banned our IP): never public Overpass; ... never retry 429/403."
- "Scale (12-09): upstream calls never grow with visitors or servers: scheduled jobs write static JSON, one shared cache."
- Owner: no new spending. One small Hetzner server (1 vCPU, 1.9 GB RAM, ~29 GB free) and a laptop with 11 GB free.

## 4b. WE ASKED THIS BEFORE AND STILL FAILED (most important)
- 2026-11-24 to 2026-11-29 and 2026-12-07 we sent packets about matching the engine: our-site/docs/chatgpt-prompts/*gev* (layer parity 11-28, "missing" 11-27, feature list 12-07, rival audits). The answers were read, yet 3 weeks later our layer pages still drew dots. Find out WHY those answers did not turn into enforced work, and design rules so your answer this time cannot suffer the same fate.
- Screenshots (screenshots/): 1 = our layer page with our own dot globe; 2 = the same site's engine embed with earthquakes on. Judge the gap yourself.

## 4c. ANGLES I HAVE NOT THOUGHT THROUGH (attack these too)
- The engine is pinned to one upstream commit (ops/upstream-base.txt). How do we take upstream updates without breaking our build-time additions?
- Cloudflare Pages limits (24 MB per file, under 19,000 files; tests in ops/harness/scale.test.mjs). 53 GeoJSON files up to 7.4 MB each.
- Phones: a full 3D engine on a 390 px phone vs our light page globe. Load time, battery, WebGL missing.
- Search: the engine is one app page (not indexable per layer). Our layer pages are the search front door. Are both needed?
- The next ~80 candidate layers (our-site/data/gap-candidates.json): what process makes each arrive engine-drawn, licensed, correct and tested the first time?
- Data errors found 12-10 and not fixed: argo floats at 0,0; duplicate rows in dwdwarn (391 rows, 385 unique) and news (100 duplicates); a travel feed stuck at 2026-12-02; meteor magnitudes -55 to -1.
- Deploys take 32-36 min and GitHub drops most scheduled runs, so live data goes stale and gets hidden.
- Sub-layers: the engine's own layers have switches, sliders, ranges and legends (engine-gev/src/ui/layerPanel/LayerRows.vue). Our Data Library entries get one colour legend only.
- Today's Data Library work is NOT yet seen working live (deploy 48692118505 running).

## 5. WHAT I ALREADY DID AND WHY IT FAILED
- Built 78 layers as data jobs + text pages + our own dot globe, judging "done" by tests that check data exists, licence rows, freshness. No test compared the RESULT to the engine. Rules said "be like GEV" in words only; nothing enforced it.
- A "GEV-first" hook only forces me to READ an engine UI file before editing a page; it never checks what the visitor sees.
- Overpass: I ran bulk sliced queries without reading the operator's usage policy first.

## 6. EXACT EVIDENCE
In the zip: CLAUDE.md, plan.md, ops/harness/failures.jsonl, data/layer-index.json, site/src/lib/layer-pages.mjs, site/src/lib/layer-looks.mjs, ops/deploy/engine-layers.mjs, ops/deploy/engine-entries.json, ops/deploy/gev-static.vite.config.mjs, site/src/components/LayerGlobe.astro, tests/registry/*.test.mjs, and from the engine: README.md, docs/*.md, src/data/layerState.js, src/library/manifest.js, src/library/catalog.js, src/render/cesium/draw.js, src/ui/views/panels/LayerRows.vue.

## 7. MY QUESTION
A. Write as many MASTER PROMPTS as useful (aim 10-20), each attacking one angle, that I (the coding agent) should run on myself before and during work so I stop winging it. Angles at least: matching the engine's look and feel per layer; sub-layers; time and history; context cards and media; data correctness (duplicates, 0,0 points, stale feeds); third-party server politeness (Overpass-type disasters); licences; scale and cost; phone performance; SEO pages vs engine; deploy speed; what a power user of GEV would miss on our site; what we are still missing that nobody asked about.
B. HARD RULES: the smallest set of rules that, if each became an automated test or hook, would have caught our mistakes in failures.jsonl and the "dot globe" mistake. For each: rule text, the test that enforces it (what it reads, what fails), and which past mistake it would have caught.
C. The bare-minimum definition of "like GEV" for our site: what must be true for a layer to count as done.
D. A standing "what are we still missing" check: the owner is tired of asking me. Design one automated report (what it reads, what it lists, when it runs) that answers it every week without anyone asking.
E. For each of the 37 engine layers (engine-gev/src/data/layerState.js), say whether our site has it working, partly, or not, from the files. Then the same for each of our 78 data jobs vs the engine look it deserves (points, lines, areas, picture, chart).
My recommendation to attack: every layer opens in the real engine (Data Library for ours), our pages are the search-friendly front door with one "Open on the 3D globe" button, and a ratchet test counts layers not drawn by the engine. Tell me what is wrong with this.

## 8. WHAT I WANT BACK
1. Table of hard rules (rule | test that enforces it | past mistake it catches | cost to build). 2. The master prompts, each in a code block, ready to paste. 3. Definition of done per layer as a checklist. 4. Verdict on my recommendation. Say "could not verify" instead of guessing about the engine's code.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
