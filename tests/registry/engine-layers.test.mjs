// Our engine layer entries must pass the engine's OWN validator, or the map build would throw (catalog.js validates on load).
import assert from 'node:assert/strict';
import { engineEntries, TILES } from '../../ops/deploy/engine-layers.mjs';
import { validateLibraryCatalog } from '../../gev/src/library/manifest.js';
import { LIBRARY_MANIFESTS, LIBRARY_LEDGER } from '../../gev/src/library/catalog.js';
import { readLibraryLedger } from '../../gev/src/library/selection.js';

const { entries, ledger } = engineEntries();
const v = validateLibraryCatalog([...LIBRARY_MANIFESTS, ...entries]);
assert.ok(v.ok, 'engine rejects our entries:\n' + v.errors.slice(0, 10).join('\n'));
const l = readLibraryLedger([...LIBRARY_LEDGER, ...ledger]);
assert.ok(l.ok, 'engine ledger rejects our tokens:\n' + l.errors.join('\n'));
assert.ok(entries.length >= 40, `only ${entries.length} engine entries`);
console.log(`engine-layers: ${entries.length} entries pass the engine validator`);
// the build reads the committed file; it must match what the generator makes now
import { readFileSync } from 'node:fs';
const saved = JSON.parse(readFileSync(new URL('../../ops/deploy/engine-entries.json', import.meta.url), 'utf8'));
assert.deepEqual(saved, { entries, ledger }, 'ops/deploy/engine-entries.json is stale: run node ops/deploy/engine-layers.mjs');
// T2 edge case: a licence row's termsUrl that is not a plain https link (http, javascript:, blank) must not open a layer
for (const e of entries) assert.match(e.licence.url, /^https:\/\/\S+$/, `${e.id}: licence url is not https`);
// T03 edge: a picture layer (TILES) must reach the engine as the source's own xyz tiles, never an /engine-data/ file
// (the site builds no geojson for it, so that link would 404 and draw nothing)
for (const id of Object.keys(TILES)) {
  const e = entries.find((x) => x.id === 'ga-' + id);
  assert.ok(e, `${id}: tile layer missing from engine entries`);
  assert.ok(e.kind === 'tiles' && e.source.format === 'xyz' && !e.source.url.includes('/engine-data/'), `${id}: tile layer points at our geojson`);
}

// R5: coverage comes from the layer's own points, not a blanket "global"
import { coverageOf } from '../../ops/deploy/engine-layers.mjs';
import { test as t5 } from 'node:test';
import assert5 from 'node:assert/strict';
t5('coverageOf: a local layer gets its box, a world-wide one global, no points global', () => {
  assert5.deepEqual(coverageOf('x', { x: { rows: [{ lat: 47.2, lon: 6.1 }, { lat: 54.9, lon: 14.8 }] } }), { bbox: [6, 47, 15, 55] });
  assert5.deepEqual(coverageOf('x', { x: { rows: [{ lat: -40, lon: -170 }, { lat: 60, lon: 170 }] } }), { global: true });
  assert5.deepEqual(coverageOf('x', {}), { global: true });
});

// R6: legend words match the real GLOBE size formulas at their edges (engine-data level: high 0.5+, mid 0.25+)
import { GLOBE as G6 } from '../../site/src/lib/layer-pages.mjs';
import { LEGEND } from '../../ops/deploy/engine-layers.mjs';
t5('legend thresholds match the size formulas', () => {
  const lv = (s) => (s >= 0.5 ? 'high' : s >= 0.25 ? 'mid' : 'low');
  const at = (id, r) => lv(G6[id].item({ lat: 0, lon: 0, ...r }, [], Date.now())[2]);
  assert5.deepEqual([at('quakes', { mag: 4.8, place: 'x', time: '2026-01-01T00:00:00Z' }), at('quakes', { mag: 4.7, place: 'x', time: '2026-01-01T00:00:00Z' }), at('quakes', { mag: 3.7, place: 'x', time: '2026-01-01T00:00:00Z' }), at('quakes', { mag: 3.6, place: 'x', time: '2026-01-01T00:00:00Z' })], ['high', 'mid', 'mid', 'low']);
  assert5.deepEqual([at('fires', { acres: 317, name: 'x' }), at('fires', { acres: 316, name: 'x' }), at('fires', { acres: 18, name: 'x' }), at('fires', { acres: 17, name: 'x' })], ['high', 'mid', 'mid', 'low']);
  assert5.ok(Object.keys(LEGEND).every((id) => G6[id] && LEGEND[id].length === 3 && LEGEND[id].every((t) => t.length <= 40)));
});
