// Audit 12-17 #41: a CI gate that could never fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { unreferencedTests } from '../../ops/harness/test-coverage.mjs';


test('#41 a test named only in a git hook counts as not covered by CI', () => {
  const d = mkdtempSync(join(tmpdir(), 'cov41-'));
  mkdirSync(join(d, 'tests')); mkdirSync(join(d, '.github/workflows'), { recursive: true }); mkdirSync(join(d, '.githooks'));
  writeFileSync(join(d, 'tests/a.test.mjs'), ''); writeFileSync(join(d, 'tests/h.test.mjs'), '');
  writeFileSync(join(d, '.github/workflows/x.yml'), 'run: node --test tests/a.test.mjs');
  writeFileSync(join(d, '.githooks/pre-commit'), 'node --test tests/h.test.mjs');
  assert.deepEqual(unreferencedTests(d), ['tests/h.test.mjs']);
});
