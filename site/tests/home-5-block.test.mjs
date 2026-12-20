// DESIGN.md section 4: hero, then layers to pick; deleted sections stay deleted; no copied numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { readPages } from './helpers.mjs';
const f = new URL('../dist/index.html', import.meta.url);
test('home source has the two blocks', () => {
  const s = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  for (const x of ['Explore the live world.', 'Pick a layer']) assert.ok(s.includes(x), x);
  for (const x of ['LiveWall', 'HomeLayers', 'Earth.astro']) assert.ok(!s.includes(x), x);
});
test('home is the hero and 8 layers', { skip: !existsSync(f) && 'no dist' }, () => {
  const html = readFileSync(f, 'utf8');
  assert.match(html, /<h1>Explore the live world\.<\/h1>/);
  for (const c of ['Earthquake map', 'Live flight tracker', 'Ship tracker', 'Traffic cameras']) assert.match(html, new RegExp(`<h3[^>]*>${c}</h3>`), c);
  assert.equal((html.match(/class="h-card"/g) || []).length, 8);
  assert.equal((html.match(/class="h-card"[^>]*><a [^>]*><svg [^>]*><path d="M/g) || []).length, 8, 'a card without its symbol: add the layer to site/src/lib/layer-icons.mjs');
  for (const gone of ['Happening now', 'class="earth"', 'class="tiles', 'Cameras by country</h2>', 'Traffic cameras by city', 'map layers, all free', 'What else you can do', 'class="lgrid']) assert.ok(!html.includes(gone), gone);
  assert.ok(html.includes('href="/sources/"') && html.includes('href="/privacy/"'), 'site footer links stay; no second home footer');
});

test('the home page links nothing of the deleted camera site (2026-12-20)', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8'), /href="\/(cameras|roads|near|status|saved)\//);
});

test('every layer has its symbol, and no layer page opens on an empty box (2026-12-20)', { skip: !existsSync(f) && 'no dist' }, async () => {
  const { LAYERS } = await import('../src/lib/layers.mjs'), { LAYER_ICONS } = await import('../src/lib/layer-icons.mjs');
  assert.deepEqual(Object.keys(LAYER_ICONS).sort(), LAYERS.map((l) => l.id).sort());
  assert.equal((readFileSync(new URL('../dist/layers/index.html', import.meta.url), 'utf8').match(/class="h-card"/g) || []).length, LAYERS.length);
  for (const l of LAYERS) { const h = readFileSync(new URL(`../dist/layers/${l.slug}/index.html`, import.meta.url), 'utf8'); assert.match(h, /class="lg-load"[^>]*><img data-own src="\/globe-shots\/home-[\d-]+-800\.webp"/, l.slug); assert.match(h, /<figcaption[\s\S]*?NASA Earth Observatory \/ GIBS[\s\S]*?CelesTrak/, l.slug + ': picture without its credit'); }
});

// 12-20: at 320 px a card link without min-width: 0 spilled past the screen, and two card columns broke titles in the middle of words.
// The browser run that found it: every page at 320 and 360 px, scrollWidth = innerWidth (ops notes: EDGE-CASES.md). Here: the rules that stop it.
test('layer cards cannot spill or break words on a 320 px screen', () => {
  const css = readFileSync(new URL('../src/components/LayerCards.astro', import.meta.url), 'utf8');
  assert.match(css, /\.h-card \{ display: flex; min-width: 0; \} \.h-card > a \{ flex: 1; min-width: 0;/);
  assert.match(css, /overflow-wrap: break-word/); assert.doesNotMatch(css, /overflow-wrap: anywhere/);
  assert.match(css, /@media \(max-width: 380px\) \{ \.brief \{ grid-template-columns: minmax\(0, 1fr\); \} \}/);
  assert.match(css, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 340px\) \{ \.h-cards \{ grid-template-columns: minmax\(0, 1fr\); \} \}/);
});
test('no style attribute holds a picture, and the header sits above the page so search results are never covered (12-20)', () => {
  const css = readFileSync(new URL('../src/styles/terminal.css', import.meta.url), 'utf8');
  assert.match(css, /body > header:not\(#x\) \{[^}]*position: relative; z-index: 10;/);
  for (const [route, html] of readPages()) assert.doesNotMatch(html, /\sstyle=["'][^"']*url\(/i, route + ': a picture in a style attribute');
});
test('no WebGL hides the picture caption with the picture', () => {
  assert.match(readFileSync(new URL('../src/components/LayerGlobe.astro', import.meta.url), 'utf8'), /querySelector<HTMLElement>\('figcaption'\)\?\.setAttribute\('hidden', ''\)/);
});

test('the keyboard focus follows the button to the globe once it loads (12-20)', () => {
  assert.match(readFileSync(new URL('../src/components/LayerGlobe.astro', import.meta.url), 'utf8'), /f\.replaceChildren\(fr\); fr\.focus\(\);/);
});
