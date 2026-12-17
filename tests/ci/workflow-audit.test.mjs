// T14 (actions Q5 Q7 S11, 2026-12-12): workflow audit guards. Each assert fails without its guard.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../../', import.meta.url);
const wfDir = new URL('.github/workflows/', root);
const wfs = Object.fromEntries(readdirSync(wfDir).filter((f) => f.endsWith('.yml')).map((f) => [f, readFileSync(new URL(f, wfDir), 'utf8')]));

// E1 deleting a workflow or script leaves a dangling `node path` in another workflow: every repo script a workflow runs exists.
for (const [f, y] of Object.entries(wfs)) {
  for (const [, p] of y.matchAll(/node (?:--test |--check )?((?:ops|tests)\/[\w./-]+\.mjs)/g)) assert.ok(existsSync(new URL(p, root)), `${f} runs missing ${p}`);
}
// E2 a workflow with no trigger never runs and only looks alive.
for (const [f, y] of Object.entries(wfs)) assert.match(y, /^on:/m, `${f}: no on: trigger`);
// E3 (Q7) camera health leaves the deploy with no other job publishing health.json -> site loses statuses. Static site, no backend:
// only a job that deploys site/public/health.json can publish it, so the check must stay in a deploying workflow.
const publishers = Object.entries(wfs).filter(([, y]) => y.includes('ops/health/check.mjs') && y.includes('site/public/health.json') && /pages deploy/.test(y));
assert.ok(publishers.some(([f]) => f === 'production.yml'), 'Q7: production.yml must run ops/health/check.mjs and publish site/public/health.json (no separate publisher exists)');
// E4 a rule names a deleted enforcer file.
for (const [, p] of readFileSync(new URL('ops/harness/rules.mjs', root), 'utf8').matchAll(/'((?:ops|tests)\/[\w./-]+\.mjs)'/g)) assert.ok(existsSync(new URL(p, root)), `rules.mjs enforcer missing: ${p}`);
console.log(`workflow-audit: ${Object.keys(wfs).length} workflows OK`);

// Musk audit 12-16: browser-layers refreshes the home hero still in the layers job; health is daily on both hosts; drills start by hand.
{
  const y = wfs['browser-layers.yml'], layers = y.slice(y.indexOf('\n  layers:'), y.indexOf('\n  report:'));
  assert.match(layers, /node ops\/reports\/globe-shot\.mjs browser-report/, 'browser-layers must run globe-shot');
  assert.match(layers, /npm install[^\n]*\bsharp\b/, 'globe-shot needs sharp in the layers job');
  assert.match(layers, /git add -A site\/public\/globe-shots/, 'the new still must be committed');
  assert.match(y, /contents: write/, 'committing needs contents: write');
  assert.doesNotMatch(wfs['gev-update.yml'], /every 3 h/, 'production deploys once a day');
  const h = wfs['health.yml'];
  assert.match(h, /cron: '\d+ \d+ \* \* \*'/, 'health once a day');
  assert.match(h, /live-check\.mjs https:\/\/godsatlas\.com/);
  assert.match(h, /healthcheck\.mjs "\$\{HEALTH_BASE_URL:-https:\/\/live\.godsatlas\.com\}"/, 'map host always checked');
  for (const f of ['rollback-drill.yml', 'gev-install-test.yml']) assert.doesNotMatch(wfs[f], /^\s*(schedule|push|pull_request|workflow_run):/m, f + ' is hand-started only');
}

// 12-17 reviewer: an approved route answering 403 must fail the post-deploy health check.
{
  const { createServer } = await import('node:http');
  const { fileURLToPath } = await import('node:url');
  const { execFile } = await import('node:child_process');
  const srv = createServer((q, s) => { s.statusCode = 403; s.end(); }).listen(0);
  await new Promise((r) => srv.once('listening', r));
  // async: a sync child would block this process's server (healthcheck hangs).
  const out = await new Promise((r) => execFile(process.execPath, [fileURLToPath(new URL('ops/monitoring/healthcheck.mjs', root)), `http://127.0.0.1:${srv.address().port}`], (e, so) => r(so)));
  srv.close();
  assert.match(out, /HEALTH FAIL approved-route-open/, 'healthcheck must fail when /api/weather-effects answers 403');
}
