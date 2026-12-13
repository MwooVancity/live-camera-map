// 12-13: the web licence check marked Estonia, UK fuel, TfL buses and UCDP "unknown" although each agency had
// already said yes by email (data/permission-requests.json). A tracker row may not stay unknown when its agency
// answered yes. Run: node --test tests/registry/licence-email-sync.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rows = JSON.parse(readFileSync('data/gap-candidates.json', 'utf8')).rows;
const req = JSON.parse(readFileSync('data/permission-requests.json', 'utf8'));
const asks = Array.isArray(req) ? req : Object.values(req).find(Array.isArray);
export const stale = (rows, asks) => asks
  .filter((a) => a.status === 'answered' && /^yes/.test(a.answer || ''))
  .map((a) => rows.find((r) => r.id === a.id))
  .filter((r) => r && r.commercial === 'unknown')
  .map((r) => r.id);

test('no tracker row stays "unknown" when its agency answered yes by email', () => {
  assert.deepEqual(stale(rows, asks), []);
});
test('control: an emailed yes left unknown is caught', () => {
  assert.deepEqual(stale([{ id: 'x', commercial: 'unknown' }], [{ id: 'x', status: 'answered', answer: 'yes' }]), ['x']);
});
