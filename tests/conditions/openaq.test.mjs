// Run: node --test tests/conditions/openaq.test.mjs
// T02 2026-12-12: airquality had 0 rows in production. Each case fails without its guard in loadOpenAq.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadOpenAq } from '../../ops/importers/layers.mjs';

const NOW = Date.parse('2026-12-12T06:00:00Z');
const loc = (id, last) => ({ id, name: 'S' + id, locality: 'X', coordinates: { latitude: 47 + id / 100, longitude: -122 }, datetimeLast: last === undefined ? undefined : { utc: last }, sensors: [{ id: id * 10, parameter: { id: 2, name: 'pm25' } }] });
async function withFetch(locs, readingAt, fn) {
  const real = globalThis.fetch, hits = [];
  globalThis.fetch = async (u) => { u = String(u); hits.push(u); const m = u.match(/locations\/(\d+)\/latest/); return Response.json({ results: m ? [{ sensorsId: +m[1] * 10, value: 7, datetime: { utc: readingAt } }] : locs }); };
  try { return await fn(hits); } finally { globalThis.fetch = real; }
}

test('station with no datetimeLast is still read (the 0-row cause guarded)', () => withFetch([loc(1)], '2026-12-12T05:00:00Z', async () => {
  const rows = await loadOpenAq('k', NOW);
  assert.ok(rows.length >= 1 && rows[0].pm25 === 7);
}));
test('known-stale station is not asked (keeps calls polite)', () => withFetch([loc(1, '2026-12-01T00:00:00Z')], '2026-12-12T05:00:00Z', async (hits) => {
  await assert.rejects(loadOpenAq('k', NOW), /0 rows: 5 stations listed, 0 asked/);
  assert.equal(hits.filter((u) => u.includes('/latest')).length, 0);
}));
test('a reading older than 24 h is dropped, and the error names the step', () => withFetch([loc(1)], '2026-12-10T00:00:00Z', async () => {
  await assert.rejects(loadOpenAq('k', NOW), /5 asked, 5 pm25 readings, none under 24 h/);
}));
test('no key: skipped without any request', () => withFetch([], 'x', async (hits) => {
  await assert.rejects(loadOpenAq('', NOW), /no OPENAQ_API_KEY/);
  assert.equal(hits.length, 0);
}));
