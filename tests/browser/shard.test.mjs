import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shard, merge } from './shard.mjs';

test('every item lands in exactly one of n shards', () => {
  const items = Array.from({ length: 316 }, (_, i) => i);
  const all = [1, 2, 3, 4].flatMap((i) => shard(items, `${i}/4`));
  assert.deepEqual(all.sort((a, b) => a - b), items);
});
test('no --shard keeps everything; a bad spec throws', () => {
  assert.equal(shard([1, 2, 3]).length, 3);
  assert.throws(() => shard([1], '0/4'));
  assert.throws(() => shard([1], '5/4'));
  assert.throws(() => shard([1], 'x'));
});
test('merge refuses a missing or empty shard, keeps every result', () => {
  const r = (n, t) => ({ map: 'm', checkedAt: t, results: Array(n).fill({ id: 'a' }) });
  assert.throws(() => merge([r(2, '1')], 2));
  assert.throws(() => merge([r(2, '1'), r(0, '2')], 2));
  const m = merge([r(2, '1'), r(3, '2')], 2);
  assert.equal(m.results.length, 5);
  assert.equal(m.checkedAt, '2');
});
