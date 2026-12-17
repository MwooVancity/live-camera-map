import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verdict } from './secret-scanning.mjs';
const now = Date.parse('2026-12-17T00:00:00Z');
test('empty answer (CI token) FAILS without a fresh laptop "on" record (it was a fake pass, 12-17)', () => {
  for (const r of ['', '\n', 'null']) assert.equal(verdict(r, null, now).code, 1);
  assert.equal(verdict('', { date: '2026-12-01T00:00:00Z', result: 'on' }, now).code, 1, 'stale record');
  assert.equal(verdict('', { date: '2026-12-16T00:00:00Z', result: 'off' }, now).code, 1, 'record says off');
  assert.equal(verdict('', { date: 'garbage', result: 'on' }, now).code, 1, 'bad date');
  assert.equal(verdict('', { date: '2026-12-16T00:00:00Z', result: 'on' }, now).code, 0, 'fresh laptop record');
});
test('scanning off fails; on passes', () => {
  assert.equal(verdict('{"secret_scanning":{"status":"disabled"},"secret_scanning_push_protection":{"status":"enabled"}}').code, 1);
  assert.equal(verdict('{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}').code, 0);
});
