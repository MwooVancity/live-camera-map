// Run: node --test tests/registry/atlas-gap.test.mjs   (hard rule R12: the weekly missing-work report)
import test from 'node:test';
import assert from 'node:assert/strict';
import { gaps } from '../../ops/reports/atlas-gap.mjs';

const base = { spec: [], perms: [], layers: { parts: {} }, candidates: [], rules: [], actions: {}, browser: null };
test('each kind of gap is reported with evidence and an action', () => {
  const list = gaps({ ...base,
    spec: [{ id: 'x', engine: { mode: 'none' }, geometry: 'unknown', perm: ['nope'], done: { browserProof: false } }],
    rules: [{ id: 'R99', rule: 'r', guard: 'g', status: 'todo' }],
    actions: { 'a.md': [{ id: 'P1', item: 'i', decision: 'owner', status: 'todo' }] },
    browser: { results: [{ id: 'ga-x', view: 'phone', status: 'broken' }] },
    candidates: [{ status: 'todo' }] });
  const what = list.map((x) => x.what).join('\n');
  for (const s of ['not drawn by the 3D engine', 'shape unknown', 'no browser proof', 'licence gate closed for nope', 'broken on the live map', 'hard rule R99', 'P1: i', '1 candidate'])
    assert.ok(what.includes(s), `missing: ${s}`);
  assert.equal(list[0].severity, 'high');
  for (const x of list) assert.ok(x.evidence && x.action && x.checkedAt);
});
test('nothing missing: only the candidate count line', () => assert.equal(gaps(base).length, 1));
