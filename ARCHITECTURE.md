# ARCHITECTURE: how God's Atlas is built today
How, not what (that is SPEC.md). Checked against files and the live site 2026-12-16.

## Parts
- Site: Astro static site in `site/`, Cloudflare Pages project `worldtrafficcameras` (godsatlas.com). No backend, no database.
- Map: `/map/`, layer and camera pages frame `live.godsatlas.com` (engine embed mode): the engine, unmodified, on one Hetzner server (`ops/deploy/docker-compose.yml` + `docker-compose.preview.yml`: engine, nginx `ops/proxy/nginx.allowlist.conf`, Cloudflare tunnel; no open port). Serves our layers, our name (`rebrand-dist.mjs`), the engine's live `/api`. No backup map (12-16).
- Behind the proxy (engine way, 12-16): `GEV_TRUSTED_PROXY_IPS` names nginx on the fixed `edge` network; nginx sends one X-Forwarded-For, drops Cloudflare headers, rate-limits news, air quality, Mapillary.
- Data: JSON in `data/` written by `ops/importers/` (list `run-all.json`); layer snapshots `data/conditions/layers.json`. These feed the static pages; the globe uses the engine's live feeds.
- Server cron: osm-monthly.sh. OSM lines: `osm-lines.yml`.

## Keeping current (owner 12-16: as live as possible, least owner input)
1. `gev-update.yml` daily: newest upstream commit at least 3 days old. Never blocked (owner 12-16): only build and the real server stack booting hold it; terms, tests, browser and brand leaks ship and turn the run red (Alerts step) for a same-day fix. 
   Our name and logo are applied on every build (`rebrand-dist.mjs`). Then it moves the pin (`ops/upstream-base.txt`), writes `ops/engine-needs.md` (new keys = owner, new settings and sources = Claude) and starts `server-deploy.yml`.
2. Red after 7 days stuck; undo = old hash in `ops/upstream-base.txt`. Each pin move: read in full every changed doc, changelog.d note, .env.example (git diff --name-only old..new); update DESIGN.md 0.
3. Owner-approved non-commercial sources: `data/owner-approvals.json` (ends when ads start).

## How a change is proven (SPEC S41)
0. Name the engine feature reused, or the DESIGN.md 0 row saying why ours stays.
1. Server: each data route answers real data (count > 0), not just 200; one request at a time.
2. Browser run on the live site (`tests/browser/engine-layers.browser.test.mjs`, browser-layers.yml), phone 390 px + desktop 1536 px, every layer: data loads, no page error, no error label (LOAD FAILED, KEY REQUIRED, unavailable), card opens; a screenshot per view.
3. Screenshots looked at: every flagged shot (error label, blank globe, no points) plus 10% at random, looked at by Claude; a fresh critic judges match to the engine and function, never picks a look (DESIGN.md 2b). A picture fail beats a machine pass.
4. Engine update: step 1 of "Keeping current", then 2-3 on the 10 most-used layers (todo): problems raise alerts, never hold the update.
5. Each run's id and pass/fail counts go in plan.md; not looked at = not checked.

## Data: the engine way (owner 12-12)
Rule for every data part, in order: 1 engine route or library entry exists: use it, delete our fetch. 2 engine loader runs at build (camera packs): `gevpacks.mjs`. 3 engine has nothing: keep our job with the engine's host rules (limits, cache, backoff). Deviations with reasons: `data/engine-deviations.json`.

## Schedules
`production.yml` once a day (owner 12-17; hand-started = code only, reuses data); `health.yml` :17/:47; `map-freshness.yml` daily (live map has every entry); `gev-update.yml` daily; `browser-layers.yml` scheduled.

## Guards
Claude hooks `ops/harness/`, git hooks `.githooks/`, tests `tests/`, `site/tests/`. Licences `data/source-permissions.json`. Secrets: GitHub secret scanning + push protection (`ops/harness/secret-scanning.mjs` in tests.yml).

## Single points of failure
- Hetzner server: if it dies, /map/ is blank (it restarts itself; uptime alert to the owner is an owner item).
- Cloudflare account + `CLOUDFLARE_API_TOKEN`; `production.yml` does all refresh and deploy.
- `addOurLayers` (`ops/deploy/gev-static.vite.config.mjs`) throws if the engine's `catalog.js` changes shape; gev-update catches it first.
