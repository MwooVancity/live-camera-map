// Page-type blockers (12-17): one button style, engine status dots, home search, hub per DESIGN 5, city per DESIGN 5.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const dist = (r) => read(`../dist${r}index.html`);

test('one button part: no filled-teal home button left in src', () => {
  const walk = (d) => readdirSync(new URL(d, import.meta.url), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(`${d}${e.name}/`) : [`${d}${e.name}`]);
  for (const f of walk('../src/').filter((f) => /\.(astro|css)$/.test(f))) assert.ok(!/h-btn/.test(read(f)), f);
});
test('live dot is engine green, never red', () => {
  const lw = read('../src/components/LiveWall.astro');
  assert.match(lw, /\.lw-dot \{[^}]*background: #4be3a0/);
  assert.ok(!lw.includes('#ff3b3b'));
});
test('home: header search shows, road block points to it (one search box, verifier 35d5a97)', () => {
  const h = dist('/');
  assert.ok(h.includes('id="site-search"'), 'header search');
  assert.ok(!h.includes('placeholder="Search road or city"'), 'no second road search box');
  assert.ok(/class="cta" href="\/near\/"/.test(h));
});
test('hazards hub: button, cards with data first, searchable rows, no embedded tables', () => {
  const h = dist('/layers/hazards/');
  assert.ok(h.indexOf('class="cta"') < h.indexOf('class="hz"'), 'button before cards');
  const states = [...h.matchAll(/<li data-state="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(states, [...states].sort((a, b) => (a === 'unavailable') - (b === 'unavailable')));
  assert.ok(h.includes('id="hub-q"') && h.includes('data-hub-list'), 'searchable rows');
  assert.ok(!h.includes('<table'), 'no table on the hub');
  assert.ok(!h.includes('data-layer="'), 'no embedded list panels');
});
test('city: H1 not led by a count, map link framed at the city, no jump buttons', () => {
  const h = dist('/cameras/canada/british-columbia/vancouver/');
  assert.match(h, /<h1[^>]*>Vancouver traffic cameras<\/h1>/);
  assert.match(h, /class="cta" href="\/map\/\?lat=/);
  assert.ok(!h.includes('class="jump"'));
});

test('home page has exactly one search box (the header one), verifier 35d5a97', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  assert.ok(existsSync('dist/index.html'), 'site not built');
  const h = readFileSync('dist/index.html', 'utf8');
  assert.equal((h.match(/type="search"/g) || []).length, 1);
});
