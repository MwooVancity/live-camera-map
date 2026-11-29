import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { buildDoc, kmToLine, roadNumber, run, FI_ID } from '../../ops/importers/fi-roads.mjs';

const now = new Date('2026-11-29T13:00:00Z');
const cam = { id: 'a', road: 'vt1', lat: 60, lon: 24 };
const sec = (id, roadNo, lat) => ({ id, geometry: { type: 'MultiLineString', coordinates: [[[23.9, lat, 0], [24.1, lat, 0]]] }, properties: { roadNumber: roadNo, description: 'X 1.1' } });
const fcs = (id, cond = 'ICE') => ({ id, forecasts: [{ time: '2026-11-29T13:00:00Z', type: 'OBSERVATION', overallRoadCondition: 'POOR_CONDITION', roadCondition: cond, roadTemperature: -1.2 }] });
const input = (o = {}) => ({ sections: { features: [sec('s1', 1, 60.001), sec('s2', 2, 60)] }, forecasts: { dataUpdatedTime: '2026-11-29T12:49:38Z', forecastSections: [fcs('s1'), fcs('s2', 'DRY')] }, cams: [cam], now, ...o });

test('a camera takes the section of its OWN road, not the nearer other road', () => {
  const d = buildDoc(input());
  assert.equal(d.items.length, 1); assert.equal(d.items[0].steps[0].condition, 'ICE'); assert.equal(d.generatedAt, '2026-11-29T12:49:38.000Z');
});
test('road names: only vt/kt/st/yt numbers count', () => {
  assert.equal(roadNumber('kt51'), 51); for (const x of ['', null, 'Tie 170', '51', 'vt']) assert.equal(roadNumber(x), null);
  assert.ok(Math.abs(kmToLine(60, 24, sec('s', 1, 60.001).geometry) - 0.111) < 0.01); assert.equal(kmToLine(60, 24, null), Infinity);
});
test('a section over 1 km away, an unknown condition word, or no road gives no row; nothing matched is an error', () => {
  assert.throws(() => buildDoc(input({ sections: { features: [sec('s1', 1, 60.02)] } })), /no camera matched/);
  assert.throws(() => buildDoc(input({ forecasts: { dataUpdatedTime: '2026-11-29T12:49:38Z', forecastSections: [fcs('s1', 'LAVA')] } })), /no camera matched/);
});
test('old, future, empty or shrunken data is refused', () => {
  for (const t of ['2026-11-29T08:00:00Z', '2026-11-29T14:00:00Z', 'x', undefined]) assert.throws(() => buildDoc(input({ forecasts: { dataUpdatedTime: t, forecastSections: [fcs('s1')] } })), /not current/);
  assert.throws(() => buildDoc(input({ sections: {} })), /no sections/); assert.throws(() => buildDoc(input({ forecasts: {} })), /no forecasts/);
  assert.throws(() => buildDoc(input({ prev: { items: [1, 2, 3] } })), /previous 3/);
});
test('a failed fetch keeps the old file; a closed licence never fetches', async () => {
  const f = join(mkdtempSync(join(tmpdir(), 'fi-')), 'fi.json'); writeFileSync(f, '{"items":[1]}');
  const perms = JSON.parse(readFileSync(new URL('../../data/source-permissions.json', import.meta.url), 'utf8')).sources;
  assert.ok(perms.find((s) => s.id === FI_ID)?.enabled, 'licence row');
  const r = await run({ fetcher: async () => { throw new Error('502'); }, outFile: f, cams: [cam], perms, now: new Date(), log: () => {} });
  assert.equal(r.written, false); assert.equal(readFileSync(f, 'utf8'), '{"items":[1]}');
  let hit = false; await run({ fetcher: async () => { hit = true; }, outFile: f, cams: [cam], perms: [], log: () => {} }); assert.equal(hit, false);
});
