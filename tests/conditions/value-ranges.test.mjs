// S19 12-12: numbers outside physical limits are blanked (null) and logged; the row stays (never drop good data).
import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, RANGES } from '../../ops/importers/layers.mjs';

test('impossible values become null, the row and its good values stay', () => {
  const logs = [];
  const x = clean('quakes', { rows: [{ lat: 1, lon: 2, mag: 47, depth: 10 }, { lat: 3, lon: 4, mag: 5.1 }] }, (m) => logs.push(m));
  assert.equal(x.rows.length, 2);
  assert.equal(x.rows[0].mag, null);
  assert.equal(x.rows[1].mag, 5.1);
  assert.match(logs.join('\n'), /quakes: blanked 1 value.*mag/);
});
test('percent over 100 and negative speed are blanked', () => {
  const x = clean('t', { rows: [{ lat: 1, lon: 1, contained: 300, kmh: -5, pct: 50 }] }, () => {});
  assert.deepEqual([x.rows[0].contained, x.rows[0].kmh, x.rows[0].pct], [null, null, 50]);
});
test('every range is a real [min, max] pair', () => {
  for (const [f, [lo, hi]] of Object.entries(RANGES)) assert.ok(Number.isFinite(lo) && Number.isFinite(hi) && lo < hi, f);
});
