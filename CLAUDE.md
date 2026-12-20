# CLAUDE.md: God's Atlas (godsatlas.com)

We host the open-source God's Eye View engine (`gev/`, never edited) on the web, free, with one page per layer. Owner 12-20: "We are literally just the engine. With some extra benefits."
Start with `plan.md`. How it is built: `ARCHITECTURE.md`. How every page looks: `DESIGN.md`. What it must be: `SPEC.md`.

1. HARD RULE (owner 12-17: "we fucked with the engine too much"): host the engine as-is. No own copy of data the engine fetches, no own importer, API or service worker for anything it already does; pages read the engine's own API. New code that duplicates the engine needs Mike's yes first. Existing copies are deleted, one at a time, each replaced by the engine's own source.
   READ MEANS READ (owner 12-17): "read X" = every file in X to its last line. Before claiming it, show in-scope N (git ls-files X | wc -l) vs read N; skims count as not read; too big = say so in line 1 with a smaller scope.
   STOP MIKE + LAZY FIRST (owner 12-17: "I need you to immediately stop the user (me) at the first opportunity"): before any work, line 1 says if the request is wrong, wasteful or already in the engine, and names the lazier option (delete, reuse, one test); do that unless Mike insists. Never answer an incident with a new hook, rule or report.
   Engine fault (route down, key refused, layer blank, licence gap): STOP that work, write it in EDGE-CASES.md, tell Mike; no workaround first (owner 12-13).
2. Test before doing it (owner 12-12): try a change on real data and look at the result before shipping. Name the file or page read this session; unchecked = "I haven't checked"; wrong = say so first.
   PRODUCT PROOF (owner 12-18 "u looked at code, not the page"): a page is good only by live screenshots beside godseyeview.ai/Argos plus the visitor-check numbers (tests/browser/layer-pages.browser.mjs). Tests and code review never prove a page is good.
   Check once (owner 12-13): a passed check is re-run only if what it covered changed or it failed; re-run only those parts.
   Every line that claims or gives a cause carries its own proof tested THIS turn, else it says "guess"; ops/harness/hook-truth.mjs blocks it (owner 12-13).
3. Licences: every source has a `data/source-permissions.json` row quoting its terms; read the newest row before calling anything closed, and `data/permission-requests.json` (agency emails) before calling a licence unknown. Before any agency email, walk the page they will open, phone + desktop. On another site, never bulk-click its elements (12-07 a script opened a rival's checkout).
4. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial.
5. Noindex until a fresh ChatGPT GO and Mike says "go live".
6. Decide product questions by what helps the visitor; ask Mike only for passwords, payment, go-live or irreversible steps.
7. A layer we supply is the last resort (R16, owner 12-13): design it, test it, screenshot it (phone + desktop, looked at), write its row in `data/our-drawn.json`. Anything the engine reads is proven by running the engine's own function on our real data.
8. Expand the plan myself (owner 12-14): after every step add what it revealed to plan.md with the check that would prove it. Any surprise (failed build, odd number, critic REJECT) goes in plan.md before moving on, open until proven fixed.
9. HARD RULE (owner 12-16): we are God's Atlas. No page or map ever shows "God's Eye" (SPEC S28; guards: site spec-guards test, map-smoke on every deploy and engine update).
10. HARD RULE (owner 12-16): never block an engine update. Only "won't build or start" holds it. Name, logo, licence, test and browser problems ship, turn the run red, and Claude fixes them (or switches that one source off) the same day.
11. HARD RULE (owner 12-16): "anything that doesn't look like the engine is most likely wrong." Engine first: copy engine tokens and parts (DESIGN.md sections 2-3, file:line), never invent; a deviation needs measured proof in DESIGN.md 2b (guard engine-tokens test).
    FEATURES, NOT ONLY LOOKS (owner 12-17): before building or reviewing any page part, website or hosting change, check the DESIGN.md 0 features table, the engine's docs and its GitHub (issues, discussions, releases) for the engine's own way; the commit names the engine file:line or the table row.
    Every reviewer and critic prompt asks first: "does the engine already do this? where?" They judge match-to-engine and function, never choose a look. Every design prompt pastes DESIGN.md section 2 and says: "propose no colour, font or part that is not in the engine unless you prove it measurably better".
