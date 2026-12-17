// Importer runner (plan item 28 stage 2): a failing importer is visible and never stops the others.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runAll, loadPlan, childEnv, allSecrets } from '../../ops/importers/run-all.mjs';
import { readFileSync } from 'node:fs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const plan = [{ id: 'a', script: 'a.mjs' }, { id: 'b', script: 'b.mjs', required: false }, { id: 'c', script: 'c.mjs' }, { id: 'd', script: 'd.mjs' }];

test('a failed required importer is reported, the others still run, and the failure is counted', () => {
  const ran = [];
  const exec = (cmd, args) => { const n = basename(args[0]); ran.push(n); return { 'a.mjs': { status: 1 }, 'b.mjs': { status: 2 }, 'c.mjs': { status: 0 }, 'd.mjs': { status: null, signal: 'SIGKILL' } }[n]; };
  const out = [];
  const { results, failedRequired } = runAll(plan, { exec, log: (m) => out.push(m), streaks: { a: 2, d: 2 } });
  assert.deepEqual(ran, ['a.mjs', 'b.mjs', 'c.mjs', 'd.mjs'], 'every importer ran after earlier failures');
  assert.deepEqual(results.map((r) => r.outcome), ['FAILED', 'FAILED', 'ok', 'TIMED OUT']);
  assert.equal(failedRequired, 2, 'a (required, failed 3rd run) and d (required, timed out 3rd run); b is optional');
  assert.ok(out.some((l) => l.startsWith('ERROR: a FAILED')) && out.some((l) => l.startsWith('warning: b FAILED')) && out.some((l) => l.startsWith('ERROR: d TIMED OUT')));
});

test('all ok means no failures', () => {
  const { failedRequired } = runAll(plan, { exec: () => ({ status: 0 }), log: () => {} });
  assert.equal(failedRequired, 0);
});

test('--only with an unknown id throws instead of silently running nothing', () => {
  assert.throws(() => runAll(plan, { only: ['zzz'], exec: () => ({ status: 0 }), log: () => {} }), /unknown importer id/);
});

test('the real plan: every script exists, ids are unique, every timeout is set', () => {
  const real = loadPlan();
  assert.equal(new Set(real.map((e) => e.id)).size, real.length);
  for (const e of real) { assert.ok(existsSync(join(ROOT, 'ops', 'importers', e.script)), `${e.id}: ${e.script} exists`); assert.ok(e.timeoutSec >= 30, `${e.id}: timeout`); }
});

test('a required importer failing once or twice is only a warning; the third run in a row is red; ok resets', () => {
  const one = [{ id: 'taiwanwra', script: 't.mjs' }];
  const streaks = {}; const out = [];
  const run = (status) => runAll(one, { exec: () => ({ status }), log: (m) => out.push(m), streaks }).failedRequired;
  assert.equal(run(1), 0); assert.equal(run(1), 0);
  assert.ok(out.some((l) => l.startsWith('warning: taiwanwra FAILED')) && !out.some((l) => l.startsWith('ERROR')));
  assert.equal(run(1), 1, 'third failure in a row turns red');
  assert.ok(out.some((l) => l.startsWith('ERROR: taiwanwra FAILED') && l.includes('3 run(s)')));
  assert.equal(run(0), 0); assert.equal(streaks.taiwanwra, 0, 'a success resets the streak');
  assert.equal(run(1), 0, 'one new failure after a success is a warning again');
});

test('each importer gets only its own API keys (audit item 47)', () => {
  const p = [{ id: 'x', secrets: ['A_KEY'] }, { id: 'y', secrets: ['B_KEY'] }, { id: 'z' }];
  const env = { A_KEY: 'a', B_KEY: 'b', PATH: 'p' };
  assert.deepEqual(childEnv(p[0], allSecrets(p), env), { A_KEY: 'a', PATH: 'p' });
  assert.deepEqual(childEnv(p[2], allSecrets(p), env), { PATH: 'p' });
});

test('every key production.yml passes to run-all is listed in some run-all.json row', () => {
  const yml = readFileSync(join(ROOT, '.github', 'workflows', 'production.yml'), 'utf8');
  const keys = [...yml.matchAll(/^\s+([A-Z0-9_]+): \$\{\{ secrets\.\1 \}\}/gm)].map((m) => m[1]).filter((k) => !k.startsWith('CLOUDFLARE'));
  assert.ok(keys.length >= 12, `found ${keys.length}`);
  const listed = allSecrets(loadPlan());
  for (const k of keys) assert.ok(listed.includes(k), `${k} is not in any run-all.json secrets list, so no importer would receive it`);
});

test('taiwanwra is optional with a recorded reason (unreachable from GitHub runners, 12-17)', async () => {
  const { readFileSync } = await import('node:fs');
  const j = JSON.parse(readFileSync(new URL('../../ops/importers/run-all.json', import.meta.url), 'utf8'));
  const x = (j.importers || j).find((i) => i.id === 'taiwanwra');
  assert.equal(x.required, false); assert.match(x.why, /unreachable from GitHub runners/);
});
