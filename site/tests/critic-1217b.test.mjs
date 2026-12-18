// 12-17 launch re-review (critic): Oulu showed the raw road code "vt4". Wording matches lib/corridors.mjs ('Highway 4 (vt4)').
import test from 'node:test';
import assert from 'node:assert/strict';
import { cameras, roadText } from '../src/lib/data.mjs';

test('Finnish road codes read as road classes, code kept', () => {
  assert.equal(roadText('vt4'), 'Highway 4 (vt4)');
  assert.equal(roadText('kt50'), 'Road 50 (kt50)');
  assert.equal(roadText('st101'), 'Road 101 (st101)');
  assert.equal(roadText('I-5'), 'I-5', 'other roads untouched');
  assert.deepEqual(cameras.filter((c) => c.regionSlug === 'finland' && /^(vt|kt|st|yt)\d+$/.test(c.road || '')), []);
});
