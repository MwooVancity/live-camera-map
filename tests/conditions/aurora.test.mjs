// Aurora part of ops/importers/layers.mjs (NOAA OVATION, approved 2026-12-06): peak and reach per hemisphere; a broken feed keeps the old rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { auroraRows, PARTS } from '../../ops/importers/layers.mjs';

const grid = (f) => { const c = []; for (let lon = 0; lon < 360; lon += 10) for (let lat = -90; lat <= 90; lat++) c.push([lon, lat, f(lat)]); return c; };

test('peak, 50%+ cells and the furthest-from-pole 10% latitude per hemisphere', () => {
  const d = { 'Observation Time': '2026-12-07T14:07:00Z', 'Forecast Time': '2026-12-07T14:56:00Z', coordinates: grid((lat) => (lat >= 60 && lat <= 70 ? 80 : lat === 55 ? 12 : lat <= -65 ? 30 : 0)) };
  const { asof, rows } = auroraRows(d);
  assert.equal(asof, '2026-12-07T14:07:00.000Z');
  const [n, s] = rows;
  assert.deepEqual([n.hemisphere, n.peak, n.southmost], ['North', 80, 55]);
  assert.equal(n.cells50, 36 * 11);
  assert.deepEqual([s.hemisphere, s.peak, s.cells50, s.southmost], ['South', 30, 0, -65]);
  assert.equal(n.forecastFor, '2026-12-07T14:56:00.000Z');
});

test('a feed with no forecast time or a tiny grid throws, so the old rows are kept', () => {
  assert.throws(() => auroraRows({ coordinates: grid(() => 0) }));
  assert.throws(() => auroraRows({ 'Forecast Time': '2026-12-07T14:56:00Z', coordinates: [[0, 60, 5]] }));
  assert.throws(() => auroraRows({}));
});

test('the part is wired to its licence row and the NOAA URL', () => {
  assert.deepEqual(PARTS.aurora.perm, ['noaa-swpc-ovation-aurora-services-swpc-noaa-gov']);
  assert.match(PARTS.aurora.url, /^https:\/\/services\.swpc\.noaa\.gov\//);
});

test('quakes keep the USGS "Did You Feel It?" felt count (null when nobody reported)', () => {
  const f = (felt) => ({ properties: { mag: 3.2, place: 'x', time: 1765000000000, url: 'https://earthquake.usgs.gov/x', felt }, geometry: { coordinates: [-118.4, 33.9, 10] } });
  const { rows } = PARTS.quakes.read({ metadata: { generated: 1765000000000 }, features: [f(413), f(null)] });
  assert.deepEqual(rows.map((r) => r.felt), [413, null]);
});
