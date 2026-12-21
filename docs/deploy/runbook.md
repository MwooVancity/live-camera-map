# Deploy runbook

What runs today (2026-12-20). Old hand-run Docker steps: git history of this file (the 12-11 copy was deleted 12-20).

## How production deploys
- `.github/workflows/production.yml`: once a day or by hand. Order: gates (noindex, immutability, licensing, preflight), a passing site.yml run, build, page gate, upload to Cloudflare Pages project `worldtrafficcameras`, live check.
- Hidden from search unless repo variable LAUNCH is exactly `live`.
- The map server (live.godsatlas.com): `.github/workflows/server-deploy.yml`, by hand or started by gev-update (SSH to SERVER_HOST, `ops/deploy/server-setup.sh`, health check, browser check).

## Re-run a failed deploy
- `gh workflow run production.yml` (or Actions tab > production > Run workflow). Runs queue, never cancel (concurrency group `production`).
- The deploy job in production.yml and the tests in site.yml turn the run red when they fail. Some other jobs use continue-on-error: read the job results, not the badge.

## Rollback
- Site: Cloudflare dashboard > Workers & Pages > the project > Deployments > an earlier one > Rollback. Or run the GitHub workflow rollback-drill (S24), which rolls back one release, checks it, and rolls forward; to stay on the older one, stop after its rollback step.
- Code, config or committed data: `git revert <commit>`, push, re-run production.yml. Files in `data/` are in git, so the older snapshot comes back with the revert.
- Map server, normal way: `git revert` the bad commit, push, run server-deploy.yml (the free keys come from GitHub secrets). Emergency only, on the server: the command below starts without AISSTREAM/FIRMS/OPENAQ/MAPILLARY keys (never stored on the server), so ships, fires, air quality and Mapillary stay dark until the next deploy (verifier be2dda5).
- Map server: `ops/deploy/server-setup.sh` keeps the last good map image as `ga-map:previous` (12-17: the map is built into its image). On the server: `GEV_IMAGE_TAG=previous docker compose -f ops/deploy/docker-compose.yml -f ops/deploy/docker-compose.preview.yml up -d --no-build --force-recreate --wait`, then `node ops/monitoring/healthcheck.mjs https://live.godsatlas.com`.

## Kill switch
- Map server: `docker compose -f ops/deploy/docker-compose.yml stop proxy` on the server (back on: `start proxy`). Never publish the engine's port.
- A restricted source found live: switch it off first, then add it to `deny` in `data/proxy-allowlist.json` and `ops/proxy/nginx.allowlist.conf` (keep both in sync) and to `data/exclusion-map.json`; run `tests/exclusion`. Never edit the upstream folder.
