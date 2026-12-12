# ChatGPT packet 2026-12-12: attack the atlas-finish round-2 results (task T18, plan item 13, SPEC S40)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If ambiguous, say what you would ask the owner.

## 1. OWNER SAID (verbatim)
> plan.md item 13 (owner's backlog, 2026-12-12): "(S40) Rerun atlas-finish until critic is empty; then ChatGPT attacks results."
> CLAUDE.md (owner 12-08): "Why did you lie? I never want you to lie again."
> Owner 12-10: "I don't want just a debate. We need actions after."

## 2. GOAL AND WHO IT SERVES
God's Atlas (godsatlas.com, not yet live, noindex): a free, trusted live-world atlas. Every data layer is a switch on a 3D globe (a pinned open-source engine, commit adced13) plus our own static pages. Static Astro site on Cloudflare Pages; scheduled GitHub Actions jobs write static JSON. Readers want live world data (cameras, quakes, alerts, air quality) on one globe, with source, time and media on every card.

## 3. SITUATION (facts, each with its source)
- "atlas-finish" is a workflow: parallel AI workers each take one gap task (T01-T26 in data/gap-report.json), a verifier re-checks each claim, a critic lists what is still wrong. Round 1 (run wf_9ec6c095) left most work staged and unpushed because a hook blocked commits when a worktree's engine copy was off the pin (data/gap-report.json "rootBlocker").
- Round 2 (12-12) pushed these commits to main (source: git log --oneline, read 2026-12-12):
  - T04 45e13bd: rebuilt site, open-globe browser test 4/4 pass; visual-parity browser run 48940846115.
  - T05 81a8da5: re-checked T03 T06 T08 T11 T12; corrected counts (73/78 layers engine-linked, 70 have a page) and T06 (live engine-data warnings still Points only, no polygons).
  - T09 d236615: engine draws aurora, spacewx, drought, gbif; layers not in engine 5 -> 1 (heat left: only .mvt tiles exist).
  - T10 64eb0e0: test guards that engine features carry the card's photo/stream (video field + live screenshot left).
  - T12 9de734c: every engine feature has a source time (card line 1) and LineString shape.
  - T13 b7c2c0b: parity file regenerated against the pin; parity test in CI. Browser run 48955903239: 146/158 layers ok; broken: eonet whales transitus bikes no2 seaice.
  - T14 8fde9f9: deleted 3 one-off workflows; test tests/ci/workflow-audit.test.mjs.
  - T17 72c924f: rival audit refreshed on desktop with real clicks; 390 px phone view NOT done.
  - bb7df1e: test temp folders leaked about 20 GB (306 x 54 MB); now each run gets its own temp root and deletes it.
- Still open (plan.md and data/gap-report.json, 2026-12-12): airquality 0 rows live (T02); 6 layers sit exactly at a 20,000-row cap, maybe truncated (T01); warning polygons missing live (T06); phone screenshots + critic missing for several templates; no Android device (emulators hang); public Overpass 502 queue full; SPEC.md has 8 PROPOSED decisions waiting for the owner; 23 todo ChatGPT action rows.
- Not measured: real visitors (site is noindex), page speed on a real phone, whether any card is useful to a stranger.

## 4. CONSTRAINTS (verbatim CLAUDE.md)
- "Every fact names its proof (URL, file or command read THIS session). No proof = not said as fact."
- "\"Done\", \"fixed\", \"working\", \"live\", \"pushed\": only after reading the real result (git log, page, file)."
- "Never replace good data with empty/partial; a 200 proves nothing."
- "Scale (12-09): upstream calls never grow with visitors: scheduled jobs write static JSON, one shared cache"
- "Noindex until a fresh ChatGPT GO and Mike says \"go live\" in chat."

## 5. WHAT I ALREADY DID, DECIDED AND WHY
- Round 1 workers claimed done but left work unpushed; the verifier refuted several "deleted nothing" and count claims (gap-report T08 T11 T12). Round 2 fixed the worktree pin (junctions to the main checkout) and pushed.
- Many round-2 "done" items are proven by unit tests and CI browser runs, not by a human looking at the live site on a phone.

## 6. EXACT EVIDENCE
```
browser run 48955903239: 146/158 layers ok; broke eonet whales transitus bikes no2 seaice
T02: airquality 0 rows live
T01: evocm mines parks peaks powerplants viewpoints at 20000 cap (maybe truncated)
T06: godsatlas.com/engine-data/{alerts,floodeng,jmawarn}.geojson = Points only
T17: 390 px phone view not seen
actions.json: 23 todo rows
```

## 7. MY QUESTION
Attack round 2. Which "done" claims above are weakest (proved by a test that could pass while users still see a broken thing)? What is the single biggest risk to the goal that round 2 ignored? What should round 3 do first, in order, and what should it delete or stop doing?
Options I see: (a) fix the 6 broken layers + airquality + truncation first (data truth); (b) phone screenshots + critic on every template first (what a stranger sees); (c) stop building until the owner approves SPEC. My recommendation: (a) then (b), because empty or truncated layers break "never thinner than the source" and a screenshot of a broken layer proves nothing; (c) in parallel since it only needs the owner.

## 8. WHAT I WANT BACK
A table: id (A1, A2...) | finding or action | why (evidence from this packet) | do / reject / owner. Max 10 rows, worst first. Then a one-line verdict on my recommendation. Say "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (ChatGPT temporary chat 6b1d236a, 2026-12-12; read in full, about 17,000 chars. It DID include the GAP CHECK section.)
Summary (ChatGPT's points condensed; labels are my checks this run):
- Restated: wants proof round 2 made the atlas trustworthy, not just green tests. Verdict: (a) then (b) directionally right; add a measurable data-integrity gate before both; SPEC decisions in parallel; keep noindex.
- A1 data-integrity/completeness gate (source count vs kept count, pagination, truncation, zero-row, last-known-good). Cap: VERIFIED ops/deploy/engine-layers.mjs:56 `maxFeatures: 20000`.
- A2 fix airquality 0 rows (T02). A3 all browser failures. A4 warning polygons (T06). A5 real rendered-card media proof (T10). A6 real 390 px check (T17). A7 T12 proves a time is present, not fresh or correct. A8 T04 4/4 open-globe is not layer validation. A9 owner: 8 SPEC decisions. A10 stop treating an empty critic / broad atlas-finish reruns as completion.
- Biggest ignored risk: incomplete or stale data shown as live while every test is green.
- GAP CHECK ranked: 1 upstream counts for the 6 capped layers; 2 airquality logs; 3 the 12 failure reports of run 48955903239; 4 freshness requirements; 5 JSON-to-engine identity; 6 warning source schemas; 7 card screenshots; 8 template inventory; 9 SPEC decisions; 10 the 23 todo rows.
- Assumption most likely wrong: that exactly 20,000 means truncated (could be the full set or an intended filter). Proposes refining "never thinner than the source" to "never silently omit eligible source records; every limit visible and measurable".
My corrections: my packet said "6 broken layers"; 158-146 = 12 failed (b7c2c0b message "Q3 still 146/158"), only 6 named. ChatGPT used 12: CORRECT. "Stop retrying public Overpass": NOT MATERIAL (rule already bans it; item 6 waits). Rows: actions.json key 2026-12-12-round2-attack.md.
