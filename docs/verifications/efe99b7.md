# Verification efe99b7 (2026-12-17): PASS

- tests/deploy/compose-lint.test.mjs: all pass; new regex is false on the parent server-setup.sh (test fails without the fix).
- Service is named `gev` in ops/deploy/docker-compose.yml.
- dist is not a volume (preview file mounts only `../..:/ga:ro`), so a recreated container starts without dist/.ga-built and builds.
- No double image build (`--force-recreate` without `--build`); `--wait` keeps the healthcheck wait (start_period 600s); proxy is recreated on the next line; rollback tagging reads gev-pinned:current after, unaffected.

Non-blocking:
- On a new commit GA_BUILD already recreates gev in the first `up`, so the vite build runs twice (about 2x deploy time). Root cause of why GA_BUILD did not trigger a rebuild on 12-16 is not proven (guess).
- Every deploy now has map downtime for the whole in-container build (old container stopped first).
- Test only checks the line exists, not its order (before proxy, after first up).
