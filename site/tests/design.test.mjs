// Design gate (plan item 24): the site's look stays tied to the measured GEV tokens, and stays readable.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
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
// 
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
  const pairs = [['fg on bg', v('fg'), bg], ['fg on panel', v('fg'), panel], ['link on bg', v('link'), bg], ['link on panel', v('link'), panel], ['muted on bg', v('mut'), bg], ['muted on panel', v('mut', panel), panel], ['button text on cta', v('ctatext'), v('cta')], ['Iceland road page: its answer on a day with no good news', bg, v('field')]];
  const road = readFileSync(resolve(root, 'site/src/pages/iceland-ring-road/index.astro'), 'utf8');
  assert.match(road, /\[data-level="none"\] \{ --state:var\(--field\); \}/); assert.match(road, /#card \.head \{[^}]*background:var\(--state\); color:var\(--bg\);/); assert.doesNotMatch(road, /\.head\[data-level="none"\]/);
  for (const [name, a, b] of pairs) assert.ok(contrast(a, b) >= 4.5, `${name} is ${contrast(a, b).toFixed(2)}:1`);
});

test('field borders are at least 3:1 (WCAG 1.4.11); the old #1f2a33 fails', () => {
  for (const s of [v('bg'), v('panel')]) { assert.ok(contrast(v('field'), s) >= 3); assert.ok(contrast('#1f2a33', s) < 3); }
});

test('Iceland road page: no good news is grey, in both style files (01-01: teal looked like "easily passable")', () => {
  const both = ['site/src/layouts/Base.astro', 'site/src/styles/terminal.css'].map((f) => /--field:\s*(#[0-9a-f]{6})/i.exec(readFileSync(resolve(root, f), 'utf8'))[1].toLowerCase());
  assert.equal(both[0], both[1], 'terminal.css wins on the page; the other tests here read Base.astro');
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(both[1].slice(i, i + 2), 16));
  assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 30, `${both[1]} is a colour, not a grey`);
});

test('phone header and buttons keep 44 px touch targets', () => {
  assert.match(base, /header a \{[^}]*min-height:44px/);
  assert.match(base, /:global\(button\), :global\(select\) \{[^}]*min-height: 44px/);
});

// Owner 2026-11-29: "edge cases browser vs terminal for our users too". Measured in real Chrome that day; these keep the fixes.
test('browser users: skip link, low windows, print', () => {
  const css = readFileSync(resolve(root, 'site/src/styles/terminal.css'), 'utf8');
  assert.match(base, /class="skip" href="#main"/); assert.match(base, /<main id="main" tabindex="-1">/);
  assert.match(css, /scroll-padding: 16px 0 110px/);
  assert.match(css, /@media print/);
});

test('layer list: one slug and token each, every link a complete hash', async () => {
  const { LAYERS, layerHash } = await import('../src/lib/layers.mjs');
  for (const l of LAYERS) {
    assert.ok(layerHash(l).includes('&l=' + l.token + '&sc=0') && layerHash(l).includes('&map=esri-imagery&'), l.id);
    for (const k of ['name', 'source', 'slug']) assert.ok(l[k], `${l.id}: no ${k}`);
  }
  for (const k of ['id', 'slug', 'token', 'name']) assert.equal(new Set(LAYERS.map((l) => l[k])).size, LAYERS.length, 'duplicate ' + k);
});

// S16 12-12 (measured 390 px): /privacy/ was 396 px wide (unbreakable host name); fold list links were 20 px tall
test('S16: long words wrap and panel heading links are 44 px', () => {
  const css = readFileSync(new URL('../src/styles/terminal.css', import.meta.url), 'utf8');
  assert.match(css, /main p, main li, main dd \{ overflow-wrap: break-word; \}/);
  assert.match(css, /\.panel h2 > a \{[^}]*min-height: 44px/);
});
