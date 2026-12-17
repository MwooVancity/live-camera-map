import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verdict } from './secret-scanning.mjs';
test('empty answer (CI token) warns, never crashes (it skipped every test for 2 days, 12-17)', () => { for (const r of ['', '\n', 'null']) assert.equal(verdict(r).code, 0); });
test('scanning off fails; on passes', () => {
  assert.equal(verdict('{"secret_scanning":{"status":"disabled"},"secret_scanning_push_protection":{"status":"enabled"}}').code, 1);
  assert.equal(verdict('{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}').code, 0);
});
