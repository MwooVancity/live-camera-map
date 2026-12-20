// DESIGN.md section 4: the home is the frozen 5 blocks; deleted sections stay deleted; a missing feed says UNAVAILABLE.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const f = new URL('../dist/index.html', import.meta.url);
test('home source is the 5-block page', () => {
  const s = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  for (const x of ['Explore the live world.', 'Happening now', 'Pick a topic', 'UNAVAILABLE']) assert.ok(s.includes(x), x);
  for (const x of ['LiveWall', 'HomeLayers', 'Earth.astro']) assert.ok(!s.includes(x), x);
});
test('home is the 5-block design', { skip: !existsSync(f) && 'no dist' }, () => {
  const html = readFileSync(f, 'utf8');
  assert.match(html, /<h1>Explore the live world\.<\/h1>/);
  for (const h of ['Happening now', 'Pick a topic']) assert.ok(html.includes(h), h);
  for (const c of ['Earthquakes', 'Wildfires', 'Weather alerts', 'Flights']) assert.match(html, new RegExp(`<h3[^>]*>${c}</h3>`), c);
  assert.equal((html.match(/class="h-card"/g) || []).length, 10, '4 now cards + 6 topics');
  assert.equal((html.match(/data-state="(ok|unavailable)"/g) || []).length, 4);
  assert.ok(!/data-state="unavailable"[^]*?<\/li>/.test(html) || html.includes('UNAVAILABLE'));
  for (const gone of ['class="earth"', 'class="tiles', 'Cameras by country</h2>', 'Traffic cameras by city', 'map layers, all free', 'What else you can do', 'class="lgrid']) assert.ok(!html.includes(gone), gone);
  assert.ok(html.includes('href="/sources/"') && html.includes('href="/privacy/"'), 'site footer links stay; no second home footer');
});

test('the home page links nothing of the deleted camera site (2026-12-20)', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8'), /href="\/(cameras|roads|near|status|saved)\//);
});
