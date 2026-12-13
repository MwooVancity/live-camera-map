# Deploy runbook

What runs today (2026-12-11). Old hand-run Docker steps: docs/archive/runbook-before-trim-2026-12-11.md.

## How production deploys
- `.github/workflows/production.yml`: every 3 h (cron `47 */3 * * *`) or by hand. Skips unless secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID exist.
- Order: gates (noindex, immutability, licensing, preflight) -> importers (`ops/importers/run-all.mjs`) -> camera health check -> map build -> stops unless the latest site.yml job on main passed -> page gates -> build -> deploy.
- Site goes to Cloudflare Pages project `worldtrafficcameras` (godsatlas.com, www). Static map goes to project `worldtrafficcameras-map`.
- Hidden from search unless repo variable LAUNCH is exactly `live`.
- The map server (live.godsatlas.com) deploys only by hand: `.github/workflows/server-deploy.yml` (SSH to SERVER_HOST, runs `ops/deploy/server-setup.sh` with docker compose, then a health check and a browser check).

## Re-run a failed deploy
- `gh workflow run production.yml` (or Actions tab > production > Run workflow). Runs queue, never cancel (concurrency group `production`).
- A hand-started run reuses a live health.json under 3 h old, so it is faster than the scheduled one.
- Jobs use continue-on-error, so a run can say "success" while a step failed: read the steps, not the badge.

## Rollback
- Site or static map: Cloudflare dashboard > Workers & Pages > the project > Deployments > an earlier one > Rollback. Or run the GitHub workflow rollback-drill (S24), which rolls back one release, checks it, and rolls forward; to stay on the older one, stop after its rollback step.
- Code, config or committed data: `git revert <commit>`, push, re-run production.yml. Files in `data/` are in git, so the older snapshot comes back with the revert.
- Map server: `ops/deploy/server-setup.sh` keeps the last good image as `gev-pinned:previous`. On the server: `GEV_IMAGE_TAG=previous docker compose -f ops/deploy/docker-compose.yml up -d --no-build --force-recreate --wait`, then `node ops/monitoring/healthcheck.mjs https://live.godsatlas.com`.

## Kill switch
- Map server: `docker compose -f ops/deploy/docker-compose.yml stop proxy` on the server (back on: `start proxy`). Never publish the engine's port.
- A restricted source found live: switch it off first, then add it to `deny` in `data/proxy-allowlist.json` and `ops/proxy/nginx.allowlist.conf` (keep both in sync) and to `data/exclusion-map.json`; run `tests/exclusion`. Never edit the upstream folder.

## When Docker Hub or an importer fails
- The map build pulls `node:24-bookworm` from Docker Hub (`ops/deploy/build-map-sandboxed.sh`). Run 48865792779 (2026-12-11): auth.docker.io answered 504, map build exit 125, map not deployed, site still deployed, run red from the last step. Fix: wait, re-run production.yml once. The previous map deploy keeps serving.
- A failed importer keeps its last committed rows and never stops the deploy (`required` in `ops/importers/run-all.json` only picks error vs warning). Read its annotation; never retry a 429 or 403 (CLAUDE.md).

## Server cron (2.29.115.21)
GitHub drops most scheduled runs, so the server starts them (`ops/deploy/gh-trigger.sh`; needs `/root/.gh-dispatch-token`; one request per run, no retries):
- `47 */3 * * *` production.yml; `17,47 * * * *` health.yml; `17 * * * *` map-freshness.yml.
- `0 3 2 * *` `ops/deploy/osm-monthly.sh` (monthly OpenStreetMap points, disk and memory guards).
- `/etc/cron.weekly/wtc-docker-prune`: prunes Docker images and build cache older than 7 days (from `server-setup.sh`).
