// A1 (2026-12-12-round2-attack.md): per-layer data-integrity gate on the engine files.
// edge 1: kept < source must carry capped + a card note; edge 2: kept == source carries no note;
// edge 3: zero rows = counts 0, no note, and a plain reason (emptyReason); edge 4: the note is a card field the engine shows.
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { engineEntries } from '../../ops/deploy/engine-layers.mjs';
import { presentLibraryProperties } from '../../gev/src/library/formats.js';

const siteDir = fileURLToPath(new URL('../../site/', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'integ-'));
try {
  const iso = new Date().toISOString(), file = join(dir, 'layers.json');
  writeFileSync(file, JSON.stringify({ parts: {
    quakes: { asof: iso, rows: [{ mag: 5, place: 'A', time: iso, lat: 1, lon: 1, depth: 1 }, { mag: 4, place: 'B', time: iso, lat: 2, lon: 2, depth: 1 }] },
    volcanoes: { asof: iso, rows: [] },
  } }));
  process.env.LAYERS_FILE = file;
  process.chdir(siteDir);
  const route = await import('../../site/src/pages/engine-data/[id].geojson.js');
  const { integrity, emptyReason, MAX } = route;

  // edge 1: cut without flag fails
  const cut = integrity(MAX + 5, MAX);
  assert.equal(cut.capped, true, 'kept < source must be flagged');
  assert.match(cut.note, /Showing the 20,000 biggest of 20,005 source rows/, 'cap note must name both counts');
  // edge 2: no cut, no note
  assert.deepEqual(integrity(2, 2), { sourceCount: 2, keptCount: 2, capped: false });

  const q = await (await route.GET({ params: { id: 'quakes' } })).json();
  assert.equal(q.sourceCount, 2); assert.equal(q.keptCount, q.features.length); assert.equal(q.capped, false);
  assert.ok(q.features.every((f) => !('note' in f.properties)), 'uncut layer must not carry a cap note');
  // edge 3: zero rows -> counts 0 and a plain reason, never a silent empty map
  const v = await (await route.GET({ params: { id: 'volcanoes' } })).json();
  assert.equal(v.sourceCount, 0); assert.equal(v.keptCount, 0);
  assert.ok(emptyReason('volcanoes'), 'zero-row layer must give a reason');

  // edge 4: the engine card (first two fields shown) shows the note on a cut layer and keeps info1 on an uncut one
  const ds = engineEntries().entries.find((e) => e.kind === 'dataset');
  const det = (p) => presentLibraryProperties(p, ds.display).__gevDetails;
  assert.deepEqual(det({ time: 't', note: cut.note, info1: 'x' })[1], `note: ${cut.note}`, 'cap note must be on the card');
  assert.deepEqual(det({ time: 't', info1: 'x' })[1], 'info1: x', 'uncut card must keep its info line');
  console.log('data-integrity: cap flag, counts, zero-row reason and card note pass');
} finally { rmSync(dir, { recursive: true, force: true }); }
