# ARCHITECTURE: how God's Atlas is built today
How, not what (that is SPEC.md). Every line checked against files or the live site on 2026-12-11.

## Parts
- Site: Astro static site in `site/`. Cloudflare Pages project `worldtrafficcameras` (godsatlas.com). No backend, no database.
- 3D map, two copies (owner 2026-12-11: keep the server; SPEC S10/S16):
  - MAIN: `godsatlas.com/map/` frames `live.godsatlas.com` = the Hetzner server behind a Cloudflare tunnel, running the finished engine build (`ops/deploy/docker-compose.preview.yml`: vite build + `rebrand-dist.mjs`, vite preview).
  - It has our layers, the God's Atlas header and the engine's live `/api` feeds (flights: OpenSky, owner 12-14). Deployed by `server-deploy.yml` (by hand, or map-freshness when entries are missing)..
  - FALLBACK: `production.yml` builds the same engine as files into Pages project `worldtrafficcameras-map` (our layers, no live `/api` feeds, so no flights). The site frames it only if the server copy is unhealthy or a dev server.
- Data: JSON in `data/` written by `ops/importers/` (list: `run-all.json`). Layer snapshots: `data/conditions/layers.json`.
- Hetzner server: the main map (compose + tunnel). Root cron: osm-monthly.sh; gh-trigger.sh (health, map-freshness) idle with no token. OSM lines: `osm-lines.yml` (var OVERPASS_UPSTREAMS).

## Static map build (production.yml)
1. `ops/deploy/build-map-sandboxed.sh` in Docker (node:24): `vite build` with `ops/deploy/gev-static.vite.config.mjs`; engine code gets only the public Mapillary token.
2. `addOurLayers` adds `ops/deploy/engine-entries.json` (from `ops/deploy/engine-layers.mjs`) to the engine catalog at build time; no `gev/` file changes.
3. Layer data from the site: `/engine-data/<id>.geojson` (`site/src/pages/engine-data/[id].geojson.js`, max 20,000 features).
4. `ops/deploy/build-static-map.mjs`: restricted data removed, snapshots added, noindex unless `LAUNCH=live`.
5. `tests/immutability/check.mjs`, then `wrangler pages deploy`. A failed map never blocks the site deploy.

## Data flow
1. `ops/importers/run-all.mjs` (each importer alone; failure keeps last rows; `clean()` drops bad rows).
2. `ops/health/check.mjs` -> `health.json`.
3. Site built (noindex unless `LAUNCH`=live), checked, deployed.
4. Browser loads static JSON and pictures straight from sources.

## Data: the engine way (owner 12-12)
Why: our Overpass job got the IP banned; the engine has polite fetch, cache, backoff. Audit: docs/archive/importer-vs-engine-2026-12-12.md; engine read: docs/archive/engine-read-2026-12-12.md.
Engine's own app (app.godseyeview.ai, REA 12-12) is paid and signed-in; page load fetches no layer data, layers load later from its `/api/*`.
Rule for every data part, in this order:
1. Engine has a route or library entry: use it (live server serves it; static copy via `gev-snapshots.mjs`). Delete our fetch.
2. Engine loader runs at build (camera packs): use `gevpacks.mjs`. Delete our importer.
3. Engine has nothing: keep our job, but copy the engine's rules for that host (operator-set servers, its limits, cache, backoff, no public fallback).
Status 12-12: 15 parts on the engine (whales, milair, wildfire switched); airquality, inat stay ours (engine is per view; snapshot = partial); MERGE 26 (13 layers + 13 camera importers); KEEP 68. osm-lines on rule 3 (25568f3).

## Schedules
- `production.yml` `47 */3`; `health.yml` :17/:47; `map-freshness.yml` hourly; `gev-update.yml` daily.
- GitHub drops most crons. Production's last job dispatches `rebuild-chain.yml`, which waits to 3 h after that start and dispatches production (12-14).

## Guards
- Claude hooks in `ops/harness/` (pretool, prompt, skills, truth); git hooks `.githooks/`. Tests: `tests/`, `ops/harness/*.test.mjs`, `site/tests/`. Licences: `data/source-permissions.json`.

## Single points of failure
- Hetzner server: the live map and its tunnel (if it dies, /map/ is blank).
- Cloudflare account + `CLOUDFLARE_API_TOKEN`; `production.yml` does all refresh and deploy.
- `addOurLayers` throws if the upstream engine `catalog.js` changes shape.
