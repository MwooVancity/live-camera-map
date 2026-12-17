// Critic r7b 12-17: hazards hub search box was a light grey block (not in the engine).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('hub search box uses the dark field of the layer template', () => {
  const src = readFileSync(new URL('../src/pages/layers/[silo].astro', import.meta.url), 'utf8');
  const rule = src.match(/#hub-q\s*\{[^}]*\}/)?.[0] ?? '';
  assert.match(rule, /background:\s*rgba\(255,\s*255,\s*255,\s*0\.05\)/);
  assert.match(rule, /color:\s*#e8eaed/);
});
