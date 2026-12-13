// Owner 12-12 option A: layers over the engine's 20,000 limit get a second "all, zoom in" GeoParquet file.
// Proof by the ENGINE'S OWN reader (gev/src/library/parquet.js), not ours: what we write is what the globe draws.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readGeoParquetFeatures, featureInBox } from '../../gev/src/library/parquet.js';

// the site's data module reads the camera list relative to the site folder (site/src/lib/data.mjs)
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const { parquetOf } = await import('../src/pages/engine-data/[id].parquet.js');
const pt = (lon, lat, name) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] }, properties: { name, time: '2026-12-12 10:00 UTC', __gevLevel: 'high', __gevRank: 500, description: 'Info', website: 'https://example.org/' } });
const entry = { source: { url: 'https://godsatlas.com/engine-data/x.parquet', maxBytes: 16 * 1024 * 1024 }, display: { label: 'name', fields: ['time', 'description'], colorBy: { field: '__gevLevel' }, rank: { field: '__gevRank' } } };
const read = async (features) => {
  const buf = parquetOf(features);
  return readGeoParquetFeatures(entry, entry.source.url, { fetchImpl: async () => new Response(buf) });
};

test('the engine reads our GeoParquet back: same points, names and card fields', async () => {
  const back = await read([pt(-122.3, 47.6, 'Seattle park'), pt(2.35, 48.85, 'Paris park')]);
  assert.equal(back.length, 2);
  assert.deepEqual(back[0].geometry.coordinates, [-122.3, 47.6]);
  assert.equal(back[1].properties.name, 'Paris park');
  assert.equal(back[0].properties.time, '2026-12-12 10:00 UTC');
  assert.ok(featureInBox(back[0], [-123, 47, -122, 48]));
});
test('more than 20,000 points all survive the file (the limit is per view, not per file)', async () => {
  const many = Array.from({ length: 25000 }, (_, i) => pt(-180 + (i % 360), -60 + (i % 120), 'p' + i));
  assert.equal((await read(many)).length, 25000);
});
test('non-point shapes are left out, never written broken', async () => {
  const poly = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] }, properties: { name: 'x' } };
  assert.equal((await read([poly, pt(1, 1, 'ok')])).length, 1);
});
test('the engine reads every column the REAL entry display asks for (12-13 live: "parquet column not found: note")', async () => {
  const { readFileSync } = await import('node:fs');
  const e = JSON.parse(readFileSync(new URL('../../ops/deploy/engine-entries.json', import.meta.url), 'utf8')).entries.find((x) => x.id === 'ga-parks-all');
  const buf = parquetOf([pt(1, 2, 'x')]);
  const back = await readGeoParquetFeatures(e, e.source.url, { fetchImpl: async () => new Response(buf) });
  assert.equal(back.length, 1);
});
test('every "all, zoom in" entry passes the engine\'s own manifest check', async () => {
  const { validateLibraryManifest } = await import('../../gev/src/library/manifest.js');
  const { readFileSync } = await import('node:fs');
  const e = JSON.parse(readFileSync(new URL('../../ops/deploy/engine-entries.json', import.meta.url), 'utf8'));
  const all = e.entries.filter((x) => x.id.endsWith('-all'));
  assert.equal(all.length, 5);
  for (const x of all) assert.deepEqual(validateLibraryManifest(x).errors, [], x.id);
});
