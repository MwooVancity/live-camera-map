// Audit 12-17 #40 #41: CI gates that could never fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { unreferencedTests } from '../../ops/harness/test-coverage.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const wf = readFileSync(join(root, '.github/workflows/gev-install-test.yml'), 'utf8');

// Run the workflow's own verdict line (the exact text CI runs) on a result.json.
const verdict = (r) => {
  const line = wf.split('\n').find((l) => l.includes('run: node -e') && l.includes('gevtest-out/result.json'));
  assert.ok(line, 'verdict step missing from gev-install-test.yml');
  const code = line.slice(line.indexOf('"') + 1, line.lastIndexOf('"')).replaceAll('\\\\', '\\'); // bash double-quote unescape
  const d = mkdtempSync(join(tmpdir(), 'gevv-')), f = join(d, 'result.json');
  writeFileSync(f, JSON.stringify(r));
  try { execFileSync(process.execPath, ['-e', code, f], { stdio: 'pipe' }); return 0; } catch (e) { return e.status; }
};
const good = { steps: [{ name: 'clone', ok: true }, { name: 'audit', ok: false }], url: 'localhost', desktop: { errors: [] }, phone: { errors: [] } };

test('#40 gev-install-test: no continue-on-error, and the verdict fails a broken run', () => {
  assert.doesNotMatch(wf, /^\s*continue-on-error:\s*true/m);
  assert.equal(verdict(good), 0);
  assert.equal(verdict({ ...good, steps: [{ name: 'npm ci', ok: false }] }), 1);
  assert.equal(verdict({ ...good, url: null }), 1);
  assert.equal(verdict({ ...good, browser: 'swiftshader died' }), 1);
  assert.equal(verdict({ ...good, phone: { errors: ['TypeError'] } }), 1);
  assert.equal(verdict({ ...good, desktop: undefined }), 1);
});

test('#41 a test named only in a git hook counts as not covered by CI', () => {
  const d = mkdtempSync(join(tmpdir(), 'cov41-'));
  mkdirSync(join(d, 'tests')); mkdirSync(join(d, '.github/workflows'), { recursive: true }); mkdirSync(join(d, '.githooks'));
  writeFileSync(join(d, 'tests/a.test.mjs'), ''); writeFileSync(join(d, 'tests/h.test.mjs'), '');
  writeFileSync(join(d, '.github/workflows/x.yml'), 'run: node --test tests/a.test.mjs');
  writeFileSync(join(d, '.githooks/pre-commit'), 'node --test tests/h.test.mjs');
  assert.deepEqual(unreferencedTests(d), ['tests/h.test.mjs']);
  assert.deepEqual(unreferencedTests(root), []);
});
