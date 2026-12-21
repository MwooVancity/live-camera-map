// Search: what it finds, when it fetches, and the address parameters it hands to the globe. Run from site/: node --test tests/search.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { searchData } from '../src/pages/search.json.js';
import { createLoader, prepare, search, normalize } from '../src/lib/search-core.mjs';
import { parseMapParams, gevHash, altFromZoom } from '../src/lib/map-params.mjs';
import { nextIndex } from '../src/lib/search-ui.mjs';
import { readPages } from './helpers.mjs';

const data = searchData(), rows = prepare(data);
const top = (q) => search(rows, q)[0];

// [query, where it must say it is, latitude, longitude], written by hand
for (const [q, where, lat, lon] of [['Los Angeles', 'California, United States', 34.05, -118.24], ['  LOS   ANGELES ', 'California', 34.05, -118.24], ['los ang', 'California', 34.05, -118.24], ['San José', 'California', 37.34, -121.89],
  ['Vancouver', 'British Columbia, Canada', 49.28, -123.12], ['vancouver wa', 'Washington, United States', 45.63, -122.66], ['london', 'United Kingdom', 51.5, -0.12], ['london ontario', 'Ontario, Canada', 42.98, -81.25], ['tokyo', 'Japan', 35.68, 139.69], ['sao paulo', 'Brazil', -23.55, -46.63]])
  test(`"${q}" opens the globe at the right ${where}`, () => {
    const r = top(q), m = /^\/map\/\?lat=(-?[\d.]+)&lon=(-?[\d.]+)&z=11$/.exec(r.url);
    assert.ok(m && Math.abs(m[1] - lat) < 0.5 && Math.abs(m[2] - lon) < 0.5 && r.where.includes(where), JSON.stringify(r));
  });
for (const [q, url] of [['earthquake', '/layers/earthquakes/'], ['ship', '/layers/ships/'], ['hurricane', '/layers/hurricanes/']])
  test(`"${q}" offers its layer page first`, () => assert.equal(top(q)?.url, url));

test('normalize folds letters NFD cannot split: ł ø đ ı (Łódź, Tromsø, Đà Nẵng, Şanlıurfa)', () => { assert.equal(normalize('Łódź'), 'lodz'); assert.equal(normalize('Tromsø'), 'tromso'); assert.equal(normalize('Đà Nẵng'), 'da nang'); assert.equal(normalize('Şanlıurfa'), 'sanliurfa'); });

test('nothing for gibberish, blanks and typos; at most 10; no result twice; every place says where it is', () => {
  for (const q of ['zzzzqq', '', '   ', '--', 'Sacremento']) assert.deepEqual(search(rows, q), [], q);
  for (const q of ['a', 'san', 'map', 'new']) { const r = search(rows, q); assert.ok(r.length > 0 && r.length <= 10); assert.equal(new Set(r).size, r.length); }
  assert.deepEqual(data.places.filter((p) => !p[0] || !Number.isFinite(p[2]) || !Number.isFinite(p[3])), []);
  assert.ok(data.places.filter((p) => !p[1]).length < 20);
});
test('every layer result is a built page, and the file stays small', () => {
  const pages = readPages();
  assert.deepEqual(data.layers.filter((l) => !pages.has(l[2])).map((l) => l[2]), []);
  assert.deepEqual(JSON.parse(readFileSync('dist/search.json', 'utf8')), JSON.parse(JSON.stringify(data)));
  const kb = gzipSync(JSON.stringify(data)).length / 1024; assert.ok(kb < 200, `${kb.toFixed(0)} KB`);
  assert.match(readFileSync('dist/index.html', 'utf8'), /role="search"[^]*type="search"[^]*<noscript>[^]*href="\/layers\/"[^]*<\/noscript>/);
});
test('nothing is fetched before focus, then one file once; a failed fetch is tried again', async () => {
  const calls = []; let fail = true;
  const l = createLoader(async (u) => { calls.push(u); return { ok: !fail, status: 500, json: async () => data }; }, '/live-camera-map/search.json');
  assert.deepEqual(calls, []);
  await assert.rejects(l.focus(), /500/);
  fail = false; await l.focus(); await l.focus();
  assert.equal((await l.query('tokyo'))[0].name, 'Tokyo');
  assert.deepEqual(calls, Array(2).fill('/live-camera-map/search.json'));
});
test('normalize: case, accents, punctuation, spacing', () => { assert.equal(normalize('  Montréal-Nord, QC. '), 'montreal nord qc'); assert.equal(normalize("O'Brien"), 'obrien'); assert.equal(normalize('Київ центр'), normalize('КИЇВ  центр')); });

// ---- UI helper, map params ----
test('keyboard: arrows wrap, other keys keep the index, no results = -1', () => {
  assert.equal(nextIndex(-1, 'ArrowDown', 3), 0); assert.equal(nextIndex(2, 'ArrowDown', 3), 0); assert.equal(nextIndex(0, 'ArrowUp', 3), 2); assert.equal(nextIndex(-1, 'ArrowUp', 3), 2);
  assert.equal(nextIndex(1, 'a', 3), 1); assert.equal(nextIndex(1, 'ArrowDown', 0), -1);
});
test('map params: valid values parse; out-of-range, text and injection are refused', () => {
  assert.deepEqual(parseMapParams('?lat=49.6239&lon=-123.2062&z=11'), { lat: 49.6239, lon: -123.2062, z: 11 });
  assert.deepEqual(parseMapParams('?lat=1&lon=2'), { lat: 1, lon: 2, z: 11 });
  for (const bad of ['', '?lat=91&lon=0', '?lat=0&lon=181', '?lat=abc&lon=0', '?lat=1&lon=2&z=99', '?lat=1&lon=2&z=0', '?lat=1e3&lon=2', '?lat=1&lon=2&z=<script>', '?lat=1&lat=2']) assert.equal(parseMapParams(bad), null, bad);
});
test('GEV hash: the verified form #v=2&lat=&lon=&alt= (format read in gev/scripts/qa-stories.mjs)', () => {
  const h = gevHash({ lat: 49.6239, lon: -123.2062, z: 11 }); assert.match(h, /^#v=2&lat=49\.6239&lon=-123\.2062&alt=\d+&heading=360&pitch=-90&roll=0&style=normal&map=esri-imagery&sc=0&an=[^&]+$/);
  assert.ok(altFromZoom(49, 5) > altFromZoom(49, 11)); assert.ok(altFromZoom(0, 20) >= 200);
});

test('search box and result rows are at least 44px tall (phone tap target)', () => {
  const css = readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8');
  assert.match(css, /:global\(\.search input\) \{[^}]*min-height:44px/);
  assert.match(css, /:global\(\.search li a\) \{[^}]*min-height:44px/);
});

test('hostile map parameters are rejected, never passed on', () => {
  for (const s of ['?lat=NaN&lon=1', '?lat=1e5&lon=1', '?lat=<script>&lon=1', '?lat=1&lon=2&z=99', '?lat=Infinity&lon=2', '?lat=0x10&lon=2', '?lat=%201&lon=2']) assert.equal(parseMapParams(s), null, s);
});

// ---- sub-folder hosting (staging on GitHub Pages): the live test in Chrome found root-relative fetches 404 under /live-camera-map/ ----
import { withBase, cleanBase } from '../src/lib/search-ui.mjs';
test('withBase prefixes root-relative paths only', () => {
  assert.equal(withBase('/live-camera-map', '/cameras/'), '/live-camera-map/cameras/');
  assert.equal(withBase('', '/cameras/'), '/cameras/');
  assert.equal(withBase('/live-camera-map', 'https://example.org/x'), 'https://example.org/x');
  assert.equal(withBase('/live-camera-map', '//evil.example/x'), '//evil.example/x');
});
test('cleanBase accepts one simple folder name and nothing else', () => {
  assert.equal(cleanBase('/live-camera-map'), '/live-camera-map');
  for (const bad of ['', undefined, 'live', '/a/b', 'javascript:alert(1)', '//evil.example', '/"><script>']) assert.equal(cleanBase(bad), '');
});

// 12-20: a phone style hid every header link but the logo, so search results on a phone were an empty box. Results are links inside the header.
test('no style touches header links in general (search results are header links)', () => {
  const css = readFileSync(new URL('../src/styles/terminal.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /header[^{},]*\sa(:not\(\.brand\))?(:hover)?\s*[,{]/, 'a style for all header links also hits the results: name the menu links (a.nl)');
});
