# ChatGPT packet 2026-12-11 (2 of 2): parity with godsviewai.com / Argos Atlas at minimum, and the refactor before more layers

Attached (2 zips, same as packet 1): godsatlas-v3-code-docs.zip (our-site/ + engine-gev/ + screenshots/) and godsatlas-v3-data-sample.zip (200 rows per data file + row counts). Private details removed. No rival screenshots exist; the rival evidence is our written audits.

## 0. FIRST, before you answer
Restate in 3 lines what I am really asking. Say if the goal conflicts with a constraint.

## 1. OWNER SAID (verbatim, typos kept)
> 2026-12-11: "how can u say we're the best imitation of the GEV terminal ported onto a browser? we are still adding more layers. i mean godsview.ai probably does it best? i want it to be minimum like theirs/argosatlas/clones at the very abre minimum ... come to a debate for refactoring. i think we're really close"
> 2026-12-10: "we're vibe coding this ... I have no idea how to build this site. I'm winging it."

## 2. GOAL
God's Atlas (godsatlas.com, noindex): free live-world atlas on the real open-source God's Eye View 3D engine, plus ~25,000 road cameras and search-friendly pages. Bar: a visitor must find it AT LEAST as good as godsviewai.com and Argos Atlas (and their clones). Solo non-coder owner; an AI agent with no memory between sessions writes all code.

## 3. SITUATION (facts with sources, all in the zip)
- Rival evidence: our-site/docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md (signed-in free plan, layer inventory, UI), 2026-12-07-rival-audit-exhaustive.md and -answer.md, 2026-11-24-gev-vs-argos-round-a.md, our-site/docs/decisions/argos-teardown-2026-11-23.md, argos-infrastructure-2026-11-24.md, review-2026-11-22-chatgpt-vs-argos.md, 2026-11-28-four-way-plan-beat-competitors.md (written, never followed).
- Engine features: engine-gev/README.md, engine-gev/docs/*.md, engine-gev/src/data/layerState.js (39 state ids), engine-gev/src/layers/ (34 folders). Our engine copy runs on our own host; which engine layers work there: our-site/site/src/pages/globe/index.astro.
- Our layers: 78 data jobs (our-site/data/layer-index.json) = 14 built-in engine layers + 46 Data Library entries added at build time + 18 not in the engine (our-site/site/src/lib/layer-looks.mjs, our-site/ops/deploy/engine-entries.json). Data Library entries are points/areas with one colour legend; no sub-layer switches, sliders or photos in their cards (engine manifest limits).
- Yesterday's review and our tracking: 2026-12-10-be-like-gev-master-answer.md, our-site/docs/chatgpt-prompts/actions.json (21 todo), our-site/ops/harness/hard-rules.json (9 built, 5 todo).
- Repo shape: our-site/FILE-TREE.txt. Known mess: 25 old planning docs in docs/decisions/, ~110 packets in docs/chatgpt-prompts/, plan.md items numbered 2,4,6,7,8,3, 32 mistakes in ops/harness/failures.jsonl, deploys 32-55 min, an old 2D dot-globe component (site/src/components/LayerGlobe.astro) still on pages.

## 4. CONSTRAINTS (our-site/CLAUDE.md verbatim)
- "Rivals (Argos, GodsView): ideas, page types, fields, UX only; never code, text, images, icons, colours, brand."
- "`gev/` immutable: never edit, rename or reformat" (adding layers at build time allowed).
- "Licences: ... paid, non-commercial, no-reuse or unknown = OFF." "No database or site backend." No new spending.

## 5. WHAT I ALREADY DID AND WHY IT FAILED
Built layers one by one from a task list without a target; compared to rivals in audits that never became tracked work; judged "done" by data + licence + page build, never by what a visitor sees next to a rival.

## 7. MY QUESTIONS
D. Parity table: using ONLY the feature names in our rival audits and the engine docs (do not invent features), list what godsviewai.com and Argos Atlas give a visitor that we lack or do worse. For each: does our hosted engine already have it (yes / partly / no, with the engine file)? What work closes the gap? Rank by how much a first-time visitor would notice.
E. Refactor before more layers: what should we delete, merge or restructure in the repo and process (files, pages, the old dot globe, docs/decisions, the 110 packets, tests, workflows, deploy time)? Attack my recommendation below. Name anything that would break if removed.
I. Is "we're really close" true? Give an honest percentage-free verdict: what a visitor gets today vs the rivals, from the files.

My recommendation to attack: before any new layer, (1) remove the 2D dot globe from layer pages and send every visitor to the real engine; (2) archive docs/decisions/ and old packets into one index; (3) one machine file per layer replacing the 4 overlapping lists; (4) a browser test that opens every layer in the engine; (5) cut deploy time by moving the camera health check out of the deploy.

## 8. WHAT I WANT BACK
1. Parity table (feature | godsviewai | Argos | us now | engine has it? | work | visitor impact rank). 2. Refactor list (delete / merge / restructure | what | why | what breaks). 3. Verdict on "really close". 4. Verdict on my recommendation. Rows under 40 words; whole answer under 4,000 words. Say "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
