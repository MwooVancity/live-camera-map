// T12 (actions.json Q10, Q9): every engine feature carries a source time that its card shows; four shapes reach the engine.
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { engineEntries, TILES } from '../../ops/deploy/engine-layers.mjs';
import { MAX_AGE_H, loadLayers, freshPart } from '../../site/src/lib/layer-pages.mjs';
import { presentLibraryProperties } from '../../gev/src/library/formats.js';

const siteDir = fileURLToPath(new URL('../../site/', import.meta.url));
const realLayers = join(siteDir, '..', 'data', 'conditions', 'layers.json');
// A7: a timed layer (its file has asof/fetchedAt) must have a MAX_AGE_H entry (null = static on purpose), and its time must be within it
const ageProblems = (parts, now) => Object.entries(parts).flatMap(([id, p]) => {
  const t = Date.parse(p?.asof || p?.fetchedAt);
  if (!Number.isFinite(t)) return [];
  if (MAX_AGE_H[id] === undefined) return [`${id}: timed layer has no MAX_AGE_H entry`];
  return MAX_AGE_H[id] !== null && now - t > MAX_AGE_H[id] * 36e5 ? [`${id}: asof ${p.asof || p.fetchedAt} older than ${MAX_AGE_H[id]} h`] : [];
});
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
    // edge 8 (A7): a layer older than its MAX_AGE_H is flagged and never reaches the engine
    fires: { asof: new Date(now - (MAX_AGE_H.fires + 1) * 36e5).toISOString(), rows: [{ name: 'Old', lat: 1, lon: 1, contained: 0, updated: iso }] },
    // edge 9 (A7): a timed layer with no MAX_AGE_H entry is flagged
    nosuchlayer: { asof: iso, rows: [] },
    whales: { asof: iso, rows: [{ kind: 'Orca', time: iso, lat: 48, lon: -123, line: [-123, 48, -123.1, 48.1, -123.2, 48.2] }] },
  } }));
  process.env.LAYERS_FILE = file;
  process.chdir(siteDir);
  const route = await import('../../site/src/pages/engine-data/[id].geojson.js');
  const get = async (id) => (await (await route.GET({ params: { id } })).json()).features;
  const q = await get('quakes'), byPlace = (p) => q.find((f) => f.properties.name.endsWith(p)).properties.time;
  assert.equal(byPlace('A'), '2020-01-02 03:04 UTC', 'row time must reach the feature');
  // 12-13: a fallback says it is when the list was checked, not a time of the item
  assert.equal(byPlace('B'), 'list checked ' + card, 'row without time must fall back to the source file time, labelled as our check');
  assert.equal(byPlace('C'), 'list checked ' + card, 'unparseable row time must fall back to the source file time, labelled as our check');
  const fx = loadLayers(file), probs = ageProblems(fx, now);
  assert.ok(probs.some((x) => x.startsWith('fires: asof')), 'stale layer must be flagged');
  assert.ok(probs.includes('nosuchlayer: timed layer has no MAX_AGE_H entry'), 'timed layer without MAX_AGE_H must be flagged');
  assert.equal(probs.length, 2, 'fresh layers must not be flagged: ' + probs.join('; '));
  assert.equal((await get('fires')).length, 0, 'a stale layer must not reach the engine');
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
  const real = loadLayers(realLayers), noEntry = ageProblems(real, Date.now()).filter((x) => x.includes('no MAX_AGE_H'));
  assert.deepEqual(noEntry, [], 'real data: ' + noEntry.join('; '));
  let n = 0;
  for (const { params } of route.getStaticPaths()) for (const f of await get(params.id)) {
    // A7: every served layer is within its max age (stale ones are hidden by freshPart; this proves it)
    // 12-14: slow data past its limit is served on purpose, marked stale (freshPart); live parts must still be in date
    if (!freshPart(real, params.id, new Date())?.stale) assert.deepEqual(ageProblems({ [params.id]: real[params.id] }, Date.now()), [], `${params.id}: served while stale`);
    n++; assert.match(f.properties.time, /^(list checked )?\d{4}-\d\d-\d\d \d\d:\d\d UTC$/, `${params.id}: feature without a source time`);
  }
  console.log(`source-time: ${n} real features all carry a source time; line, fallback and card checks pass`);
} finally { rmSync(dir, { recursive: true, force: true }); }
