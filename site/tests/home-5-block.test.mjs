// DESIGN.md section 4: hero, then layers to pick; deleted sections stay deleted; no copied numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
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
