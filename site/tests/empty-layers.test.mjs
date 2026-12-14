// S15: a map layer whose file has 0 features says "not available yet" with the reason, never a silent empty globe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { emptyReason } from '../src/pages/engine-data/[id].geojson.js';

const now = new Date('2026-12-11T12:00:00Z');
const row = { lat: 1, lon: 2 };
test('no data file: reason says not fetched yet', () => assert.match(emptyReason('quakes', {}, now), /not fetched/));
test('stale copy: reason names its time and that it is hidden', () =>
  assert.match(emptyReason('quakes', { quakes: { asof: '2026-12-01T00:00:00Z', rows: [row] } }, now), /2026-12-01 00:00 UTC.*out of date/));
test('fresh but source listed nothing: reason says so with the check time', () =>
  assert.match(emptyReason('quakes', { quakes: { asof: '2026-12-11T11:00:00Z', rows: [] } }, now), /listed nothing.*2026-12-11 11:00 UTC/));
test('rows without positions: reason says no map positions', () =>
  assert.match(emptyReason('quakes', { quakes: { asof: '2026-12-11T11:00:00Z', rows: [{ lat: null }] } }, now), /no map positions/));
test('fires all contained: reason says none burning', () =>
  assert.match(emptyReason('fires', { fires: { asof: '2026-12-11T11:00:00Z', rows: [{ ...row, contained: 100 }] } }, now), /still burning/));
test('a layer with features gets no message', () =>
  assert.equal(emptyReason('quakes', { quakes: { asof: '2026-12-11T11:00:00Z', rows: [row] } }, now), null));
test('/map/ shows the reason for ?lib= layers, as text (no HTML injection)', () => {
  const s = readFileSync(new URL('../src/pages/map/index.astro', import.meta.url), 'utf8');
  assert.match(s, /id="layer-empty"/);
  assert.match(s, /emptyReason\(/);
  assert.match(s, /n\.textContent = `\$\{layer\.name\}: not available yet\. Reason: \$\{why\}`/);
});
test('bare /map/?lib= (no &name=) names the layer by its engine title, not "Map" (T04 live 12-12)', () => {
  const s = readFileSync(new URL('../src/pages/map/index.astro', import.meta.url), 'utf8');
  assert.match(s, /\[e\.title, emptyReason\(/);
  assert.match(s, /has\('name'\)\) layer\.name = title/);
});
// A2 (T02, 12-12): airquality was 0 rows live until 942d2c2; now 5 stations (godsatlas.com/engine-data/airquality.geojson read 12-12)
test('airquality empty: reason says the source listed nothing', () =>
  assert.match(emptyReason('airquality', { airquality: { asof: '2026-12-11T11:00:00Z', rows: [] } }, now), /listed nothing/));
test('airquality older than its age limit: reason says too old', () =>
  assert.match(emptyReason('airquality', { airquality: { asof: '2026-12-09T00:00:00Z', rows: [row] } }, now), /out of date/));
test('airquality fresh rows: no message', () =>
  assert.equal(emptyReason('airquality', { airquality: { asof: '2026-12-11T11:00:00Z', rows: [row] } }, now), null));
