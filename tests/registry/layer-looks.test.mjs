// "Like GEV" as a machine rule: every layer is drawn by the real engine, or counted as debt that may only shrink.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { ENGINE, NOT_IN_ENGINE_MAX } from '../../site/src/lib/layer-looks.mjs';

const root = new URL('../../', import.meta.url);
const index = JSON.parse(readFileSync(new URL('data/layer-index.json', root), 'utf8')).layers;
// the engine's real list, imported (ChatGPT review M6: a text search could match a comment)
const { REGISTERED_LAYER_IDS } = await import(new URL('gev/src/data/layerState.js', root).href);
const engineIds = new Set(REGISTERED_LAYER_IDS);

const { LAYERS } = await import('../../site/src/lib/layers.mjs');
const routes = new Set(LAYERS.map((l) => l.id));
for (const [part, engineId] of Object.entries(ENGINE)) {
  assert.ok(part in index, `layer-looks ENGINE names unknown data job "${part}"`);
  assert.ok(engineIds.has(engineId),`engine has no layer "${engineId}" (for ${part})`);
  // a mapping only counts if a visitor can open it: the id must be a one-click route (ChatGPT review 12-10 found 4 that were not)
  assert.ok(routes.has(engineId), `"${part}" maps to engine layer "${engineId}", which has no one-click route in site/src/lib/layers.mjs LAYERS`);
}
const lib = new Set(JSON.parse(readFileSync(new URL('ops/deploy/engine-entries.json', root), 'utf8')).entries.map((e) => e.id.replace(/^ga-/, '').replace(/-/g, '_')));
const { ENGINE_LIB } = await import('../../site/src/lib/layer-looks.mjs');
const missing = Object.keys(index).filter((p) => !(p in ENGINE) && !(p in ENGINE_LIB) && !lib.has(p));
assert.ok(missing.length <= NOT_IN_ENGINE_MAX,
  `${missing.length} layers not drawn by the 3D engine (max ${NOT_IN_ENGINE_MAX}). New layers must be engine-drawn: ${missing.join(' ')}`);
assert.equal(missing.length, NOT_IN_ENGINE_MAX, `ratchet: set NOT_IN_ENGINE_MAX to ${missing.length} in site/src/lib/layer-looks.mjs`);
console.log(`layer-looks: ${Object.keys(ENGINE).length} engine-drawn, ${missing.length} still debt`);
