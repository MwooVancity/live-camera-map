# ChatGPT packet 2026-12-11 (1 of 2): stop vibe coding. Design the planning documents and SPEC.md

Attached (2 zips, read the files you need with Python): godsatlas-v3-code-docs.zip = our-site/ (rules, plan, mistake log, logs, every test and hook, workflows, importers, site source, docs/decisions/, all earlier ChatGPT packets and answers, rival audits, FILE-TREE.txt) + engine-gev/ (engine docs, ~1,200 source files) + screenshots/ (our old dot globe vs the engine; no rival screenshots, I have none saved). godsatlas-v3-data-sample.zip = first 200 rows of every layer and reference file + row counts (full files are 41-49 MB; do not judge data quality from a sample). Private details (emails, server address, usernames) were removed.

## 0. FIRST, before you answer
Restate in 3 lines what I am really asking and what outcome I want. If the goal conflicts with a constraint below, say so.

## 1. OWNER SAID (verbatim, typos kept)
> 2026-12-11: "well yeah and how the website should be designed, front and backend, websire ui. i mean u didnt even tell me about the engine being used vs globe 2d garbage. how can u say we're the best imitation of the GEV terminal ported onto a browser? we are still adding more layers. i mean godsview.ai probably does it best? i want it to be minimum like theirs/argosatlas/clones at the very abre minimum ... improve this prompt. attack how to build spec.md with claudemd, give it our planmd and claudemd, as well as all our logs, data, files, in a zip folder. ... come to a debate for refactoring. i think we're really close but we might even need more files than spec.md claudemd and planmd. i have no idea how to properly plan the infra for this"
> 2026-12-10: "I think you're wrong. I think we need to write a spec first. And it isn't that you skip steps, it's that we're vibe coding this. And we're naturally going to be skipping steps because I have no idea how to build this site. I'm winging it." / "We need to have a stronger engineering approach." / "it sounds like I've been using planmd instead of specmd, and I don't know how you're going to differentiate the difference, because everything I told you to build in planmd, that was what I would have said in specmd anyways. We need a strong differential ... You need to pick holes at this."

## 2. GOAL AND WHO IT SERVES
God's Atlas (godsatlas.com; noindex, not launched): a free, trusted, beautiful live-world atlas. Every live layer on the real 3D globe engine, plus ~25,000 road cameras, with search-friendly pages per layer and place. Bar set by the owner: AT MINIMUM as good as godsviewai.com, Argos Atlas and their clones, for a visitor. Money later from search traffic (Google rules). Owner is a solo non-coder; an AI agent (Claude) writes all code.

## 3. SITUATION (facts with sources)
- 3 weeks of building from a plan.md task list and a growing CLAUDE.md rule list. No document ever said what the finished site is. Result (our-site/ops/harness/failures.jsonl, 32 rows): our own 2D dot globe instead of the engine for 3 weeks; Overpass IP ban; wrong engine mappings; licence gaps; duplicate and 0,0 data; false-green CI; the owner learned about "engine vs dot globe" only on 12-10.
- Engine: open-source God's Eye View (CesiumJS), pinned, never edited (our-site/ops/upstream-base.txt). Our 46 layers are added at BUILD time as Data Library entries (our-site/ops/deploy/engine-layers.mjs, gev-static.vite.config.mjs). 14 of our jobs map to built-in engine layers; 18 are not in the engine (our-site/site/src/lib/layer-looks.mjs).
- Layer numbers (all from files): 78 data jobs (data/layer-index.json) = 14 drawn by built-in engine layers + 46 added as engine Data Library entries + 18 not in the engine (site/src/lib/layer-looks.mjs NOT_IN_ENGINE_MAX).
- docs/decisions/ already holds 25 planning documents from Nov 22-28 (website-design, four-way-plan-beat-competitors, gev-layer-parity, big-picture rounds 1-2). They were written and then not followed. plan.md items are numbered 2,4,6,7,8,3: drift. Explain why planning documents rot here and how the new set will not.
- Front end: Astro static site (our-site/site/src), Cloudflare Pages. Layer pages = text + list + old dot globe + new "Open on the 3D globe" button. /map/ = the engine in an iframe. Back end: no server for visitors; GitHub Actions importers write JSON snapshots (our-site/data/conditions/layers.json, full file included); a small Hetzner server runs the engine build and OSM jobs. Deploys 32-55 min; GitHub drops most scheduled runs.
- Rivals studied: our-site/docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md, 2026-12-07-rival-audit-exhaustive*.md, 2026-11-24-gev-vs-argos-round-a.md, 2026-12-07-gev-feature-list.md.
- Yesterday's review: 2026-12-10-be-like-gev-master-answer.md. Its recommendations are tracked in our-site/docs/chatgpt-prompts/actions.json (21 todo) and our-site/ops/harness/hard-rules.json (9 built, 5 todo), both enforced by ratchet tests.

## 3b. LIMITS AND NUMBERS
- Team: the owner (no coding) + one AI agent with NO memory between sessions; every session re-reads CLAUDE.md and plan.md. This is why the documents matter.
- Traffic: none yet (noindex). Launch date: not set (owner decides). Budget: no new spending; current spend = one Hetzner server + domain (price not checked this session).
- Hosting limits we test: Cloudflare Pages 24 MB per file, under 19,000 files (ops/harness/scale.test.mjs). Deploys 32-55 min; GitHub drops most scheduled runs.
- Owner checks results by looking at the site on his phone and desktop, not by reading code.

## 4. CONSTRAINTS (our-site/CLAUDE.md verbatim, full file attached)
- "`gev/` immutable: never edit, rename or reformat" (adding layers at build time is allowed, owner 12-10).
- "Rivals (Argos, GodsView): ideas, page types, fields, UX only; never code, text, images, icons, colours, brand."
- "Licences: every source has a row in data/source-permissions.json quoting its terms; paid, non-commercial, no-reuse or unknown = OFF."
- "No database or site backend; layer history = JSON snapshots, 7 days."
- "plan.md <= 4 KB, this file <= 5 KB, lines <= 400 chars; no other .md files." (Owner has now allowed SPEC.md; more files are open for debate.)
- No new spending. Owner does passwords, payments, go-live.

## 5. WHAT I ALREADY DID AND WHY IT FAILED
- Rules and tests were added AFTER each mistake (a ratchet per mistake). Nothing described the target, so nothing caught "this is not what the site should be" before building it.
- ChatGPT answers were read but not turned into tracked work until 12-10 (actions.json now).
- I treated "data exists + licence row + page builds" as done; the visitor's experience was never specified or tested.

## 6. EXACT EVIDENCE
All in the zip. Start with: our-site/CLAUDE.md, our-site/plan.md, our-site/ops/harness/failures.jsonl, our-site/ops/harness/hard-rules.json, our-site/docs/chatgpt-prompts/actions.json, the rival audits, screenshots/, our-site/FILE-TREE.txt.

## 7. MY QUESTIONS
A. Planning infrastructure: which documents/files should this project have, what goes in each, and what may NOT go in each? Candidates: SPEC.md (what the finished site is), plan.md (order of work), CLAUDE.md (agent behaviour), architecture/infra doc, decision records (why we chose X), a per-layer machine-readable spec (JSON) with a definition of done, a UI/design spec, a test map. Give the smallest set that works for a non-coder owner + AI builder, and how each is enforced by tests so it cannot rot.
B. The difference between SPEC.md and plan.md, sharp enough that an AI agent cannot blur them. Give a test that catches blurring.
A2. List the current files that already overlap the proposed layers.spec.json (data/layer-index.json, data/source-permissions.json, site/src/lib/layer-looks.mjs, data/gap-candidates.json, ops/harness/hard-rules.json, docs/chatgpt-prompts/actions.json) and say which to merge. Say whether docs/decisions/ should be kept, merged or archived.
C. Draft the TABLE OF CONTENTS of SPEC.md for God's Atlas: product (who, first minute, page types), visitor-facing UI (front end: pages, globe, layer panel, cards, time, phone), back end/infra (importers, snapshots, engine build, hosting, schedules, budgets), data and licences, layer architecture, quality bar vs godsviewai/Argos at minimum, non-goals. For each section: what must be in it and how it is checked.
G. Non-functional parts: accessibility (3D globe in an iframe), SEO/indexing (engine is one app page), legal (rival comparison page, the "God's Eye View" name), monitoring and alerts, rollback of a bad deploy or snapshot, security (server, tokens, proxy), analytics (how we know a visitor succeeded), the single server as a point of failure. Which belong in SPEC.md, which in a runbook?
H. The pause exit: a sign-off checklist the owner can tick by LOOKING at the site (not reading code) to approve SPEC.md.
F. Process: the exact sequence from "owner idea" to "shipped layer" (spec line -> design -> tasks -> test -> build -> browser proof -> deploy -> verify), with which file holds each step.

My recommendation to attack: 4 files. SPEC.md (what done is, numbered requirements, owner-approved, rarely changes); a machine file layers.spec.json (one row per layer: engine target, shape, time, card fields, licence, done checklist); plan.md (only the order of work, each line cites spec ids); CLAUDE.md (agent behaviour only). Plus tests that every plan line and hard rule cites a spec id. Pause new layers until SPEC.md is approved.

## 8. WHAT I WANT BACK
1. Table: file | purpose | what must NOT be in it | enforcing test. 2. SPEC.md table of contents with per-section acceptance checks. 3. Overlap/merge list (A2). 4. Non-functional placement (G). 5. Owner sign-off checklist (H). 6. The idea-to-shipped sequence. 7. Verdict on my recommendation. Keep each table row under 40 words; whole answer under 4,000 words. Parity vs rivals and the refactor are a SEPARATE packet (2026-12-11-parity-and-refactor.md); do not answer them here. Say "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
