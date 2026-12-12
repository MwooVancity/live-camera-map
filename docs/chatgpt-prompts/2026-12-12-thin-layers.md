# 2026-12-12 What went wrong: layers called "done" with a fraction of the source

## Owner's exact words
"Air quality only has 5 stations live." ... "how many layers did you fuck up then? ... Ask ChatGPT what the hell just happened" ... "You and ChatGPT have come to conclusions after debates, and then we just don't do nothing?" ... "I feel like we don't have an engineering mind when we come to building this website."

## Facts (each read 12-12)
- God's Atlas: static site + 3D globe engine (immutable upstream code); 78 data layers fetched by scheduled importers into JSON.
- Air quality: importer asked 5 hub cities; live file 5 stations; I reported it "closed" because > 0 rows and a test existed. OpenAQ offers worldwide latest PM2.5 (/v3/parameters/2/latest, 1000/page, 60/min). Fixed in code, deploying.
- Audit of all 78 layers (live counts + one request per source host): 6 layers cut by the engine's hard cap of 20,000 points per library layer (viewpoints 20000 of 90,281; peaks 20000/87,573; parks 20000/87,535; mines 20000/44,929; powerplants 20000/44,309; EV chargers 20000/unknown). inat 200 of 5,417 (one page; fixed: real run 5,433 rows). Canada air quality 0 of 121 (feed's latest flag stale; fixed: real run 118). 5 layers narrow by design (fixed city lists). 66 layers: source total not known yet.
- ChatGPT answers audit: answers of 12-06 and 12-07 (layer "coverage" field; "check whether the layer renders across the entire globe") never became tracked tasks: the tracker test only counts answers from 12-10. 5 tasks marked done had a false outcome (browser proof 0 of 78 layers, stale data hidden not labelled, data-cut check blind to importer caps). Reopened.
- Process: tasks were "done" when a commit or test file existed; hooks checked wording ("5-STEP:", "Edge cases", NOTHING-TO-DELETE) not outcomes. The deploy built the site twice for weeks (23 of 34 min) while a warning printed 731 times.
- Done today: data/coverage.json (live count vs source total per layer) + a ratchet test; single-build deploy; browser test split into 4 shards; wording hooks deleted; commit hook now runs each new test on the old code and blocks it if it already passes.

## My proposed engineering reset
1. layers.spec.json holds measurable targets per layer: coverage minimum (ratio to source total), max data age, desktop + phone browser proof, card media.
2. One scoreboard script measures every layer from the live site and sources after each deploy; writes data/scoreboard.json + a red/green page.
3. The scoreboard is the plan: worst red first. "Done" = green, nothing else. Tasks, rounds and actions.json shrink to links into it.
4. Engine 20,000 cap: options A) split each big layer into regional library entries of <= 20,000 (more toggles), B) show the densest/most notable 20,000 and say "20,000 of 90,281" on the card (honest but thin), C) zoom-based tiles served by us (most work, best). My recommendation: B now (already labelled), C next.

## Question
1) Root cause in 3 lines. 2) Is the reset right, and what is missing? 3) Pick A/B/C for the 20,000 cap. 4) How to get a source total when a source publishes none.

## Answer format
Numbered, short. Verdict on each of my 4 steps: keep/change/drop with why.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## ANSWER (ChatGPT chat 6b1d4c0e, 12-12, read to the end)
- Root cause: we measured implementation (commit, test file, > 0 rows, wording) not outcomes; no independent acceptance criteria; decisions not turned into enforced work. "We confused having a layer with having a functioning, sufficiently complete layer."
- Step 1 layers.spec.json: KEEP, expand: source_id, source_method, source_total (or unknown) + how, imported_count, rendered_count (3 counts never interchangeable), coverage_minimum, geographic_coverage, max_age_hours, licence, desktop + mobile proof, card media, known_limitations.
- Step 2 scoreboard: KEEP; measure from importer output (do not hammer 78 sources each deploy); statuses PASS/FAIL/PARTIAL/UNKNOWN/N-A, never unknown = green; keep history; test the scoreboard with deliberately broken fixtures.
- Step 3: CHANGE: scoreboard is the acceptance authority; tasks still track how failures are fixed. Done = green with evidence.
- Step 4 20,000 cap: A now (regional library entries), C (zoom tiles) later after a one-layer prototype; B only limited (geographic bias). First check the engine allows several regional entries for one layer.
- Source totals: exhaustive pagination, official full download, spatial enumeration (dedupe), or sampling (never exact). No denominator = source_total unknown, coverage unverified. Air quality: count unique reporting locations, not measurements.
- Culture: an implementing agent never certifies its own work; independent reviewer + scoreboard + browser proof + release gate can return FAIL.
- Stop adding layers until the 78-layer acceptance matrix exists with unknowns visible.
- Most likely wrong assumption: every layer can have a numeric coverage ratio.
VERIFIED: the 12-07 audit recommended a coverage registry (answers audit 12-12). NOT CHECKED YET: whether the engine accepts several regional library entries (to check before A).
