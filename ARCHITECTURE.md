# ARCHITECTURE: how God's Atlas is built
How, not what (that is SPEC.md). Rewritten 2026-12-20 after the camera site was removed.

## Two parts
1. The map, live.godsatlas.com: the engine, unmodified, on one Hetzner server (`ops/deploy/docker-compose.yml` + `docker-compose.preview.yml`: engine, nginx `ops/proxy/nginx.allowlist.conf`, Cloudflare tunnel; no open port). Our name is applied at build time (`ops/deploy/rebrand-dist.mjs`), our extra layers are added as engine entries (`ops/deploy/engine-entries.json`).
2. The pages, godsatlas.com: an Astro static site in `site/` on Cloudflare Pages (project `worldtrafficcameras`). No backend, no database. Layer pages frame the map in the engine's embed mode; `/map/` forwards to the full engine.

Behind the proxy (engine way): `GEV_TRUSTED_PROXY_IPS` names nginx on the fixed `edge` network; nginx sends one X-Forwarded-For and limits each visitor on the quota routes (news, air quality, Mapillary).

## Data
Rule, in order: 1 the engine has a route or library entry: use it, delete our fetch. 2 the engine has nothing: our job, with the engine's host rules (limits, cache, backoff). Reasons: `data/engine-deviations.json`.
- `ops/importers/layers.mjs` fetches all our extra layers once per deploy into `data/conditions/layers.json`. `ops/importers/osm-lines.mjs` runs monthly (`osm-lines.yml`).
- Cameras: the engine's own camera layer, no list of ours (12-20). `ops/deploy/gev-exclusion.env` switches off the networks whose terms we may not use; `data/camera-registry/sources.json` holds the credits.
- Licences: `data/source-permissions.json`.

## What runs by itself
- `gev-update.yml` daily: newest upstream commit at least 3 days old. Only the build and the real server stack starting can hold it; everything else ships and turns the run red. It moves the pin (`ops/upstream-base.txt`), writes `ops/engine-needs.md` and starts `server-deploy.yml`. Undo = the old hash in `ops/upstream-base.txt`.
- `production.yml` daily: fetch layers, build, page gate, deploy, live check. `health.yml` and `map-freshness.yml` daily. `browser-layers.yml` weekly: every layer opened on phone and desktop, with screenshots.

## How a change is proven (SPEC S41)
1. Name the engine feature reused, or the DESIGN.md 0 row saying why ours stays.
2. Each data route answers real data (count > 0), not just 200; one request at a time.
3. Browser run on the live site, phone 390 px and desktop: data loads, no page error, no error label, card opens.
4. Claude looks at every flagged screenshot plus 10% at random; a fresh critic judges match to the engine and function. Not looked at = not checked.

## Guards
Claude hooks `ops/harness/`, git hooks `.githooks/`, tests `tests/` and `site/tests/`, secret scanning (`ops/harness/secret-scanning.mjs`).

## Single points of failure
- The Hetzner server: if it dies, the globe is blank; pages stay up.
- The Cloudflare account and `CLOUDFLARE_API_TOKEN`.
- `addOurLayers` (`ops/deploy/gev-static.vite.config.mjs`) throws if the engine's `catalog.js` changes shape; gev-update catches it first.
