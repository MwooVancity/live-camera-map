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
11. HARD RULE (owner 12-20, USER FIRST): "done", "ready" or "live" means a person did the visitor's job and it worked and looked like the engine. Open the live page as a visitor (phone and desktop), press every button, open each layer, follow a flight, and look at the screenshot beside godseyeview.ai (same layer, same view).
    Say what the visitor sees in plain words. "No errors" and "tests pass" prove nothing about use.
    "Each layer" = every layer the engine lists (read from it, never from memory): one screenshot each, looked at, one plain line each in the report before any "ready". A loaded page and one screenshot is not USING the layer: click its first list item, open the card, zoom in, switch it off and on, follow a flight. A table of numbers is not looking either.
    How: node ops/reports/layer-walk.mjs, then look at each picture and write USED: (what you did) and SEES: (what a visitor sees) in the index.txt inside the walk's own dated folder (git-ignored); hook-truth.mjs blocks "layers ready" until that file was read this turn.
    A button that errors for visitors is a bug even if the engine ships it (hide it only with Mike's yes). An empty map must say why (season, no data) or be fixed. Guard: the visitor-journey check (plan.md item 20, S43).
