// 12-16 root cause: site.yml failed for days but job-level continue-on-error showed it green, and production skipped
// and said success. Guard: these jobs carry no continue-on-error, and missing secrets fail the run instead of skipping.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../../.github/workflows/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function hiddenJobs(yml, names) {
  const jobs = yml.slice(yml.indexOf('jobs:'));
  return names.filter((n) => { const m = new RegExp(`^  ${n}:\\n([\\s\\S]*?)(?=^  [\\w-]+:\\s*$|(?![\\s\\S]))`, 'm').exec(jobs); return !m || /^    continue-on-error:/m.test(m[1]); });
}

test('site.yml and production configured/deploy turn the run red on failure', () => {
  assert.deepEqual(hiddenJobs(read('site.yml'), ['site']), []);
  assert.deepEqual(hiddenJobs(read('production.yml'), ['configured', 'deploy']), []);
});

test('missing Cloudflare secrets fail production instead of skipping it', () => {
  const cfg = /  configured:[\s\S]*?\n  deploy:/.exec(read('production.yml'))[0];
  assert.match(cfg, /ok=false[^\n]*exit 1/);
});

// from gate-steps.test.mjs (12-12): licence, noindex and brand gates stand before or right after a deploy; none may be dropped or fail quietly
test('every deploy gate is in production, and no step of the deploy job hides a failure', () => {
  const deploy = /\n  deploy:\n[\s\S]*?(?=\n  [\w-]+:\n)/.exec(read('production.yml'))[0].replace(/^\s*#.*$/gm, '');
  for (const g of ['tests/immutability/check.mjs', 'tests/licensing/licensing.test.mjs', 'ops/lint/preflight.mjs', 'ops/harness/page-gate.mjs site/dist', 'ops/harness/deploy-noindex.mjs', 'https://www.godsatlas.com/', 'ops/deploy/live-check.mjs https://godsatlas.com']) assert.ok(deploy.includes(g), g);
  assert.doesNotMatch(deploy, /continue-on-error/);
});
