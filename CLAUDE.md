# CLAUDE.md: God's Atlas (godsatlas.com)

We host the God's Eye View engine (`gev/`, never edited), free. Start with `plan.md`.

1. THE LOCAL ENGINE IS THE TRUTH: where our map differs, we are wrong. It may differ only for licence, safety, brand or no-key,
   listed in data/engine-differences.json. Every engine /api route is open in the proxy or listed there. Never edit a test to pass it.
2. TEST BY USING, phone first then desktop: every button on every layer on the live map, beside the engine
   (`node ops/reports/side-by-side.mjs <id>`). A picture is not a test; not used = "could not test". All layers before go-live,
   new or changed layers after an engine update.
3. Noindex until a fresh ChatGPT GO and Mike says "go live". Claude never flips it.
4. Every source has a row in data/source-permissions.json quoting its terms. Before ads, switch non-commercial ones off (data/owner-approvals.json).
5. Never commit secrets. Never retry a 429/403. Never replace good data with empty. Never show "God's Eye".
6. Engine fault: one line in plan.md, tell Mike, no workaround. Never block an engine update.

Delete any other rule or check unless it protects one of these.
