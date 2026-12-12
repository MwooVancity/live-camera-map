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
// E4 a rule names a deleted enforcer (scan-summary.mjs is session3b-scan's only caller; deleting that workflow would orphan it).
for (const [, p] of readFileSync(new URL('ops/harness/rules.mjs', root), 'utf8').matchAll(/'((?:ops|tests)\/[\w./-]+\.mjs)'/g)) assert.ok(existsSync(new URL(p, root)), `rules.mjs enforcer missing: ${p}`);
assert.ok(Object.values(wfs).some((y) => y.includes('ops/audit/scan-summary.mjs')), 'scan-summary.mjs (no-secrets enforcer) must stay run by a workflow');
console.log(`workflow-audit: ${Object.keys(wfs).length} workflows OK`);
