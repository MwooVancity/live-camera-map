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
  assert.match(base, /:global\(\.search input\) \{[^}]*var\(--field\)/);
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
test('every built page has the GEV shell', () => {
  const dir = new URL('../dist/', import.meta.url);
  const pages = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('index.html'));
  const css = readdirSync(new URL('_astro/', dir)).filter((f) => f.endsWith('.css')).map((f) => readFileSync(new URL('_astro/' + f, dir), 'utf8')).join('');
  for (const f of pages) {
    const html = readFileSync(new URL(f.split(sep).join('/'), dir), 'utf8'), r = f.split(sep).join('/');
    assert.ok(html.includes('id="tabs"'), r);
  }
  assert.ok(pages.length > 30, String(pages.length));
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
  for (const f of ['lib/search-ui.mjs', 'lib/search-core.mjs']) for (const l of readFileSync(resolve(root, 'site/src/' + f), 'utf8').split('\n')) assert.ok(!/\/\/ .*[;)]\s*[\w.]+\(.*\);?\s*[\w.]+ = /.test(l) && !/\/\/ .*\.setAttribute\(/.test(l), f + ': ' + l.slice(0, 120));
});

// Code review 2026-11-29: each line fails on the code before the fix.
test('review fixes: autofill keys, print', () => {
  const src = (f) => readFileSync(resolve(root, 'site/src/' + f), 'utf8');
  assert.ok(src('layouts/Base.astro').includes('if (!e.key) return;'));
  assert.ok(src('styles/terminal.css').includes('.row > .more { display: block; }'));
});

test('layer list: only engine layers that run here, one page and one token each, every link a complete hash', async () => {
  const { LAYERS, TOPICS, layerHash } = await import('../src/lib/layers.mjs');
  for (const l of LAYERS) {
    assert.ok(!['traffic', 'alpr-cameras', 'telegeography-submarine-cables', 's2-ghostmaps', 'bikeshare'].includes(l.id), l.id + ' does not run here');
    assert.ok(layerHash(l).includes('&l=' + l.token + '&sc=0') && !layerHash(l).includes('map=osm'), 'owner 12-18: engine default imagery (Esri), no map=osm');
    assert.match(l.slug, /^[a-z0-9-]+$/); assert.ok(TOPICS.includes(l.topic), l.id);
    for (const k of ['name', 'words', 'note', 'source', 'lead', 'not']) assert.ok(l[k], `${l.id}: no ${k}`);
  }
  for (const k of ['id', 'slug', 'token', 'name']) assert.equal(new Set(LAYERS.map((l) => l[k])).size, LAYERS.length, 'duplicate ' + k);
});

test('phone length: no page opens with more than 80 camera rows unfolded', { skip: !existsSync(resolve(root, 'site/dist/index.html')) && 'no dist' }, () => {
  const long = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = resolve(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) { const open = readFileSync(f, 'utf8').replace(/<details class="fold" data-fold(?! open)[^>]*>[\s\S]*?<\/ul><\/details>/g, '').replace(/<details class="fold" data-fold(?! open)[^>]*>[\s\S]*?<\/ol><\/details>/g, ''); const n = (open.match(/ data-ll="/g) || []).length; if (n > 80) long.push(f.slice(root.length) + ' ' + n); } } };
  walk(resolve(root, 'site/dist'));
  assert.deepEqual(long, []);
});


// S16 12-12 (measured 390 px): /privacy/ was 396 px wide (unbreakable host name); fold list links were 20 px tall
test('S16: long words wrap and panel heading links are 44 px', () => {
  const css = readFileSync(new URL('../src/styles/terminal.css', import.meta.url), 'utf8');
  assert.match(css, /main p, main li, main dd \{ overflow-wrap: break-word; \}/);
  assert.match(css, /\.panel h2 > a \{[^}]*min-height: 44px/);
});
