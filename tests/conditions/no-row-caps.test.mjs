// A1 reopened 12-12: importers cut rows before the map saw them (fuelfr 1,500 of 8,289; wrecks 40 of 311), and the
// "showing X of Y" check could not see it. The map holds 20,000 per layer, so these readers keep every row.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS } from '../../ops/importers/layers.mjs';

for (const id of ['fires', 'wrecks', 'news', 'whales', 'ships', 'fuelfr']) {
  test(`${id}: reader keeps every row (no fixed .slice cap)`, () => {
    assert.doesNotMatch(String(PARTS[id].read), /\.slice\(0, ?\d{2,}\)/);
  });
}
