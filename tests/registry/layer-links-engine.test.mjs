// R3: every globe link our pages build (site/src/lib/layers.mjs layerHash) is read back by the ENGINE's own link reader
// (gev/src/view/index.js viewFromParams) as the camera and layer we meant. A hand-made link the engine cannot read = this fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAYERS, layerHash } from '../../site/src/lib/layers.mjs';
import { viewFromParams } from '../../gev/src/view/index.js';

test('engine reads every layer link as its layer and camera', () => {
  const bad = [];
  for (const l of LAYERS) {
    const v = viewFromParams(new URLSearchParams(layerHash(l).slice(1)));
    if (!v || !Number.isFinite(v.camera?.lat) || JSON.stringify(v.layers) !== JSON.stringify([l.id])) bad.push(`${l.token}: ${JSON.stringify(v)?.slice(0, 120)}`);
  }
  assert.deepEqual(bad, []);
});

import { gevHash } from '../../site/src/lib/map-params.mjs';
import { annotationsFromParams } from '../../gev/src/view/index.js';
test('engine reads the place link as camera there plus one pin there', () => {
  const q = new URLSearchParams(gevHash({ lat: 49.2827, lon: -123.1207, z: 11 }).slice(1));
  const v = viewFromParams(q);
  assert.equal(+v.camera.lat.toFixed(4), 49.2827);
  assert.deepEqual(v.layers ?? [], [], 'a place link switches no layer on: the loading screen would wait for it');
  assert.deepEqual(annotationsFromParams(q), [{ type: 'pin', latitude: 49.2827, longitude: -123.1207 }]);
});

// 12-21 owner: "what happens if we update and get new layers?" The map shows a new engine layer by itself; our pages are a hand list, so a new layer had no page and nothing said so.
// This goes red (never blocks an engine update, CLAUDE.md rule 9) and names the layer. Add its page in site/src/lib/layers.mjs, or list it here once Mike decides it gets none.
import { REGISTERED_LAYER_IDS } from '../../gev/src/data/layerState.js';
const NO_PAGE_YET = ['air-quality', 'alpr-cameras', 'bhote-koshi-2026', 'bhote-koshi-locator', 'directions', 'gnss-integrity', 'military', 'military-awareness', 'recent-imagery', 's2-ghostmaps', 'telegeography-submarine-cables', 'traffic']; // 12-21: no decision recorded for any of these; do not read this list as "decided no"
test('every layer the engine registers has a page or is named in NO_PAGE_YET', () => {
  const have = new Set(LAYERS.map((l) => l.id)), listed = new Set(NO_PAGE_YET);
  assert.deepEqual([...REGISTERED_LAYER_IDS].filter((i) => !have.has(i) && !listed.has(i)), [], 'the engine has a new layer with no page');
  assert.deepEqual(NO_PAGE_YET.filter((i) => !REGISTERED_LAYER_IDS.includes(i) || have.has(i)), [], 'NO_PAGE_YET names a layer that is gone or now has a page');
});
