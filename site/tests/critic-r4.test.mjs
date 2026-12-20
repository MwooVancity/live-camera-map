// Critic round 4 (12-17): phone dock, nav in dock, tab-bar clearance, /map/ loading panel, related buttons, footer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const base = read('../src/layouts/Base.astro'), css = read('../src/styles/terminal.css');
const map = read('../src/pages/map/index.astro');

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
  for (const h of ['/map/', '/layers/', '/sources/']) assert.ok(dock.indexOf(`<a class="nl" href="${h}"`) > search, h);
  assert.ok(dock.lastIndexOf('</div>') > dock.indexOf('href="/sources/"'), 'links close inside the dock');
});
test('#3 tab bar (58 px) never covers content: phone body padding >= 58 + 24', () => {
  const m = [...css.slice(css.search(/@media \(max-width: 720px\) \{\r?\n  #tabs/)).matchAll(/body \{ padding-bottom: calc\((\d+)px/g)].at(0);
  assert.ok(m && Number(m[1]) >= 82, `padding ${m?.[1]}`);
});
test('#4 /map/ loading frame is a glass panel, radius 16, centred stage pill, link to the layer pages', () => {
  assert.match(map, /\.map-loading \{ background:rgba\(14, 16, 22, 0\.72\); border:1px solid rgba\(255, 255, 255, 0\.1\);/);
  assert.match(map, /:global\(iframe\.map\), \.map-loading \{ border-radius:16px; \}/);
  assert.match(map, /\.map-stages \{ margin:12px auto; \}/);
  assert.equal((map.match(/<p class="map-links">(.*?)<\/p>/)[1].match(/<a /g) || []).length, 1);
});
test('#6 footer: Sources, About, Privacy', () => {
  const foot = base.slice(base.indexOf('<footer>'), base.indexOf('</footer>'));
  for (const h of ['/sources/', '/about/', '/privacy/']) assert.match(foot, new RegExp(`<a href="${h}">`));
});
