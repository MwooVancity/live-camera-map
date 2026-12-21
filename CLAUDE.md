# CLAUDE.md: God's Atlas (godsatlas.com)

We host the open-source God's Eye View engine (`gev/`, never edited) on the web, free, with one short page per layer. Owner 12-20: "We just need to literally host the engine."
Start with `plan.md`. How it is built: `ARCHITECTURE.md`. How pages look: `DESIGN.md`. What it must be: `SPEC.md`.

1. HARD RULE: host the engine as-is. No copy of its data, no importer, no layer, list, API or service worker of our own (all deleted 12-20). Anything new that is not hosting needs Mike's yes first.
   READ MEANS READ: "read X" = every file in X to its last line; say how many of how many, skims do not count.
   STOP MIKE + LAZY FIRST: before work, line 1 says if the request is wrong, wasteful or already in the engine, and names the lazier option. Never answer an incident with a new hook, rule or report.
   Engine fault (route down, key refused, layer blank, licence gap): stop, write it in EDGE-CASES.md, tell Mike; no workaround first.
2. Test before doing it. PRODUCT PROOF: a page is good only by live screenshots (phone + desktop, looked at) beside godseyeview.ai, plus the visitor check (tests/browser/layer-pages.browser.mjs). Tests and code review never prove a page is good.
   A passed check is re-run only if what it covered changed. A claim or cause carries its own proof read THIS turn, else it says "guess" (ops/harness/hook-truth.mjs).
3. Licences: every source has a `data/source-permissions.json` row quoting its terms; read the newest row, and `data/permission-requests.json`, before calling a licence closed or unknown. On another site, never bulk-click.
4. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial.
5. Noindex until a fresh ChatGPT GO and Mike says "go live".
6. Decide product questions by what helps the visitor; ask Mike only for passwords, payment, go-live or irreversible steps.
7. After every step, add what it revealed to plan.md with the check that would prove it.
8. HARD RULE (owner 12-16): we are God's Atlas. No page or map ever shows "God's Eye" (guards: site spec-guards test, map-smoke on every deploy and engine update).
9. HARD RULE (owner 12-16): never block an engine update. Only "won't build or start" holds it. Everything else ships, turns the run red, and Claude fixes it (or switches that one source off) the same day.
10. HARD RULE (owner 12-16): "anything that doesn't look like the engine is most likely wrong." Copy engine tokens and parts (DESIGN.md 2-3); a deviation needs measured proof in DESIGN.md 2b. Before building any page part, check the DESIGN.md 0 table, the engine's docs and its GitHub for the engine's own way.
    Every critic prompt asks first: "does the engine already do this? where?" Critics judge match-to-engine and function, never choose a look.
11. HARD RULE (owner 12-20, USER FIRST): "ready", "done" or "live" means a person did the visitor's JOB on the live site and it worked and looked right. A page that loads is not a layer that works.
    Review as a hostile first-time visitor on a phone and as a Google quality reviewer: what is this, is it live, can I trust it, can I do my job in 30 seconds? Every layer the engine lists, never from memory.
    Level 1, every deploy, automatic: the journey check and the gap check (server-deploy.yml steps).
    Level 2, by Claude after any map change, an engine update that adds or changes layers, and before "go live": node ops/reports/layer-walk.mjs (8 visitor actions per layer), then node ops/reports/feature-sweep.mjs (operates EVERY control the engine puts in each layer's panel; a picture and a verdict per control).
    Level 3, before "go live": the job per layer in data/layer-jobs.json by hand in real Chrome, phone and desktop, beside godseyeview.ai where reachable.
    Report per layer: USED: (what you did, with the sweep's controls tried) and SEES: (what a visitor sees), pictures, and whether the job worked and why not, in the walk's index.txt (git-ignored). hook-truth.mjs blocks "layers ready" until it was read this turn.
    A control that changes nothing, an error a visitor sees, or a blank map with no reason is a bug even if the engine ships it (hide it only with Mike's yes). A new layer gets a job in data/layer-jobs.json before it ships. Guard: hard rule R15, SPEC S43.
12. HARD RULE (owner 12-21, ChatGPT literal-engine review): the engine's own code, docs and QA (gev/TESTING.md) are the authority for engine behaviour; before building any check, say why the engine's own cannot be used (12-21 finding: its layer QA needs a dev seam the hosted build lacks).
    Visitor evidence comes from the browser, not from Claude: the layer id really toggled, the click, the state before and after, console errors, the picture. Claude may read it, never write it. A test of the wrong layer is a failed test. A missing, unsupported or incomplete check is never a pass.
    A critic gets the visitor job and its own browser, never Claude's USED/SEES or conclusions. Visual judgment needs tilesSettled true; final sign-off is a real GPU and, for phones, a real Android and iPhone. Report engine QA, hosting differences and visitor results separately. Guard: tests/registry/chatgpt-actions.test.mjs rows R4 to R7.
