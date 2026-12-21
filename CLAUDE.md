# CLAUDE.md: God's Atlas (godsatlas.com)

We host the open-source God's Eye View engine (`gev/`, never edited) on the web, free. We are not the engine. Start with `plan.md`.

1. THE RULE (owner 12-21): when the engine repo adds or changes a layer, add its page (`site/src/lib/layers.mjs`) and take a screenshot of our map beside the engine run in a terminal (`npm --prefix gev run dev`, port 5173) for that layer (phone and desktop, looked at).
   Start the engine with the keys from `.env` in its process environment (never written into `gev/`); a layer whose key we do not have shows KEY REQUIRED there: expected. No layer is ready without that picture. `tests/registry/layer-links-engine.test.mjs` goes red and names any engine layer with no page.
2. Licences: every source has a row in `data/source-permissions.json` quoting its terms. Read the newest row before calling a licence closed or unknown.
3. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial.
4. Noindex until a fresh ChatGPT GO and Mike says "go live". Claude never flips it.
5. No page or map ever shows "God's Eye".
6. Engine fault (route down, key refused, layer blank, licence gap): write it in `EDGE-CASES.md`, tell Mike, no workaround. Never block an engine update; red CI is fixed the same day.

Everything else (rules, hooks, checks) is a cost: delete it unless it protects one of the six lines above.
