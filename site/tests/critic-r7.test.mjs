// Critic r7b 12-17: hazards hub search box was a light grey block (not in the engine).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { DIST } from './helpers.mjs';
import { SILOS } from '../src/lib/layer-pages.mjs';

test('hub search box uses the dark field of the layer template', () => {
  const src = readFileSync(new URL('../src/pages/layers/[silo].astro', import.meta.url), 'utf8');
  const rule = src.match(/#hub-q\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(rule, /background:\s*rgba\(255,\s*255,\s*255,\s*0\.05\)/);
  assert.match(rule, /color:\s*#e8eaed/);
});

// owner 12-17 "ship page has no globe": every layer hub opens the engine globe (embedded when the map URL is set, always a full-screen link)
test('every layer hub page links its engine globe, and offers it tap-to-load from the engine when built with the map address', () => {
  const dir = resolve(DIST, 'layers');
  const hubs = SILOS.map((x) => x.slug);
  assert.ok(hubs.length >= 15, `only ${hubs.length} layer hubs`);
  for (const s of hubs.map((name) => ({ name }))) {
    const html = readFileSync(resolve(dir, s.name, 'index.html'), 'utf8'); // a missing hub page throws: fails the test
    assert.match(html, />Open on the full-screen globe</, s.name);
    if (process.env.PUBLIC_GEV_EMBED_URL) assert.match(html, /<figure class="lg"[^>]*data-href="https:\/\/[^"]*\?embed=1#/, s.name); // tap-to-load engine frame (DESIGN.md 7)
  }
});
