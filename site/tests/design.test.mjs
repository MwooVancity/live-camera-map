// Design gate (plan item 24): the site's look stays tied to the measured GEV tokens, and stays readable.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const base = readFileSync(resolve(root, 'site/src/layouts/Base.astro'), 'utf8');
const tokens = JSON.parse(readFileSync(resolve(root, 'data/gev-design-tokens.json'), 'utf8'));
// 12-18: engine tokens are rgba (foundation.css:13,42); measure what renders: the colour blended over the page bg #0a0a0f
const v = (name, under = '#0a0a0f') => { const m = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6}|rgba\\([^)]*\\))`).exec(base)?.[1]?.toLowerCase(); if (!m || m[0] === '#') return m; const [r, g, b, a] = m.slice(5, -1).split(',').map(Number), u = [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16)); return '#' + [r, g, b].map((c, i) => Math.round(c * a + u[i] * (1 - a)).toString(16).padStart(2, '0')).join(''); };

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// Owner 2026-12-07 ("white text with black background", "every page to look clean") replaced the GEV HUD colours:
// docs/chatgpt-prompts/2026-12-07-clean-design.md. The globe inside /map/ keeps GEV's own look.
test('site colours are the engine colours (owner 12-16 rule 11; replaced the 12-07 black and white rule)', () => {
  assert.equal(v('bg'), '#0a0a0f', 'page background');
  assert.equal(v('fg'), '#e8eaed', 'body text (engine --text-primary)');
  assert.equal(v('link'), v('cta'), 'one accent for links and the main button');
});

test('site fonts are the GEV families, self-hosted (no third-party font request)', () => {
  assert.match(base, new RegExp(`--font-body:\\s*${tokens.bodyFont}`));
  assert.match(base, new RegExp(`--font-mono:\\s*'${tokens.monoFont}'`));
  for (const f of ['inter-latin-400-normal', 'inter-latin-600-normal', 'jetbrains-mono-latin-400-normal', 'jetbrains-mono-latin-700-normal']) {
    assert.ok(existsSync(resolve(root, `site/public/fonts/${f}.woff2`)), `missing font file ${f}`);
  }
  assert.doesNotMatch(base, /fonts\.googleapis\.com|fonts\.gstatic\.com/, 'a third-party font host');
});

test('WCAG AA contrast (4.5:1) for every text pair the theme uses', () => {
  const bg = v('bg'), panel = v('panel');
  const pairs = [['fg on bg', v('fg'), bg], ['fg on panel', v('fg'), panel], ['link on bg', v('link'), bg], ['link on panel', v('link'), panel], ['muted on bg', v('mut'), bg], ['muted on panel', v('mut', panel), panel], ['button text on cta', v('ctatext'), v('cta')]];
  for (const [name, a, b] of pairs) assert.ok(contrast(a, b) >= 4.5, `${name} is ${contrast(a, b).toFixed(2)}:1`);
});

test('field borders are at least 3:1 (WCAG 1.4.11); the old #1f2a33 fails', () => {
  for (const s of [v('bg'), v('panel')]) { assert.ok(contrast(v('field'), s) >= 3); assert.ok(contrast('#1f2a33', s) < 3); }
  assert.match(base, /:global\(\.search input\), :global\(\.filters input\) \{[^}]*var\(--field\)/);
});

test('phone header: nav links, search and buttons keep 44 px touch targets (measured 390 px: header 109 px, all targets 44, no sideways scroll)', () => {
  const phone = /@media \(max-width:600px\)\s*\{([^}]*\{[^}]*\}[^}]*)+\}/.exec(base)?.[0] ?? '';
  assert.match(phone, /header a \{[^}]*min-height:44px/, 'header links under 600 px');
  assert.match(base, /:global\(\.search input\) \{[^}]*min-height:44px/, 'search input');
  assert.match(base, /:global\(button\), :global\(select\) \{[^}]*min-height: 44px/, 'buttons and selects');
});

test('search styles are global: the home search box and rows added by script get them (no data-astro-cid in the selector)', () => {
  const dir = new URL('../dist/', import.meta.url);
  const css = readdirSync(new URL('_astro/', dir)).filter((f) => f.endsWith('.css')).map((f) => readFileSync(new URL('_astro/' + f, dir), 'utf8')).join('') + readFileSync(new URL('index.html', dir), 'utf8');
  assert.match(css, /\.search li a\{[^}]*min-height:44px/);
  assert.match(css, /\.search input\{[^}]*min-height:44px/);
  assert.doesNotMatch(css, /\.search (li|ul|input)\[data-astro-cid/);
});

// Owner 2026-11-29: "If our website UI = gev terminal we can wim". Every page carries the terminal shell; camera pages carry the viewport and the tiles.
test('every built page has the GEV shell; home, region, city and road pages have the round viewport and counter tiles', () => {
  const dir = new URL('../dist/', import.meta.url);
  const pages = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('index.html'));
  const css = readdirSync(new URL('_astro/', dir)).filter((f) => f.endsWith('.css')).map((f) => readFileSync(new URL('_astro/' + f, dir), 'utf8')).join('');
  for (const part of ['.deck', '.scope', '.tiles', '.pill', '#tabs', 'backdrop'].slice(0, 5)) assert.ok(css.includes(part) || readFileSync(new URL('index.html', dir), 'utf8').includes(part), part);
  let n = 0;
  for (const f of pages) {
    const html = readFileSync(new URL(f.split(sep).join('/'), dir), 'utf8'), r = f.split(sep).join('/');
    assert.ok(html.includes('id="tabs"'), r);
    if (/^cameras\/[^/]+\/[^/]+\//.test(r) || /^roads\/[^/]+\//.test(r)) { n++; assert.ok(html.includes('class="tiles') && html.includes('class="scope"'), r); }
  }
  assert.ok(n > 80, String(n));
});

// Owner 2026-11-29: "edge cases browser vs terminal for our users too". Measured in real Chrome that day; these keep the fixes.
test('browser users: skip link, search keys, dock never over the globe, low windows, print, no WebGL, no JavaScript', () => {
  const css = readFileSync(resolve(root, 'site/src/styles/terminal.css'), 'utf8');
  assert.match(base, /class="skip" href="#main"/); assert.match(base, /<main id="main" tabindex="-1">/);
  assert.match(base, /ctrlKey \|\| e\.metaKey/); assert.match(base, /INPUT\|TEXTAREA\|SELECT/, '"/" is not stolen while typing');
  // Go-live review 2026-12-02: a fixed search dock covered page text while scrolling (desktop screenshots); it stays in the header.
  assert.doesNotMatch(css, /#site-search \{[^}]*position: fixed/, 'no floating search over reading text');
  assert.match(css, /scroll-padding: 16px 0 110px/);
  assert.match(css, /@media print/);
  const map = readFileSync(resolve(root, 'site/src/pages/map/index.astro'), 'utf8');
  assert.match(map, /cannot draw the 3D globe/); assert.match(map, /<noscript><style>\.map-wrap/);
  assert.match(base, /'on-map'/);
});

// Whole-project bug hunt 2026-11-29: a comment on one line had eaten the code that made every search result a link.
test('no line comment is followed by code on the same line in shipped scripts', () => {
  for (const f of ['lib/search-ui.mjs', 'lib/search-core.mjs', 'scripts/saved.ts']) for (const l of readFileSync(resolve(root, 'site/src/' + f), 'utf8').split('\n')) assert.ok(!/\/\/ .*[;)]\s*[\w.]+\(.*\);?\s*[\w.]+ = /.test(l) && !/\/\/ .*\.setAttribute\(/.test(l), f + ': ' + l.slice(0, 120));
});

// Code review 2026-11-29: each line fails on the code before the fix.
test('review fixes: dated check time, old pictures counted, autofill keys, no-WebGL wording, honest viewport label, print', () => {
  const src = (f) => readFileSync(resolve(root, 'site/src/' + f), 'utf8');
  for (const f of ['pages/cameras/[country]/[region]/[city].astro', 'pages/cameras/[country]/[region]/index.astro', 'pages/roads/[road].astro']) {
    assert.ok(!src(f).includes('asof.slice(11, 16)}</dd>'), f + ': time without its date');
    assert.ok(src(f).includes('hb.counts.stale > 0'), f + ': tiles must add up');
  }
  assert.ok(!src('pages/status/index.astro').includes('asof.slice(11, 16)}</dd>'));
  assert.ok(src('layouts/Base.astro').includes('if (!e.key) return;'));
  assert.ok(src('pages/map/index.astro').includes("frame ? 'This browser cannot draw the globe'"));
  assert.ok(src('styles/terminal.css').includes('.row > .more { display: block; }'));
});

test('homepage layers: only real GEV layers, none that cannot run here, every link a complete hash', async () => {
  const { LAYERS, layerHash, SEEN } = await import('../src/lib/layers.mjs');
  const rows = JSON.parse(readFileSync(resolve(root, 'data/gev-parity.json'), 'utf8')).rows.map((x) => x.feature);
  for (const l of LAYERS) {
    assert.ok(rows.includes('layer ' + l.id + ' (share token ' + l.token + ')'), l.id);
    assert.ok(!['ais-live-vessels', 'traffic', 'alpr-cameras', 'telegeography-submarine-cables', 'gnss-integrity', 'cctv'].includes(l.id), l.id + ' does not run here'); // 12-13: military + wildlife-sightings seen drawing on live.godsatlas.com (aircraft cards, 34 whale sightings)
    assert.ok(layerHash(l).includes('&l=' + l.token + '&sc=0') && !layerHash(l).includes('map=osm'), 'owner 12-18: engine default imagery (Esri), no map=osm');
    assert.doesNotMatch(l.name + l.note, /live|real.?time/i);
  }
  assert.equal(new Set(LAYERS.map((l) => l.token)).size, LAYERS.length);
  assert.match(SEEN, /^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/);
});

test('task first: long lists fold, every camera stays in the page, facts about the list come after the cameras', { skip: !existsSync(resolve(root, 'site/dist/cameras/united-states/washington-state/index.html')) && 'no dist' }, () => {
  const page = (p) => readFileSync(resolve(root, 'site/dist', p, 'index.html'), 'utf8');
  const wa = page('cameras/united-states/washington-state'), n = +wa.match(/data-block="cameras"[^>]*data-count="([0-9]+)"/)[1];
  assert.equal((wa.match(/data-ll="/g) || []).length, n, 'a fold must not lose a camera');
  assert.ok((wa.match(/<details class="fold"/g) || []).length > 20);
  assert.ok(wa.indexOf('Which road?') < wa.indexOf('data-block="cameras"') && wa.indexOf('data-block="cameras"') < wa.indexOf('About this list</h2>'));
  const i5 = page('roads/i-5');
  assert.equal((i5.match(/data-ll="/g) || []).length, +i5.match(/data-block="cameras"[^>]*data-count="([0-9]+)"/)[1]);
  assert.ok(i5.indexOf('Do not use this page while driving') < i5.indexOf('data-block="cameras"'));
  assert.ok(i5.indexOf('data-block="cameras"') < i5.indexOf('About this list</h2>'));
  const tools = readFileSync(resolve(root, 'site/src/components/CameraListTools.astro'), 'utf8');
  assert.ok(tools.indexOf("addEventListener('click'", tools.indexOf('data-nearest-btn')) < tools.indexOf('getCurrentPosition'), 'position asked only after a tap');
});

test('layer pages: old, future, unknown or broken parts show no rows; every silo layer exists; no row is invented', async () => {
  const { SILOS, MAX_AGE_H, freshPart, tablesOf, near } = await import('../src/lib/layer-pages.mjs');
  const { LAYERS } = await import('../src/lib/layers.mjs');
  const { PARTS, run } = await import('../../ops/importers/layers.mjs');
  const now = new Date('2026-11-30T12:00:00Z'), at = (h) => new Date(now - h * 36e5).toISOString();
  assert.deepEqual(SILOS.flatMap((x) => x.layers).sort(), LAYERS.map((l) => l.id).sort(), 'each layer in exactly one silo');
  assert.deepEqual(SILOS.flatMap((x) => x.parts).sort(), Object.keys(PARTS).sort());
  for (const id of Object.keys(PARTS)) assert.ok(id in MAX_AGE_H, id);
  const ok = { asof: at(1), fetchedAt: at(0), rows: [1] };
  assert.ok(freshPart({ quakes: ok }, 'quakes', now));
  for (const bad of [{ ...ok, asof: at(25) }, { ...ok, asof: at(-2) }, { ...ok, asof: 'x' }, { ...ok, rows: null }, undefined]) assert.equal(freshPart({ quakes: bad }, 'quakes', now), null);
  assert.equal(freshPart({ zzz: ok }, 'zzz', now), null);
  assert.deepEqual(tablesOf(SILOS[0], {}, [], () => null, now), []);
  const { nowRows } = await import('../src/lib/layer-pages.mjs');
  assert.deepEqual(nowRows({}, now), []); assert.deepEqual(nowRows({ alerts: { asof: at(7), rows: [1], total: 5 } }, now), [], 'an old number is never shown as the latest');
  assert.equal(nowRows({ alerts: { asof: at(1), rows: [1], total: 5 } }, now)[0].big, '5');
  assert.equal(near([{ lat: 50, lon: 0 }, { lat: 50, lon: 3 }], { lat: 50, lon: 0.1 }, 40), 1);
  for (const [id, p] of Object.entries(PARTS)) for (const bad of [null, {}, '<html>', { features: 'x', rows: 1 }]) if (!p.file) assert.throws(() => { const x = p.read(bad); if (!x.rows.length) throw new Error('empty'); }, undefined, id);
  // one bad feed keeps its old rows and does not stop the others; a closed licence drops the part
  const { mkdtempSync, writeFileSync, readFileSync: rd } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const outFile = resolve(mkdtempSync(resolve(tmpdir(), 'ly-')), 'l.json');
  writeFileSync(outFile, JSON.stringify({ parts: { quakes: { asof: at(3), rows: ['old'] }, heat: { rows: ['old'] } } }));
  const perms = JSON.parse(readFileSync(resolve(root, 'data/source-permissions.json'), 'utf8')).sources.map((x) => (x.id === 'nasa-firms-active-fires' ? { ...x, commercialStatus: 'unknown' } : x));
  const r = await run({ get: async (p, id) => { if (id === 'dams') return [{ properties: { tags: { operator: 'A' } } }]; throw new Error('down'); }, outFile, now, perms, log() {} });
  const doc = JSON.parse(rd(outFile, 'utf8'));
  assert.equal(r.written, true); assert.deepEqual(doc.parts.quakes.rows, ['old']); assert.equal(doc.parts.heat, undefined); assert.equal(doc.parts.dams.total, 1);
  assert.equal((await run({ get: async () => { throw new Error('down'); }, outFile, now, perms, log() {} })).written, false);
});

test('near me, merged closures, layer addresses and search words', async () => {
  const { around, parsePoint, mergeSame } = await import('../src/lib/near-me.mjs');
  const now = new Date('2026-11-30T12:00:00Z'), s = { id: 'x', km: 50, max: 1, asof: '2026-11-30T11:00:00Z', maxH: 6, rows: [['near', '', 50, 0.1], ['nearer', '', 50, 0], ['nearer', '', 50, 0.05], ['far', '', 10, 0], ['bad', '', null, 0]] };
  const [r] = around([s], { lat: 50, lon: 0 }, now);
  assert.equal(r.state, 'some'); assert.equal(r.total, 2); assert.deepEqual(r.rows.map((x) => x.text), ['nearer']);
  for (const asof of ['2026-11-30T01:00:00Z', '', 'x']) assert.equal(around([{ ...s, asof }], { lat: 50, lon: 0 }, now)[0].state, 'old', 'old is never "none near you"');
  assert.equal(around([s], { lat: -50, lon: 0 }, now)[0].state, 'none');
  assert.equal(around([{ ...s, box: [32, -125, 42, -114] }], { lat: 47.6, lon: -122.3 }, now)[0].state, 'outside', 'a place we do not cover is never answered with none');
  assert.equal(around([{ ...s, box: [49, -1, 51, 1] }], { lat: 50, lon: 0 }, now)[0].state, 'some');
  assert.deepEqual(parsePoint('47.61, -122.33'), { lat: 47.61, lon: -122.33 });
  for (const bad of ['', 'Seattle', '91, 0', '0, 181', '1', '1,2,3', null]) assert.equal(parsePoint(bad), null, String(bad));
  const m = mergeSame([{ t: 'a', e: 1 }, { t: 'a', e: 2 }, { t: 'a', e: 2 }, { t: 'b', e: 1 }], (i) => i.t, (i) => i.e);
  assert.deepEqual(m.map((x) => [x.t, x.ends, x.copies]), [['a', [1, 2], 3], ['b', [1], 1]]);
  const { LAYERS, layerOf } = await import('../src/lib/layers.mjs'), { SILOS } = await import('../src/lib/layer-pages.mjs');
  for (const l of LAYERS) assert.ok(SILOS.find((x) => x.layers.includes(l.id) && '/layers/' + x.slug + '/' === l.page), l.id);
  assert.equal(layerOf('?layer=earthquakes').token, 'e');
  for (const bad of ['', '?layer=', '?layer=__proto__', '?layer=<x>']) assert.equal(layerOf(bad), null);
  const { search } = await import('../src/lib/search-core.mjs');
  const rows = LAYERS.map((l) => ['layer:' + l.id, 'layer', l.name, l.words, 'Map layers', '', 0, 0, l.page, 'World']);
  for (const [q, id] of [['earthquakes', 'earthquakes'], ['earthquake', 'earthquakes'], ['satellite', 'satellites'], ['iss', 'satellites'], ['wildfire', 'local-firms'], ['weather', 'wind'], ['data center', 'local-datacenters']]) assert.equal(search([{ rows }], q)[0]?.id, 'layer:' + id, q);
});
test('phone length: no page opens with more than 80 camera rows unfolded', { skip: !existsSync(resolve(root, 'site/dist/index.html')) && 'no dist' }, () => {
  const long = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = resolve(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) { const open = readFileSync(f, 'utf8').replace(/<details class="fold" data-fold(?! open)[^>]*>[\s\S]*?<\/ul><\/details>/g, '').replace(/<details class="fold" data-fold(?! open)[^>]*>[\s\S]*?<\/ol><\/details>/g, ''); const n = (open.match(/ data-ll="/g) || []).length; if (n > 80) long.push(f.slice(root.length) + ' ' + n); } } };
  walk(resolve(root, 'site/dist'));
  assert.deepEqual(long, []);
});

test('folds: every camera once, by road or in name order, no fold over the chunk when there is no road', async () => {
  const { foldsOf, CHUNK } = await import('../src/lib/folds.mjs');
  const l = Array.from({ length: 95 }, (_, i) => ({ name: 'c' + i, road: '' })), f = foldsOf(l, (c) => c.name);
  assert.equal(new Set(f.flatMap((x) => x.list)).size, 95); assert.ok(f.every((x) => x.list.length <= CHUNK && !x.open)); assert.equal(f[0].name, 'c0 to c39');
  const g = foldsOf([{ name: 'a', road: 'X' }, { name: 'b', road: '' }, { name: 'c', road: 'Y' }, { name: 'd', road: 'Y' }], (c) => c.name);
  assert.deepEqual(g.map((x) => x.name), ['Y', 'X', 'Road not recorded']); assert.ok(g.every((x) => x.open)); assert.equal(foldsOf([], (c) => c.name).length, 1);
});

test('flights part: military, ground, unnamed and repeat aircraft left out; air quality without a key is skipped', async () => {
  const { PARTS } = await import('../../ops/importers/layers.mjs');
  const a = { hex: 'a', flight: 'ASA1 ', t: 'B738', alt_baro: 3000, gs: 200, lat: 47.5, lon: -122.3 };
  const d = { now: Date.parse('2026-12-06T00:00:00Z'), ac: [a, { ...a, hex: 'm', dbFlags: 1 }, { ...a, hex: 'g', alt_baro: 'ground' }, { ...a, hex: 'n', flight: '  ' }] };
  const x = PARTS.flights.read([d, d, d, d, d]);
  assert.deepEqual(x.rows.map((r) => [r.flight, r.hub]), [['ASA1', 'Seattle']]);
  assert.equal(x.asof, '2026-12-06T00:00:00.000Z');
  const k = process.env.OPENAQ_API_KEY; delete process.env.OPENAQ_API_KEY;
  await assert.rejects(PARTS.airquality.load(), /no OPENAQ_API_KEY/);
  if (k) process.env.OPENAQ_API_KEY = k;
});
// S16 12-12 (measured 390 px): /privacy/ was 396 px wide (unbreakable host name); fold list links were 20 px tall
test('S16: long words wrap and fold list links are 44 px', () => {
  const css = readFileSync(new URL('../src/styles/terminal.css', import.meta.url), 'utf8');
  assert.match(css, /main p, main li, main dd \{ overflow-wrap: break-word; \}/);
  assert.match(css, /details\.fold li > a:only-child, \.panel h2 > a \{[^}]*min-height: 44px/);
});
