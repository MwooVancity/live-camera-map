# CLAUDE.md: God's Atlas (godsatlas.com)

We host the open-source God's Eye View engine (`gev/`, never edited) on the web, free. We are not the engine. Start with `plan.md`.

1. THE RULE (owner 12-21): when the engine repo adds or changes a layer, take a screenshot of our map beside the engine run in a terminal (`npm --prefix gev run dev`, port 5173) for that layer (phone and desktop, looked at): `node ops/reports/side-by-side.mjs <id>`.
   Start the engine with the keys from `.env` in its process environment (never written into `gev/`); a layer whose key we do not have shows KEY REQUIRED there: expected. No layer is ready without that picture. godsatlas.com has no layer pages: it forwards to the map.
   HOW TO TEST (owner 12-21 "that's how we should always do the tests. Real thorough"): a picture is not a test. Use each layer
   like a visitor on the live map, phone first then desktop: on from its row, go where it has data, tap a thing, press every button,
   tab, filter and slider, off. Not really used = "could not test", never pass. All layers before go-live; after an engine update,
   every new, changed or differing layer.
   Guard: go-live is refused unless data/layer-test.json says PASS, with what was seen, for every engine layer on the pinned
   engine. Checked only until the site is live; engine updates, map deploys and rules 6 and 7 are not checked: say when not done.
2. Licences: every source has a row in `data/source-permissions.json` quoting its terms. Read the newest row before calling a licence closed or unknown.
3. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial.
4. Noindex until a fresh ChatGPT GO and Mike says "go live". Claude never flips it.
5. No page or map ever shows "God's Eye".
6. Engine fault (route down, key refused, layer blank, licence gap): write one line in `plan.md`, tell Mike, no workaround. Never block an engine update; red CI is fixed the same day.

7. THE LOCAL ENGINE IS THE TRUTH (owner 12-21): where our map differs from it, we are wrong. Exception: a licence that forbids it even with no ads or income.
8. Before any ads or paid feature, switch the non-commercial sources off (data/owner-approvals.json).
9. HARD RULE R1 (owner 12-21): the hosted copy differs from the engine only for licence, safety, brand or no-key, each listed in data/engine-differences.json; unlisted or stale fails tests/deploy/engine-differences.test.mjs.
10. HARD RULE R2 (owner 12-21): every engine /api route is open in the proxy or listed there; a new engine route turns that test red with its name. Never edit the test to pass it.

Everything else (rules, hooks, checks) is a cost: delete it unless it protects one of the lines above.
