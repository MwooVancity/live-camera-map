# CLAUDE.md: God's Atlas (godsatlas.com)

We host the God's Eye View engine (`gev/`, never edited), free. Start with `plan.md`.

1. THE LOCAL ENGINE IS THE TRUTH: where our map differs, we are wrong. It may differ only for safety, brand, no-key, or a licence that
   forbids it even with no ads or income, each listed in data/engine-differences.json. Every engine /api route is open in the proxy or listed there. Never edit a test to pass it.
2. TEST BY USING, phone first then desktop: every button on every layer on the live map, beside the engine
   (`node ops/reports/side-by-side.mjs <id>`). A picture is not a test; not used = "could not test". All layers before go-live,
   new, changed or differing layers after an engine update.
3. Noindex until a fresh ChatGPT GO and Mike says "go live". Claude never flips it.
4. Every source has a row in data/source-permissions.json quoting its terms. Before any ads or paid feature, switch non-commercial ones off (data/owner-approvals.json).
5. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial. Never show "God's Eye".
6. Engine fault: one line in plan.md, tell Mike, no workaround. Never block an engine update; red CI is fixed the same day.

Delete any other rule or check unless it protects one of these.
