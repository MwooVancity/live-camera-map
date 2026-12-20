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
test('home: header search shows (one search box, verifier 35d5a97)', () => {
  const h = dist('/');
  assert.ok(h.includes('id="site-search"'), 'header search');
  assert.ok(!h.includes('placeholder="Search road or city"'), 'no second road search box');
});
test('home page has exactly one search box (the header one), verifier 35d5a97', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  assert.ok(existsSync('dist/index.html'), 'site not built');
  const h = readFileSync('dist/index.html', 'utf8');
  assert.equal((h.match(/type="search"/g) || []).length, 1);
});
