// Run: node --test tests/conditions/openaq.test.mjs
// 12-12: airquality showed 5 stations (5 hub cities). Now worldwide: /v3/parameters/2/latest + /v3/locations, paged.
// Each case fails without its guard in loadOpenAq.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadOpenAq } from '../../ops/importers/layers.mjs';

const NOW = Date.parse('2026-12-12T06:00:00Z');
const read = (loc, value, utc, lat = 47, lon = -122) => ({ locationsId: loc, sensorsId: loc * 10, value, datetime: { utc }, coordinates: { latitude: lat, longitude: lon } });
const station = (id) => ({ id, name: 'S' + id, locality: 'X', provider: { name: 'P' }, licenses: [{ name: 'CC BY 4.0' }] });
async function withFetch(latestPages, locs, fn) {
  const real = globalThis.fetch, hits = [];
  globalThis.fetch = async (u) => {
    u = String(u); hits.push(u);
    const n = +u.match(/page=(\d+)/)[1];
    if (u.includes('/latest')) { const r = latestPages[n - 1] || []; return Response.json({ meta: { found: latestPages.flat().length }, results: r }); }
    return Response.json({ meta: { found: locs.length }, results: n === 1 ? locs : [] });
  };
  try { return await fn(hits); } finally { globalThis.fetch = real; }
}

test('worldwide: every fresh station becomes a row with its name, provider and licence', () => withFetch([[read(1, 7, '2026-12-12T05:00:00Z'), read(2, 30, '2026-12-12T04:00:00Z', 35, 139)]], [station(1), station(2)], async () => {
  const rows = await loadOpenAq('k', NOW);
  assert.equal(rows.length, 2);
  assert.deepEqual([rows[0].station, rows[0].provider, rows[0].licence], ['S1', 'P', 'CC BY 4.0']);
}));
test('a full page of 1000 asks for the next page; a short page stops', () => withFetch([Array.from({ length: 1000 }, (_, i) => read(i + 1, 5, '2026-12-12T05:00:00Z')), [read(5000, 5, '2026-12-12T05:00:00Z')]], [], async (hits) => {
  const rows = await loadOpenAq('k', NOW);
  assert.equal(rows.length, 1001);
  assert.equal(hits.filter((u) => u.includes('/latest')).length, 2);
}));
test('two sensors at one station: one row, the newest reading', () => withFetch([[read(1, 7, '2026-12-12T03:00:00Z'), read(1, 9, '2026-12-12T05:00:00Z')]], [station(1)], async () => {
  const rows = await loadOpenAq('k', NOW);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].pm25, 9);
}));
test('old, negative, impossible or position-less readings are dropped, and the error names the stage', () => withFetch([[read(1, 7, '2026-12-10T00:00:00Z'), read(2, -1, '2026-12-12T05:00:00Z'), read(3, 5000, '2026-12-12T05:00:00Z'), read(4, 5, '2026-12-12T05:00:00Z', null, null)]], [], async () => {
  await assert.rejects(loadOpenAq('k', NOW), /empty: 4 pm25 readings since .*0 with a fresh value and a position/);
}));
test('no key: skipped without any request', () => withFetch([], [], async (hits) => {
  await assert.rejects(loadOpenAq('', NOW), /no OPENAQ_API_KEY/);
  assert.equal(hits.length, 0);
}));
