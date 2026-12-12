// S17/P11: with no WebGL every globe says so in words (fails if a globe returns silently on !gl).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../../site/src/${p}`, import.meta.url), 'utf8');
test('layer globe tells the visitor when WebGL is missing', () => {
  assert.match(read('components/LayerGlobe.astro'), /if \(!gl\) \{[^}]*cannot draw the 3D globe/);
});
test('/map/ tells the visitor when WebGL is missing', () => {
  assert.match(read('pages/map/index.astro'), /cannot draw the 3D globe/);
});
