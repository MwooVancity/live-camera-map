// Owner Musk audit 12-17: 5 red production runs came from code tests at minute 28. Code tests run in tests.yml on push,
// that job turns red, and every test file runs on push (tests.yml or immutability.yml), so none hides in a hand list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const wf = (n) => readFileSync(new URL(`../../.github/workflows/${n}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const t = wf('tests.yml'), prod = wf('production.yml'), imm = wf('immutability.yml');
const moved = ['ops/harness/guide-gate.test.mjs', 'ops/harness/politeness.test.mjs', 'ops/harness/one-background.test.mjs', 'ops/harness/scale.test.mjs'];

test('code-only tests run in tests.yml, not in the production deploy', () => {
  for (const f of moved) { assert.ok(t.includes(f), 'tests.yml runs ' + f); assert.ok(!prod.includes(f), 'production no longer runs ' + f); }
  assert.match(prod, /node ops\/harness\/page-gate\.mjs site\/dist/, 'production keeps page-gate');
  assert.match(prod, /live-check\.mjs https:\/\/godsatlas\.com/, 'production keeps live checks');
});

test('tests.yml fails loudly', () => {
  assert.doesNotMatch(t, /continue-on-error/);
});

test('every test file (except the 10-min browser run) runs on push in tests.yml or immutability.yml', () => {
  const walk = (d) => readdirSync(new URL(`../../${d}/`, import.meta.url), { withFileTypes: true }).flatMap((e) => e.name === 'node_modules' ? [] : e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
  const files = [...walk('tests'), ...walk('ops')].filter((f) => f.endsWith('.test.mjs') && !f.endsWith('.browser.test.mjs'));
  assert.ok(files.length > 100);
  const missing = files.filter((f) => !t.includes(f) && !imm.includes(f));
  assert.deepEqual(missing, [], 'add these to tests.yml');
  for (const f of ['ops/harness/video-gate.test.mjs', 'ops/harness/hook-truth.test.mjs', 'ops/harness/motion.test.mjs']) assert.ok(t.includes(f), f);
});

test('docs/ pushes skip tests.yml and immutability.yml; root .md files still run tests (verifier 12-17: tests read CLAUDE.md, SPEC.md...)', () => {
  for (const [n, y] of [['tests.yml', t], ['immutability.yml', imm]]) assert.match(y, /\n  push:\n    paths-ignore: \['docs\/\*\*'\]/, n);
});

test('secret-scanning is the last step of tests.yml, so it can never skip the tests (verifier 12-17)', () => {
  const steps = t.split('\n      - ').slice(1);
  assert.match(steps.at(-1), /secret-scanning\.mjs/);
});

test('every workflow has a top-level permissions block (audit item 51)', () => {
  for (const n of readdirSync(new URL('../../.github/workflows/', import.meta.url)).filter((f) => f.endsWith('.yml'))) {
    const y = wf(n);
    assert.match(y, /^permissions:/m, `${n} has no top-level permissions block`);
  }
});
