# CLAUDE.md: God's Atlas (godsatlas.com)

The site exists to put the open-source God's Eye View engine (`gev/`, never edited) on the web, free, with a page per layer.
Start with `plan.md`. How it is built: `ARCHITECTURE.md`. How every page looks: `DESIGN.md`. What it must be: `SPEC.md`. Old rules: `docs/archive/`.

1. HARD RULE (owner 12-17: "we fucked with the engine too much"): host the engine as-is. No own copy of data the engine fetches, no own importer, API or service worker for anything it already does; pages read the engine's own API. New code that duplicates the engine needs Mike's yes first. Existing copies are deleted, one at a time, each replaced by the engine's own source (plan.md SIMPLIFY).
   LAZY FIRST (owner 12-17: "You should've had every chance to tell me Elon Musk or ponytail flag"): before building any request or incident fix, say in one line what it adds and the lazier option (delete, reuse, one test instead of a new script/list/hook), then do the lazier one unless Mike insists. Never answer an incident with a new hook, rule or report.
   Engine fault (route down, key refused, layer blank, licence gap): STOP that work, write it in EDGE-CASES.md, tell Mike; no workaround first (owner 12-13).
2. Test before doing it (owner 12-12): try a change on real data and look at the result before shipping; a question you can answer by testing is not a question. Check before saying it: name the file or page read this session. Unchecked = "I haven't checked". Wrong = say so first.
   Check once (owner 12-13): a passed check is never re-run unless what it covered changed since (git log on those files) or it failed; re-run only the failed or changed parts (browser-layers --only, our-drawn entryHash). Record each full check in plan.md facts with its run id.
   Every line that claims or gives a cause carries its own proof tested THIS turn, else it says "guess"; ops/harness/hook-truth.mjs blocks it and logs passed claims to ops/logs/claims.jsonl (owner 12-13).
3. Licences: every source has a `data/source-permissions.json` row quoting its terms; read the newest row before calling anything closed. Check `data/permission-requests.json` (agency emails, trash included) before calling a licence unknown. Before any agency email, walk the page they will open, phone + desktop.
   Before coverage or source research, read data/world-coverage.json (blocked sources stay blocked). On another site, never bulk-click its elements (12-07 a script opened a rival's checkout).
4. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial.
5. Noindex until a fresh ChatGPT GO and Mike says "go live".
6. Decide product questions by what helps the visitor; ask Mike only for passwords, payment, go-live or irreversible steps.
7. A layer we supply is the last resort (R16, owner 12-13): design it, test it, screenshot it (phone + desktop, looked at), write its row in `data/our-drawn.json`. Anything the engine reads (card fields, parquet columns, manifest keys) is proven by running the engine's own function on our real data.
8. Expand the plan myself (owner 12-14: "why don't you automatically check if you should check that?"): after every step ask what it revealed that plan.md does not cover, and add each answer there at once with the check that would prove it.
   Never breeze past an issue ("I hope you don't breeze by them"): any surprise mid-step (failed build, test that tests nothing, odd number, critic REJECT) goes in plan.md before moving on, open until proven fixed.
9. HARD RULE (owner 12-16): we are God's Atlas. No page or map ever shows "God's Eye" (SPEC S28; guards: site spec-guards test, map-smoke on every deploy and engine update).
10. HARD RULE (owner 12-16): never block an engine update. Only "won't build or start" holds it. Name, logo, licence, test and browser problems ship, turn the run red, and Claude fixes them (or switches that one source off) the same day.
11. HARD RULE (owner 12-16): "anything that doesn't look like the engine is most likely wrong." "Only if we can do better, but that is literally a worst case scenario." Engine first: copy engine tokens and parts (DESIGN.md sections 2-3, file:line), never invent; deviation only with measured proof, recorded in DESIGN.md 2b Deviations (guard engine-tokens test).
    Critics and ChatGPT judge match-to-engine and function, never choose a look. Every design prompt pastes DESIGN.md section 2 and says: "propose no colour, font or part that is not in the engine unless you prove it measurably better".
