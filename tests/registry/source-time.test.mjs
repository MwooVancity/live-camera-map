// T12 (actions.json Q10, Q9): every engine feature carries a source time that its card shows; four shapes reach the engine.
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { engineEntries, TILES } from '../../ops/deploy/engine-layers.mjs';
import { presentLibraryProperties } from '../../gev/src/library/formats.js';

const siteDir = fileURLToPath(new URL('../../site/', import.meta.url));
const realLayers = join(siteDir, '..', 'data', 'conditions', 'layers.json');
const dir = mkdtempSync(join(tmpdir(), 'stime-'));
try {
  const now = new Date(), iso = now.toISOString(), card = iso.slice(0, 16).replace('T', ' ') + ' UTC';
  const file = join(dir, 'layers.json');
  writeFileSync(file, JSON.stringify({ parts: {
    // edge 1: row with its own time -> that time; edge 2: row with no time -> the file's source time
    // edge 3: row time unparseable -> file time, never "Invalid Date"
    quakes: { asof: iso, rows: [
      { mag: 5, place: 'A', time: '2020-01-02T03:04:00Z', lat: 1, lon: 1, depth: 1 },
      { mag: 4, place: 'B', lat: 2, lon: 2, depth: 1 },
      { mag: 3, place: 'C', time: 'not a time', lat: 3, lon: 3, depth: 1 },
    ] },
    // edge 4: a row with a line ([lon,lat,...]) reaches the engine as a LineString, not a dot
    whales: { asof: iso, rows: [{ kind: 'Orca', time: iso, lat: 48, lon: -123, line: [-123, 48, -123.1, 48.1, -123.2, 48.2] }] },
  } }));
  process.env.LAYERS_FILE = file;
  process.chdir(siteDir);
  const route = await import('../../site/src/pages/engine-data/[id].geojson.js');
  const get = async (id) => (await (await route.GET({ params: { id } })).json()).features;
  const q = await get('quakes'), byPlace = (p) => q.find((f) => f.properties.name.endsWith(p)).properties.time;
  assert.equal(byPlace('A'), '2020-01-02 03:04 UTC', 'row time must reach the feature');
  assert.equal(byPlace('B'), card, 'row without time must fall back to the source file time');
  assert.equal(byPlace('C'), card, 'unparseable row time must fall back to the source file time');
  const w = (await get('whales'))[0];
  assert.equal(w.geometry.type, 'LineString', 'a line must reach the engine as a LineString');
  assert.equal(w.geometry.coordinates.length, 3);

  // edge 5: the card shows the time. The engine card shows only the first two display.fields (gev formats.js), so time is first.
  const { entries } = engineEntries();
  for (const e of entries.filter((x) => x.kind === 'dataset')) {
    assert.equal(e.display.fields[0], 'time', `${e.id}: time must be the first card field`);
    assert.ok(e.display.colorBy?.labels, `${e.id}: colorBy legend missing`);
  }
  assert.deepEqual(presentLibraryProperties(q[0].properties, entries.find((e) => e.kind === 'dataset').display).__gevDetails[0], `time: ${q[0].properties.time}`, 'engine card must show the time line');
  // edge 6: raster representation still present (four shapes: point, line, polygon via geometry.test.mjs, tiles here)
  assert.ok(Object.keys(TILES).every((id) => entries.some((e) => e.id === 'ga-' + id && e.kind === 'tiles')), 'tile layers missing');

  // edge 7: every feature of every exported dataset, on the real committed data, has a source time
  process.env.LAYERS_FILE = realLayers;
  let n = 0;
  for (const { params } of route.getStaticPaths()) for (const f of await get(params.id)) {
    n++; assert.match(f.properties.time, /^\d{4}-\d\d-\d\d \d\d:\d\d UTC$/, `${params.id}: feature without a source time`);
  }
  console.log(`source-time: ${n} real features all carry a source time; line, fallback and card checks pass`);
} finally { rmSync(dir, { recursive: true, force: true }); }
