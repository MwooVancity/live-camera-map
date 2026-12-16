// Layer page template (DESIGN.md 5, plan 12-16): globe frame first, no-WebGL fallback, wildfire coverage, template intros noindex.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const page = readFileSync(new URL('../src/pages/layers/[silo]/[layer].astro', import.meta.url), 'utf8');
const globe = readFileSync(new URL('../src/components/LayerGlobe.astro', import.meta.url), 'utf8');

test('globe frame comes before the list, data time and source line links licences', () => {
  const body = page.split('---').slice(2).join('---');
  assert.ok(body.indexOf('<LayerGlobe') > 0 && body.indexOf('<LayerGlobe') < body.indexOf('class="items"'), 'frame before list');
  assert.match(body, /\{meta\} <a href="\/sources\/">Licences and terms<\/a>/);
  assert.match(globe, />Open on the 3D globe/, 'S8 guard text kept');
});

test('no WebGL: button hidden, fallback text + link shown, engine never framed', () => {
  assert.match(globe, /getContext\('webgl'\)/);
  assert.match(globe, /if \(!ok\) \{ btn\.hidden = true; f\.querySelector<HTMLElement>\('\.lg-nogl'\)!\.hidden = false; continue; \}/);
  assert.match(globe, /class="lg-nogl" hidden>[^<]*WebGL[\s\S]*?<a href=\{href\}>/);
  assert.doesNotMatch(globe, /<iframe/, 'no iframe in the static HTML: the engine loads only on tap');
});

test('earthquake page has its real still; no other layer gets a picture box', () => {
  const stills = page.match(/const STILLS = \{(.*)\};/)[1];
  assert.deepEqual([...stills.matchAll(/(\w+): \{ src/g)].map((m) => m[1]), ['quakes']);
  assert.match(globe, /\{still && <img/);
});

test('wildfire page says it covers the United States only', () => {
  assert.match(page, /p\.id === 'fires' && <p class="notice">Coverage: United States only/);
});

test('template-intro (auto) pages: the sentence and description come from the data, not the template', async () => {
  assert.match(page, /description=\{lead\}/);
  assert.match(page, /<p>\{lead\}<\/p>/);
  const { LAYER_PAGES } = await import('../src/lib/layer-single.mjs');
  assert.ok(LAYER_PAGES.filter((p) => p.auto).length > 10, 'auto pages exist');
});
