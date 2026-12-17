// Live critic 12-17 (8 items): layer template, /map/ stages, header dock, breadcrumb, list "Show all".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { watchLoading } from '../src/lib/map-loading.mjs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const page = read('../src/pages/layers/[silo]/[layer].astro'), globe = read('../src/components/LayerGlobe.astro');
const base = read('../src/layouts/Base.astro'), css = read('../src/styles/terminal.css');
const body = page.split('---').slice(2).join('---');

test('#1 one main action under the intro, above the still; the still links to it', () => {
  const cta = body.indexOf('<a class="cta" href={open3d}>Open on the 3D globe</a>');
  assert.ok(cta > body.indexOf('{lead}') && cta < body.indexOf('<LayerGlobe'), 'main action between intro and still');
  assert.match(globe, /<a class="lg-still" href=\{href\}><img/);
});
test('#2 /map/ shows only the last stage reached: "Globe drawn" never before gev:ready', () => {
  const ev = () => { const h = {}; return { addEventListener: (t, f) => { (h[t] ||= []).push(f); }, fire: (t, e = {}) => h[t]?.forEach((f) => f(e)) }; };
  const lis = [{ dataset: {} }, { dataset: {} }, { dataset: {} }];
  const cover = { dataset: {}, remove() {}, querySelector: (q) => (q === 'ol' ? { querySelectorAll: () => lis } : ev()) };
  const frame = Object.assign(ev(), { contentWindow: {} });
  watchLoading({ frame, cover, origin: 'o', win: ev(), now: () => 0, every: () => 1, stop: () => {} });
  assert.deepEqual(lis.map((l) => l.dataset.current), ['true', 'false', 'false']);
  frame.fire('load'); assert.deepEqual(lis.map((l) => l.dataset.current), ['false', 'true', 'false']);
  assert.match(read('../src/pages/map/index.astro'), /\.map-stages li\[data-current='true'\] \{ display:block; \}/);
});
test('#3 #6 one main action per section: the globe frame has a text button, related are plain action buttons', () => {
  assert.doesNotMatch(globe, /class="cta/); assert.doesNotMatch(globe, /lg-open/);
  assert.match(page, /\.act \{[^}]*background: rgba\(255, 255, 255, 0\.05\); border: 1px solid rgba\(255, 255, 255, 0\.14\); border-radius: 10px;/);
  assert.doesNotMatch(page, /\.act \{[^}]*rgba\(0, 212, 255, 0\.1\)/, 'related are not primary');
});
test('#4 the still frame is as wide as the still', () => {
  assert.match(globe, /style=\{still \? `max-width:\$\{still\.w\}px`/); assert.doesNotMatch(globe, /object-fit: contain/);
});
test('#5 logo + search inside the omnibar dock (radius 18, height 56)', () => {
  const dock = base.slice(base.indexOf('<div class="dock">'), base.indexOf('<a href="/map/" aria-current'));
  assert.match(dock, /class="brand"/); assert.match(dock, /id="site-search"/);
  assert.match(css, /header:not\(#x\) \.dock \{[^}]*height: 56px;[^}]*border-radius: 18px;/);
});
test('#7 phones drop the last breadcrumb', () => {
  assert.match(base, /<span class="here"> \/ \{c\.name\}<\/span>/);
  assert.match(css, /max-width: 720px\)[^\n]*nav\.crumbs:not\(#x\) \.here \{ display: none; \}/);
});
test('#8 first 10 rows, then Show all reveals the rest; search filters every row', () => {
  assert.match(page, /const FIRST = 10;/); assert.match(page, /<li class="card" hidden=\{i >= FIRST\}>/);
  assert.match(page, /<button type="button" class="act" data-all>Show all/);
  assert.match(page, /li\.hidden = q \? !li\.textContent!\.toLowerCase\(\)\.includes\(q\) : !open && i >= 10;/);
});
