// 12-13 agency walkthrough: clicking a nuclear plant on the live map showed only "time: <our fetch time>".
// The engine card is the first two non-empty display.fields (gev/src/library/formats.js:104). Proof by the
// ENGINE'S OWN function on our REAL entry and REAL features: an item with facts must show them on its card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { presentLibraryProperties } from '../../gev/src/library/formats.js';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const { layerFeatures } = await import('../src/pages/engine-data/[id].geojson.js');
const raw = JSON.parse(readFileSync('../ops/deploy/engine-entries.json', 'utf8'));
const entries = Array.isArray(raw) ? raw : raw.entries;

test('every dataset entry puts an item\'s facts on its engine card when the item has facts', () => {
  const bad = [];
  for (const e of entries.filter((x) => x.kind === 'dataset' && /^ga-/.test(x.id) && !/-all$/.test(x.id))) {
    const { features } = layerFeatures(e.id.slice(3).replace(/-/g, '_'));
    const f = features.find((x) => x.properties.info1);
    if (!f) continue;
    const card = presentLibraryProperties(f.properties, e.display).__gevDetails;
    if (!card.some((l) => /^(facts|note):/.test(l))) bad.push(`${e.id}: ${JSON.stringify(card)}`);
  }
  assert.deepEqual(bad, []);
});
