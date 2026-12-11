// "Like GEV" as a machine rule: every layer is drawn by the real engine, or counted as debt that may only shrink.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { ENGINE, NOT_IN_ENGINE_MAX } from '../../site/src/lib/layer-looks.mjs';

const root = new URL('../../', import.meta.url);
const index = JSON.parse(readFileSync(new URL('data/layer-index.json', root), 'utf8')).layers;
const registry = readFileSync(new URL('gev/src/data/layerState.js', root), 'utf8');

for (const [part, engineId] of Object.entries(ENGINE)) {
  assert.ok(part in index, `layer-looks ENGINE names unknown data job "${part}"`);
  assert.ok(registry.includes(`'${engineId}'`), `engine has no layer "${engineId}" (for ${part})`);
}
const missing = Object.keys(index).filter((p) => !(p in ENGINE));
assert.ok(missing.length <= NOT_IN_ENGINE_MAX,
  `${missing.length} layers not drawn by the 3D engine (max ${NOT_IN_ENGINE_MAX}). New layers must be engine-drawn: ${missing.join(' ')}`);
if (missing.length < NOT_IN_ENGINE_MAX) console.log(`layer-looks: lower NOT_IN_ENGINE_MAX to ${missing.length}`);
console.log(`layer-looks: ${Object.keys(ENGINE).length} engine-drawn, ${missing.length} still debt`);
