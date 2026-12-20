// S19 12-12: numbers outside physical limits are blanked (null) and logged; the row stays (never drop good data).
import test from 'node:test';
import assert from 'node:assert/strict';
import { clean, RANGES } from '../../ops/importers/layers.mjs';

test('impossible values become null, the row and its good values stay', () => {
  const logs = [];
  const x = clean('emscfelt', { rows: [{ lat: 1, lon: 2, mag: 47, depth: 10 }, { lat: 3, lon: 4, mag: 5.1 }] }, (m) => logs.push(m));
  assert.equal(x.rows.length, 2);
  assert.equal(x.rows[0].mag, null);
  assert.equal(x.rows[1].mag, 5.1);
  assert.match(logs.join('\n'), /emscfelt: blanked 1 value.*mag/);
});
test('percent over 100 and negative speed are blanked', () => {
  const x = clean('t', { rows: [{ lat: 1, lon: 1, contained: 300, kmh: -5, pct: 50 }] }, () => {});
  assert.deepEqual([x.rows[0].contained, x.rows[0].kmh, x.rows[0].pct], [null, null, 50]);
});
test('every range is a real [min, max] pair', () => {
  for (const [f, [lo, hi]] of Object.entries(RANGES)) assert.ok(Number.isFinite(lo) && Number.isFinite(hi) && lo < hi, f);
});
// 12-12: travel advisories for countries missing from the WMO member list sit at the engine's Natural Earth label point
test('countryLabel: engine label point for a country, null for an unknown name', async () => {
  const { countryLabel } = await import('../../ops/importers/layers.mjs');
  const fr = countryLabel('France'), ks = countryLabel('Kosovo');
  assert.ok(fr && Math.abs(fr.lat - 46.6) < 1 && Math.abs(fr.lng - 2.5) < 1);
  assert.ok(ks && ks.lat > 41 && ks.lat < 44);
  assert.equal(countryLabel('Atlantis'), null);
});

// Review 2026-12-20: a blanked main number crashed the card (null.toFixed) and with it the whole site build.
test('a row whose main number is impossible is dropped, so its card can always be built', async () => {
  const { clean } = await import('../../ops/importers/layers.mjs');
  const { GLOBE } = await import('../../site/src/lib/layer-pages.mjs');
  const row = { lat: 1, lon: 1, at: '2026-12-20T00:00:00Z', time: '2026-12-20T00:00:00Z', place: 'x', km: null, sec: null, depth: 5, felt: null };
  for (const [id, f, bad] of [['meteors', 'mag', -55], ['quakes', 'mag', 99], ['aqhi', 'aqhi', 900]]) {
    const { rows } = clean(id, { rows: [{ ...row, [f]: bad }, { ...row, [f]: 3 }] }, () => {});
    assert.equal(rows.length, 1, id);
    for (const r of rows) GLOBE[id].item(r, Date.now());
  }
});
