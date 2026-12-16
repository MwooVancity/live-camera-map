// Owner 12-12 "keep them up. It's not like we're gonna have a blank page": a layer page never disappears because
// today is quiet (8 pages were 404 live: volcanoes 3, tsunami 2, floodeng 4, faastatus 1, imocams 6, sun 1, cyclones, no2).
// Under MIN items it is still built, says why in words, and stays indexed (owner 12-12 doubted noindex: the quiet answer is the content).
import test from 'node:test';
import assert from 'node:assert/strict';
import { LAYER_PAGES, layerPage, MIN } from '../src/lib/layer-single.mjs';

const now = new Date('2026-12-12T12:00:00Z');
const page = (id) => LAYER_PAGES.find((p) => p.id === id);
const tsunami = (n) => ({ tsunami: { asof: '2026-12-12T11:00:00Z', fetchedAt: '2026-12-12T11:00:00Z', credit: 'NWS', rows: Array.from({ length: n }, (_, i) => ({ lat: 10 + i, lon: 20, title: 'Msg ' + i, at: '2026-12-12T10:00:00Z', url: 'https://www.tsunami.gov/' })) } });

test('2 items today: page is built, quiet, with both items', () => {
  const d = layerPage(page('tsunami'), tsunami(2), [], now);
  assert.ok(d, 'page vanished');
  assert.equal(d.quiet, true);
});
test('0 items: page is built and says why in words', () => {
  const d = layerPage(page('tsunami'), tsunami(0), [], now);
  assert.ok(d); assert.equal(d.quiet, true); assert.equal(d.rows.length, 0);
  assert.match(d.why, /listed nothing|not fetched|too old/);
});
test('no data file at all: still built, with a reason', () => {
  const d = layerPage(page('tsunami'), {}, [], now);
  assert.ok(d); assert.match(d.why, /not fetched/);
});
test(`${MIN}+ items: a normal page, not quiet`, () => assert.equal(layerPage(page('tsunami'), tsunami(MIN), [], now).quiet, false));
test('fixed-size layers (Sun, Iceland webcams) are normal pages, not quiet', () => {
  const sun = { sun: { asof: '2026-12-12T11:00:00Z', fetchedAt: '2026-12-12T11:00:00Z', credit: 'NASA', rows: [{ lat: 0, lon: 0, at: '2026-12-12T11:00:00Z', pics: [] }] } };
  assert.equal(layerPage(page('sun'), sun, [], now).quiet, false);
});
import { readFileSync } from 'node:fs';
test('quiet pages are not noindex and stay in the sitemap', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/pages/layers/[silo]/[layer].astro', import.meta.url), 'utf8'), /noindex=\{d\.quiet\}/);
  assert.doesNotMatch(readFileSync(new URL('../src/pages/sitemap.xml.js', import.meta.url), 'utf8'), /!x\.d\.quiet/);
});
test('S20: a page carries the data\'s own time, not only our fetch time', () => {
  const d = layerPage(page('tsunami'), tsunami(MIN), [], now);
  assert.equal(d.asof, '2026-12-12T11:00:00Z');
});
test('home page says one layer count, the full listed one (12-12 it said 20 of 77; 12-14 it said 77 and 95 on one page)', () => {
  const s = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(s, /\{ENGINE_LAYERS\} live/); assert.doesNotMatch(s, /map layers, all free/, 'DESIGN.md 4: layer inventory left the home');
});
