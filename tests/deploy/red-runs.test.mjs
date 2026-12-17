// 12-16 root cause: site.yml failed for days but job-level continue-on-error showed it green, and production skipped
// and said success. Guard: these jobs carry no continue-on-error, and missing secrets fail the run instead of skipping.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../../.github/workflows/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

export function hiddenJobs(yml, names) {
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

test('guard catches a job-level continue-on-error', () => {
  assert.deepEqual(hiddenJobs('jobs:\n  site:\n    continue-on-error: true\n    runs-on: x\n', ['site']), ['site']);
  assert.deepEqual(hiddenJobs('jobs:\n  a:\n    runs-on: x\n  b:\n    continue-on-error: true\n', ['a']), []);
});

// 12-17: run-all.mjs exits 1 after STREAK_RED failed runs, but its step has continue-on-error, so nothing turned red.
// The deploy must still happen first (CLAUDE.md rule 10); a LAST step reads the step outcome and fails the run.
test('importer red streak turns the production run red after the deploy', () => {
  const y = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.match(y, /\n        id: importers\n        if: [^\n]*\n        continue-on-error: true\n[\s\S]*?run: node ops\/importers\/run-all\.mjs\n/);
  const deploy = y.split('\n  deploy:\n')[1].split(/\n  [\w-]+:\n/)[0];
  const steps = deploy.split('\n      - name: ');
  const last = steps[steps.length - 1];
  assert.match(last, /if: always\(\) && steps\.importers\.outcome == 'failure'\n\s+run: [^\n]*exit 1/);
  assert.ok(deploy.indexOf('steps.importers.outcome') > deploy.indexOf('Deploy to Cloudflare Pages'), 'red check runs after the deploy');
});
