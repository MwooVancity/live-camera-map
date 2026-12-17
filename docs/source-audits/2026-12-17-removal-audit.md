# Removal audit 2026-12-17 (read-only; gev/ untouched)

Method: every file under ops/, data/ (top level + one subfolder level), .github/workflows/ was searched by name in all code/config files
(.mjs/.js/.astro/.json/.yml/.sh/.conf/.env, excluding gev/, node_modules, docs/, ops/logs, graphify-out, worktrees). Script:
scratchpad refs.mjs (not kept). Then each hit was opened to tell a real reader (import/run/readFile) from a comment.
"Test-only" = the only reader is its own test; deleting means deleting that test too (batch 2, not batch 1).

## 1. Workflows (12)

| Workflow | Trigger | Produces | Who reads output | Verdict |
|---|---|---|---|---|
| production.yml | daily cron + manual | importers (run-all.mjs:92), health.json (:104), scoreboard (:142), site build + Cloudflare deploy, live-check (:209), live-feeds (:223) | the live site | KEEP |
| tests.yml | push/PR | code tests, site build (:25-28), nginx -t (:22), secret scan (:133) | red/green only | KEEP |
| site.yml | push on site/**, registry, importers/lib | site build again + `npm test` (site.yml:33) + page-gate (:35) + preflight (:36) | red/green only; production.yml, harness.test, site-ci.test, red-runs.test name it | MERGE into tests.yml (add site `npm test` + page-gate; tests.yml already builds the site) |
| immutability.yml | push/PR | gev untouched check, preflight, deploy tests (:19-24) | red/green | KEEP (could MERGE into tests.yml later: same trigger) |
| gev-update.yml | daily cron | moves gev pin, ops/engine-needs.md, builds (:63) + compose (:87) + map smoke | commit to main | KEEP; step `build` (:63) runs the retired static map, see item 5 |
| server-deploy.yml | manual (+ map-freshness) | live.godsatlas.com via SSH (:102), healthcheck (:108), map-smoke | the live map | KEEP |
| map-freshness.yml | daily cron | starts server-deploy if live bundle lacks an entry (map-entries-check.mjs) | server-deploy | KEEP |
| health.yml | daily cron | live-check + healthcheck on live sites (:23,:27) | red/green | KEEP |
| browser-layers.yml | weekly cron + manual | browser report, globe shots pushed (:44-48), gap-report (:73) | data/gap-report.json read by atlas-gap/.claude workflow | KEEP |
| osm-lines.yml | monthly cron | data/reference/osm-lines.json commit (:24-34) | ops/importers/layers.mjs? (osm-lines.json read by osm-lines.mjs + test only) | KEEP (unsure who renders osm-lines.json beyond the importer) |
| gev-install-test.yml | manual | gevtest-out/result.json artifact | evidence for data/gev-install/ | KEEP |
| rollback-drill.yml | manual | Cloudflare rollback drill | nothing (a drill) | KEEP (manual, 0 CI minutes unless run) |

## 2. Importers (38 top-level .mjs, 31 lib/*.mjs)

All 32 entries in ops/importers/run-all.json are run by production.yml:92. Their outputs: camera rows in data/camera-registry/cameras.json
(read by site/src/lib/data.mjs and 80+ files) or data/conditions/*.json (read by site/src/lib/live.mjs:19 `condDir()`, nws-* via `nws-${slug}` at live.mjs:134,179;
layers.json by site/src/lib/layer-pages.mjs:50 and ops/deploy/engine-layers.mjs:30). KEEP all run-all entries.

Not in run-all.json:

| Script | Who runs/reads | Verdict |
|---|---|---|
| nsw.mjs | nobody runs it; tests/registry/importers-listed.test.mjs:14 says "replaced 12-12 by lib/gevpacks.mjs; kept for its tests and as a fallback". lib/nsw.mjs IS read by site/src/lib/pages.mjs:12 | DELETE nsw.mjs + its test cases (batch 2); KEEP lib/nsw.mjs |
| osm-lines.mjs | osm-lines.yml:24 | KEEP |
| places.mjs | manual (writes data/places.json, read by site/scripts/build-search.mjs, site/src/lib/data.mjs) | KEEP (rebuild tool for a live file) |
| nws-marine-centres.mjs | manual one-time (writes data/reference/nws-marine-centres.json, read by layers.mjs) | KEEP (rebuild tool) |
| new-source.mjs + lib/source-patch.mjs + patches/*.patch.json | manual scaffold; patches read by their tests | KEEP (unsure; scaffolding tool, owner process) |
| lib/duplicates.mjs | only tests/registry/duplicates.test.mjs | unsure (test-only); not batch 1 |
| lib/odot-tripcheck.mjs | gevpacks.mjs | KEEP |

## 3. data/ JSON (25 top level, 82 in subfolders)

| File | Reader (evidence) | Verdict |
|---|---|---|
| camera-registry/cameras.json, sources.json | site, exports, health, deploy (80+ refs) | KEEP |
| camera-registry/import-report.json, -drivebc.json | site/src/lib/data.mjs:18-19 | KEEP |
| camera-registry/import-report-<other>.json (36) | rewritten every deploy by commitSource (e.g. gevpacks.mjs:70 `import-report-${p.sourceId}`); read by own tests or nobody | KEEP (regenerated each run; deleting changes nothing) |
| conditions/*.json (20) | live.mjs:19 reads the folder; layers.json by layer-pages.mjs:50 | KEEP |
| reference/*.json (10) | ops/importers/layers.mjs (all); osm-lines by osm-lines.mjs | KEEP |
| gev-install/*.json (6) | no code reader; guide-gate.mjs:72 allows data/gev-install/* as claim source (guides cite summary.txt) | unsure: evidence, KEEP |
| health/health.json | site/src/lib/health.mjs, production.yml | KEEP |
| health/health.sample.json | ops/health/check.mjs, tests | KEEP |
| accounts.json | ops/deploy/gev-needs.mjs | KEEP |
| browser-proof.json | ops/deploy/layers-spec.mjs, ops/reports/scoreboard.mjs | KEEP |
| coverage.json | ops/importers/layers.mjs, new-source | KEEP |
| engine-deviations.json, our-drawn.json, engine-docs-read.json | own registry tests; required by CLAUDE.md rules 1, 7 | KEEP (rule files) |
| exclusion-map.json, proxy-allowlist.json, route-inventory.json | exclusion/security tests, nginx conf, build-static-map | KEEP |
| gap-candidates.json, gap-report.json, layer-index.json | site/src/lib/layer-registry.mjs, layer-pages.mjs, atlas-gap | KEEP |
| gev-design-tokens.json | site/src/layouts/Base.astro | KEEP |
| gev-parity.json | ops/audit/gev-file-coverage.mjs, site/tests/design.test.mjs | KEEP |
| host-limits.json | ops/importers/layers.mjs | KEEP |
| owner-approvals.json, permission-requests.json, source-permissions*.json, world-coverage.json | licence gates (CLAUDE.md rule 3), audit scripts | KEEP |
| places.json | site/scripts/build-search.mjs, site/src/lib/data.mjs | KEEP |
| scoreboard.json | production.yml:142 copies to site/public | KEEP |
| secret-scanning-check.json | ops/harness/secret-scanning.mjs | KEEP |
| source-cards.json | site/src/pages/sources/index.astro | KEEP |
| visual-parity.json | only ops/reports/visual-parity.mjs (writer) + tests/registry/visual-parity.test.mjs | DELETE with writer + test (batch 2) |

## 4. ops/ scripts (79 .mjs/.sh outside importers, logs, graphify-out)

| Path | Who runs it | Verdict |
|---|---|---|
| ops/harness/* | .claude/settings.json hooks (hook-*.mjs), tests.yml, production.yml (deploy-noindex, page-gate) | KEEP |
| ops/budget/check.mjs, budgets.json | many workflows | KEEP |
| ops/deploy/live-check, map-smoke, map-entries-check, noindex-copy, gev-needs, gev-update-gate, server-setup.sh, docker-compose*.yml, gev-exclusion.env, engine-entries.json, engine-layers.mjs, gibs-legend.mjs, layers-spec.mjs, ga-cameras.mjs, rebrand-dist.mjs, gev-static.vite.config.mjs | workflows / compose / site imports | KEEP |
| ops/health/*, ops/monitoring/* | production.yml, health.yml, server-deploy.yml | KEEP |
| ops/lint/preflight* | immutability/production/site.yml | KEEP |
| ops/exports/camera-exports.mjs | site/scripts/build-exports.mjs | KEEP |
| ops/gevtest/install-test.mjs | gev-install-test.yml | KEEP |
| ops/observability/* | site/src/pages/observability/iceland/index.astro reads its output | KEEP |
| ops/proxy/nginx.allowlist.conf | docker-compose.yml, tests.yml:22 | KEEP |
| ops/reports/atlas-gap, globe-shot, scoreboard | browser-layers.yml, production.yml | KEEP |
| ops/reports/browser-proof.mjs | manual (writes data/browser-proof.json which deploy reads) | KEEP |
| ops/reports/visual-parity.mjs | nobody; only its test | DELETE (batch 2) |
| ops/reports/phone-shot.mjs | nobody (0 references) | DELETE (batch 1) |
| ops/audit/route-inventory.mjs | nobody runs it; writes data/route-inventory.json read by tests/security | unsure, KEEP (regenerates a tested file) |
| ops/audit/* other | tests, build-inventory chain | KEEP |
| ops/history/snapshots.mjs | only tests/history/snapshots.test.mjs (tests.yml:35); no production import | DELETE with its test (batch 2) |
| ops/video/*, ops/worktree/worktree.mjs | ops/harness/video-gate.mjs; .claude/workflows/atlas-finish.js | KEEP |
| ops/camera-health/.gitkeep | empty folder, 0 references | DELETE (batch 1) |
| ops/logs/, ops/graphify-out/ | git-ignored, local only | local cleanup only, not a repo change |

## 5. Known dead candidates

| Path | Finding | Verdict |
|---|---|---|
| ops/deploy/build-static-map.mjs | NOT dead: run by gev-update.yml:63 via build-map-sandboxed.sh:15; imported by rebrand-dist.mjs:10 (`rebrand`), ga-cameras.mjs:9 (`cctvSources, registryRows`), and tests compose-lint, ga-cameras, rebrand-dist, static-map (static-map.test runs in immutability.yml:24 and gev-update.yml:70) | DELETE after move (batch 2) |
| ops/deploy/gev-snapshots.mjs | imported only by build-static-map.mjs:12 and static-map.test; layers.mjs:176,342 and wildfire.mjs:27 mention it in comments only | DELETE with build-static-map (batch 2) |
| ops/deploy/build-map-sandboxed.sh | run by gev-update.yml:63 ("Build it as the deploy does": but the deploy no longer builds this) | DELETE after replacing that step (batch 2) |
| ops/deploy/map-sw/* | used only by build-static-map.mjs, build-map-sandboxed.sh, tests/deploy/map-sw.test.mjs | DELETE with static map (batch 2) |
| ops/deploy/gev-static.vite.config.mjs | used by docker-compose.preview.yml:32 (live server build) and .claude/launch.json:13 | KEEP |

## Batch 2 moves

1. Static map: move `rebrand()` into rebrand-dist.mjs and `registryRows()`/`cctvSources()` into ga-cameras.mjs; repoint tests compose-lint, ga-cameras, rebrand-dist; in gev-update.yml replace step `build` (:63) with the compose build it already does at :87 and drop static-map/map-sw tests from :70 and immutability.yml:24; then delete build-static-map.mjs, gev-snapshots.mjs, build-map-sandboxed.sh, map-sw/, tests/deploy/static-map.test.mjs, tests/deploy/map-sw.test.mjs; fix comments in layers.mjs/wildfire.mjs.
2. site.yml: add site `npm test` + page-gate + preflight to tests.yml; delete site.yml; update production.yml, harness.test, site-ci.test, red-runs.test, hard-rules.json references.
3. Test-only code: delete ops/history/snapshots.mjs + test; ops/reports/visual-parity.mjs + data/visual-parity.json + test; ops/importers/nsw.mjs + its cases (keep lib/nsw.mjs); remove their lines from tests.yml and importers-listed.test.mjs.
