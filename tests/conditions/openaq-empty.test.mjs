// Run: node --test tests/conditions/openaq-empty.test.mjs
// Guard: airquality was 0 rows on every deploy with only "empty" in the log (production 48936831435); the error must name the stage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadOpenAq } from '../../ops/importers/layers.mjs';

test('stale stations: the error says how many were found and how many are not known stale', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ results: [{ id: 1, datetimeLast: { utc: '2020-01-01T00:00:00Z' }, sensors: [] }] }));
  try { await assert.rejects(loadOpenAq('k'), /empty: 5 stations near hubs, 0 not known stale/); } finally { globalThis.fetch = real; }
});
