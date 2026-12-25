// 12-20: on a 320 and 360 px screen no page scrolls sideways and no card breaks a word in the middle. A checker found both after
// the text-matching tests had passed, so this one drives a real browser over every page of the built site (site/dist).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../../site/dist/', import.meta.url));
let chromium = null; try { chromium = createRequire(new URL('../../site/package.json', import.meta.url))('playwright').chromium; } catch { /* no browser library: skipped below */ }
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const routes = ['/404.html', '/about/', '/privacy/', '/sources/'];

test('every page fits a 320 and a 360 px screen; no card word is cut', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 240000 } /* on GitHub (CI) a missing browser library or build FAILS, never skips: run 12-20 would have stayed green with the guard doing nothing */, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), problems = [], queue = routes.flatMap((r) => [[r, 320], [r, 360]]);
  await Promise.all([1, 2, 3, 4].map(async () => {
    for (let j; (j = queue.shift());) {
      const [r, w] = j, p = await b.newPage({ viewport: { width: w, height: 640 } });
      await p.route('https://godsatlas.com/**', (x) => {
        let f = join(dist, decodeURIComponent(new URL(x.request().url()).pathname));
        if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
        return existsSync(f) ? x.fulfill({ status: 200, contentType: T[extname(f)] || 'application/octet-stream', body: readFileSync(f) }) : x.fulfill({ status: 404, body: '' });
      });
      await p.goto('https://godsatlas.com' + r, { waitUntil: 'load' });
      const m = await p.evaluate(() => ({
        side: document.documentElement.scrollWidth - innerWidth,
        cut: [...document.querySelectorAll('.h-card h3, .h-card p')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.textContent.split(/\s+/).some((wd) => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(e).font; s.textContent = wd; document.body.append(s); const wide = s.getBoundingClientRect().width > e.clientWidth + 1; s.remove(); return wide; })).map((e) => e.textContent.slice(0, 30)),
      }));
      if (m.side > 0) problems.push(`${r} at ${w}: scrolls sideways by ${m.side}px`);
      if (m.cut.length) problems.push(`${r} at ${w}: word wider than its card: ${m.cut.slice(0, 2).join(' | ')}`);
      await p.close();
    }
  }));
  await b.close();
  assert.deepEqual(problems, []);
});

// 12-20: the breadcrumb links ("Home") are tap targets: 44 px tall on a phone, on every kind of page.
test('breadcrumb links are 44 px tall on a phone', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 120000 }, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), problems = [];
  for (const r of routes) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.route('https://godsatlas.com/**', (x) => {
      let f = join(dist, decodeURIComponent(new URL(x.request().url()).pathname));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      return existsSync(f) ? x.fulfill({ status: 200, contentType: T[extname(f)] || 'application/octet-stream', body: readFileSync(f) }) : x.fulfill({ status: 404, body: '' });
    });
    await p.goto('https://godsatlas.com' + r, { waitUntil: 'load' });
    const m = await p.evaluate(() => { const a = [...document.querySelectorAll('nav.crumbs a')]; return { n: a.length, small: a.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent) }; });
    if (!m.n) problems.push(`${r}: no breadcrumb link`); if (m.small.length) problems.push(`${r}: breadcrumb link under 44 px: ${m.small.join(' | ')}`);
    await p.close();
  }
  await b.close();
  assert.deepEqual(problems, []);
});

// 12-24: the licence cards are gone; the page (with the credit list opened) must still fit a 320 px screen.
test('sources page: fits a 320 px screen with the camera credits open', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 120000 }, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 320, height: 700 } });
  await p.route('https://godsatlas.com/**', (x) => {
    let f = join(dist, decodeURIComponent(new URL(x.request().url()).pathname));
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    return existsSync(f) ? x.fulfill({ status: 200, contentType: T[extname(f)] || 'application/octet-stream', body: readFileSync(f) }) : x.fulfill({ status: 404, body: '' });
  });
  await p.goto('https://godsatlas.com/sources/', { waitUntil: 'load' });
  const r = await p.evaluate(() => { document.querySelectorAll('details').forEach((d) => { d.open = true; }); return { items: document.querySelectorAll('#cameras li').length, width: document.documentElement.scrollWidth }; });
  await b.close();
  assert.ok(r.items > 10, 'found ' + r.items + ' camera credits');
  assert.ok(r.width <= 320, 'page is ' + r.width + ' px wide');
});
