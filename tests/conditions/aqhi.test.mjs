// 12-12: aqhi showed 0 of 121 stations: the feed's latest=true rows were last night's, all older than MAX_AGE_H.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS } from '../../ops/importers/layers.mjs';

const f = (id, t, aqhi) => ({ geometry: { coordinates: [-106, 52] }, properties: { location_id: id, location_name_en: 'P' + id, aqhi, observation_datetime: t } });
test('asks for the last 3 hours, not the stale latest flag', () => {
  assert.doesNotMatch(PARTS.aqhi.url, /latest=true/);
  assert.match(PARTS.aqhi.url, /datetime=\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ\/\.\./);
});
test('one row per station: the newest reading', () => {
  const { rows } = PARTS.aqhi.read({ features: [f('A', '2026-12-12T11:00:00Z', 2), f('A', '2026-12-12T13:00:00Z', 5), f('B', '2026-12-12T12:00:00Z', 3)] });
  assert.equal(rows.length, 2);
  assert.equal(rows.find((r) => r.place === 'PA').aqhi, 5);
});
