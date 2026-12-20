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
