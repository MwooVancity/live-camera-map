# ARCHITECTURE: how God's Atlas is built today
How, not what (that is SPEC.md). Every line checked against files or the live site on 2026-12-11.

## Parts
- Site: Astro static site in `site/`. Cloudflare Pages project `worldtrafficcameras` (godsatlas.com). No backend, no database.
- 3D map, two copies (owner 2026-12-11: keep the server; SPEC S10/S16):
  - MAIN: `godsatlas.com/map/` frames `live.godsatlas.com` = the Hetzner server behind a Cloudflare tunnel, running the FINISHED engine build (`ops/deploy/docker-compose.preview.yml`: vite build with our config + `ops/deploy/rebrand-dist.mjs`, then vite preview).
  - It has our layers, the God's Atlas header and the engine's live `/api` feeds (flights from adsb.lol). Deployed by hand: `server-deploy.yml` -> `ops/deploy/server-setup.sh`. Seen working 2026-12-12 (run 48916533955).
  - FALLBACK: `production.yml` builds the same engine as files into Pages project `worldtrafficcameras-map` (our layers, no live `/api` feeds, so no flights). The site frames it only if the server copy is unhealthy or a dev server.
- Data: JSON in `data/` written by `ops/importers/` (list: `run-all.json`). Layer snapshots: `data/conditions/layers.json`.
- Hetzner server: the main map (docker compose + cloudflared tunnel), cron `ops/deploy/gh-trigger.sh`, monthly OSM job.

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

## Schedules
- `production.yml` `47 */3`; `health.yml` :17/:47; `map-freshness.yml` hourly; `gev-update.yml` daily.
- GitHub drops most scheduled runs; server cron `gh-trigger.sh` dispatches them once `/root/.gh-dispatch-token` exists (owner).

## Guards
- Claude hooks in `ops/harness/` (pretool, prompt, skills, truth); git hooks `.githooks/`. Tests: `tests/`, `ops/harness/*.test.mjs`, `site/tests/`. Licences: `data/source-permissions.json`.

## Single points of failure
- Hetzner server: the live map and its tunnel (if it dies, /map/ is blank).
- Cloudflare account + `CLOUDFLARE_API_TOKEN`; `production.yml` does all refresh and deploy.
- `addOurLayers` throws if the upstream engine `catalog.js` changes shape.
