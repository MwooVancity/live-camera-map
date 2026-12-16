// SPEC S5, S6, S8 guards (12-14: they were "Guard: todo"). Read the built site (npm run build first).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, readPages } from './helpers.mjs';
const built = existsSync(join(DIST, 'index.html'));
const pages = built ? readPages() : new Map();
test('S5 first screen: the globe, one line saying what it is, exactly one main button, no pop-up', { skip: !built && 'no build' }, () => {
  const h = pages.get('/');
  assert.match(h, /href="\/map\/">Open the 3D globe/, 'globe one tap from the first screen (DESIGN.md 4: no engine on home)');
  assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, 'one line saying what it is');
  assert.equal((h.split('</section>')[0].match(/class="h-btn"/g) || []).length, 1, 'one main button in the hero');
  assert.doesNotMatch(h, /<dialog[^>]*open|role="dialog"/, 'no pop-up before content');
});
test('S6 a stranger finds things without technical names: search box and the topic list on home', { skip: !built && 'no build' }, () => {
  const h = pages.get('/');
  assert.match(h, /type="search"/);
  assert.match(h, /href="\/layers\//);
});
test('S8 every layer page: data time, source, and one "Open on the 3D globe" button', { skip: !built && 'no build' }, () => {
  const lp = [...pages].filter(([r]) => /^\/layers\/[^/]+\/[^/]+\/$/.test(r));
  assert.ok(lp.length > 20, 'layer pages exist');
  const bad = lp.filter(([, h]) => (h.match(/Open on the 3D globe/g) || []).length < 1 || !/[Ss]ource/.test(h) || !/<time|UTC|updated|ago|Nothing to show right now/.test(h)).map(([r]) => r);
  assert.deepEqual(bad, []);
});
test('about page says how to use the site: information only, emergencies go to official warnings, sources own their data', { skip: !built && 'no build' }, () => {
  const h = pages.get('/about/');
  assert.match(h, /Using this site/); assert.match(h, /In an emergency, follow official warnings/); assert.match(h, /their terms apply/);
});
test('no page tells visitors data is "too old to" show or answer (owner 12-14); a lagging source says it plainly', { skip: !built && 'no build' }, () => {
  assert.deepEqual([...pages].filter(([, h]) => /too old to (show|answer)/i.test(h)).map(([r]) => r), []);
});
test('topic pages: one main "Open on the 3D globe" button, no duplicate globe chip list (critic 12-14)', { skip: !built && 'no build' }, () => {
  const tp = [...pages].filter(([r]) => /^\/layers\/[^/]+\/$/.test(r));
  assert.ok(tp.length > 5);
  assert.deepEqual(tp.filter(([, h]) => /Open on the globe: /.test(h)).map(([r]) => r), []);
});

test('quiet layer pages are noindex and left out of the sitemap (12-15)', async () => {
  const { layerIndexable } = await import('../src/lib/layer-single.mjs');
  assert.equal(layerIndexable({ quiet: true, rows: [] }), false);
  assert.equal(layerIndexable({ quiet: false, rows: [1] }), true);
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../src/pages/sitemap.xml.js', import.meta.url), 'utf8'), /filter\(\(x\) => layerIndexable\(x\.d\)\)/);
  assert.match(readFileSync(new URL('../src/pages/layers/[silo]/[layer].astro', import.meta.url), 'utf8'), /noindex=\{!layerIndexable\(d\)\}/);
});

test('_headers never noindexes godsatlas.com itself; only old domains (12-15 go-live guard)', () => {
  const h = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
  const blocks = h.split(/\n(?=\S)/).filter((b) => /X-Robots-Tag/i.test(b));
  for (const b of blocks) assert.match(b.split('\n')[0], /^https:\/\/(www\.)?worldtrafficcameras\.|^https:\/\/worldtrafficcameras\.pages\.dev/, `noindex header on: ${b.split('\n')[0]}`);
});

test('HARD RULE (owner 12-16): no built page shows "God\'s Eye"; we are God\'s Atlas (links to the engine repo are fine)', () => {
  // 12-16: was skip-when-unbuilt, so the guard passed silently on a fresh checkout; an unbuilt site now fails
  assert.ok(built, `site not built (${DIST}/index.html missing): run npm run build in site/ first`);
  const bad = [...pages].filter(([, html]) => /god.?s\s*eye|god&#39;s eye|god&#x27;s eye/i.test(html.replace(/href="[^"]*"/g, ''))).map(([r]) => r);
  assert.deepEqual(bad, []);
});

test('HARD RULE (owner 12-16): no logo or image file of ours names God\'s Eye (the engine logo was copied in 12-14)', async () => {
  const { readdirSync, readFileSync: rf } = await import('node:fs');
  const dir = new URL('../public/', import.meta.url);
  const bad = readdirSync(dir).filter((f) => /\.(svg|webmanifest|json)$/.test(f) && /god.?s\s*eye/i.test(rf(new URL(f, dir), 'utf8')));
  assert.deepEqual(bad, []);
});
