// Critic round 4 (12-17): phone dock, nav in dock, tab-bar clearance, /map/ loading panel, related buttons, footer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const base = read('../src/layouts/Base.astro'), css = read('../src/styles/terminal.css');
const map = read('../src/pages/map/index.astro'), layer = read('../src/pages/layers/[silo]/[layer].astro');

test('#1 phone dock: logo mark only, search fills the rest, placeholder readable', () => {
  const phone = css.slice(css.indexOf('@media (max-width: 600px)'));
  assert.match(phone, /a\.brand \{ flex: none; font-size: 0;/);
  assert.match(phone, /a\.brand b \{ display: none; \}/);
  assert.match(css, /\.dock #site-search \{ flex: 1 1 auto;/);
  assert.match(css, /\.dock #site-search input::placeholder \{ color: #dde2ea; opacity: 1; \}/);
});
test('#2 nav links are inside the one dock, after the search', () => {
  const dock = base.slice(base.indexOf('<div class="dock">'), base.indexOf('</header>'));
  const search = dock.indexOf('id="site-search"');
  for (const h of ['/map/', '/cameras/', '/layers/', '/sources/']) assert.ok(dock.indexOf(`<a class="nl" href="${h}"`) > search, h);
  assert.ok(dock.lastIndexOf('</div>') > dock.indexOf('href="/sources/"'), 'links close inside the dock');
});
test('#3 tab bar (58 px) never covers content: phone body padding >= 58 + 24', () => {
  const m = [...css.slice(css.indexOf('@media (max-width: 720px) {\n  #tabs')).matchAll(/body \{ padding-bottom: calc\((\d+)px/g)].at(0);
  assert.ok(m && Number(m[1]) >= 82, `padding ${m?.[1]}`);
});
test('#4 /map/ loading frame is a glass panel, radius 16, centred stage pill, 3 links', () => {
  assert.match(map, /\.map-loading \{ background:rgba\(14, 16, 22, 0\.72\); border:1px solid rgba\(255, 255, 255, 0\.1\);/);
  assert.match(map, /:global\(iframe\.map\), \.map-loading \{ border-radius:16px; \}/);
  assert.match(map, /\.map-stages \{ margin:12px auto; \}/);
  assert.equal((map.match(/<p class="map-links">(.*?)<\/p>/)[1].match(/<a /g) || []).length, 3);
});
test('#5 related = engine action buttons, radius 10, full width one line on phone', () => {
  assert.match(layer, /\.act \{[^}]*border-radius: 10px;/);
  assert.match(layer, /\.related \.act \{ margin-top: 0; white-space: nowrap; \}/);
  assert.match(layer, /max-width: 600px\) \{ \.related \{ flex-direction: column; flex-wrap: nowrap; \} \.related li \{ min-width: 0; \} \.related \.act \{ display: block; width: 100%;/);
});
test('#6 footer: Sources, About, Privacy, Status; no one-off pass link; pass still linked from its road', () => {
  const foot = base.slice(base.indexOf('<footer>'), base.indexOf('</footer>'));
  for (const h of ['/sources/', '/about/', '/privacy/', '/status/']) assert.match(foot, new RegExp(`<a href="${h}">`));
  assert.doesNotMatch(foot, /passes\//);
  const road = new URL('../dist/roads/i-80/index.html', import.meta.url), pass = new URL('../dist/passes/donner-pass/index.html', import.meta.url);
  if (existsSync(pass)) assert.match(readFileSync(road, 'utf8'), /href="\/passes\/donner-pass\/"/);
});
