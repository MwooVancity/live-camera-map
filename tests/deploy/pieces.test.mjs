// Run: node --test tests/deploy/pieces.test.mjs
// Guard: one data file over 25 MiB stopped deploy 48921746081 (evocm). pieces() cuts big arrays; nothing is lost.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pieces } from '../../site/src/lib/layer-pages.mjs';

test('a big array is cut under the limit and keeps every row in order', () => {
  const rows = Array.from({ length: 5000 }, (_, i) => ({ id: i, name: 'x'.repeat(50) }));
  const cut = pieces(rows, 20000);
  assert.ok(cut.length > 1);
  for (const p of cut) assert.ok(JSON.stringify(p).length <= 20000, 'piece too big');
  assert.deepEqual(cut.flat(), rows);
});
test('a small array stays one piece; empty stays one empty piece', () => {
  assert.equal(pieces([1, 2, 3]).length, 1);
  assert.deepEqual(pieces([]), [[]]);
});
