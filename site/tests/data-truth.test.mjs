// Data truth (12-16): one layer count and one ships sentence, shared by every page that states them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { layerCounts, SHIPS_COVERAGE, SILOS } from '../src/lib/layer-pages.mjs';

const src = (p) => readFileSync(new URL(`../src/pages/${p}`, import.meta.url), 'utf8');

test('home and /layers/ state the layer count from layerCounts(), never their own', () => {
  assert.doesNotMatch(src('index.astro'), /map layers/, 'DESIGN.md 4: layer inventory is not on home');
  for (const p of ['layers/index.astro']) {
    const s = src(p);
    assert.match(s, /layerCounts\(\)/, p);
    assert.match(s, /\{COUNTS\.line\}/, p);
    assert.doesNotMatch(s, /\{(REG|LIVE)\.?\w*\} (live|map) layers/, p);
  }
  const c = layerCounts({});
  assert.equal(c.live + c.notLive, c.checked);
  assert.ok(c.onMap > 0 && c.line.includes(`${c.onMap} map layers`) && c.line.includes('out of date or empty'));
});

test('ships coverage is one sentence on /layers/ships/, /map/ and /globe/', () => {
  assert.match(SHIPS_COVERAGE, /Digitraffic/);
  assert.match(SHIPS_COVERAGE, /14 busy-water/);
  assert.ok(SILOS.find((x) => x.slug === 'ships').lead.includes(SHIPS_COVERAGE));
  for (const p of ['map/index.astro', 'globe/index.astro']) assert.match(src(p), /SHIPS_COVERAGE/, p);
  assert.doesNotMatch(src('globe/index.astro'), /<td>Ships,/);
});
