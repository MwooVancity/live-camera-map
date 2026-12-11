// Hard rule R4 (ops/harness/hard-rules.json): a source's shape never silently becomes a dot.
// Feeds a fire with an outline through the engine-data route and checks a Polygon comes out.
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'geom-'));
const file = join(dir, 'layers.json');
const now = new Date().toISOString();
writeFileSync(file, JSON.stringify({ parts: { fires: { asof: now, fetchedAt: now, credit: 'test', rows: [
  { name: 'Test Fire', state: 'CA', county: 'X', acres: 100, contained: 10, updated: now, lat: 40, lon: -120, rings: [[-120, 40, -119.9, 40, -119.9, 40.1, -120, 40]] },
] } } }));
process.env.LAYERS_FILE = file;
process.chdir(fileURLToPath(new URL('../../site/', import.meta.url))); // the site's data files resolve from site/
const route = await import('../../site/src/pages/engine-data/[id].geojson.js');
const out = await (await route.GET({ params: { id: 'fires' } })).json();
assert.equal(out.features.length, 1, 'the fire must be in the engine data');
const g = out.features[0].geometry;
assert.equal(g.type, 'Polygon', 'a fire with an outline must reach the engine as a Polygon, not a dot');
assert.deepEqual(g.coordinates[0].at(0), g.coordinates[0].at(-1), 'ring must be closed');
console.log('geometry: fire outline kept as Polygon');
