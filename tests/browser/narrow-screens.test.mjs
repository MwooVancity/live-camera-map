// 12-20: on a 320 and 360 px screen no page scrolls sideways and no card breaks a word in the middle. A checker found both after
// the text-matching tests had passed, so this one drives a real browser over every page of the built site (site/dist).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../../site/dist/', import.meta.url));
const { LAYERS, layerPage } = await import('../../site/src/lib/layers.mjs');
let chromium = null; try { chromium = createRequire(new URL('../../site/package.json', import.meta.url))('playwright').chromium; } catch { /* no browser library: skipped below */ }
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const routes = ['/', '/layers/', '/404.html', '/globe/', '/about/', '/privacy/', '/sources/', ...LAYERS.map(layerPage)];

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

// 12-20: on a phone layer page the globe button sat on top of the search list and covered its last result.
test('search results are never covered by the page, on home, a layer page and the 404', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 120000 }, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), problems = [];
  for (const [r, w, h] of [['/layers/wind/', 390, 844], ['/layers/wind/', 1440, 900], ['/404.html', 390, 844], ['/', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.route('https://godsatlas.com/**', (x) => {
      let f = join(dist, decodeURIComponent(new URL(x.request().url()).pathname));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      return existsSync(f) ? x.fulfill({ status: 200, contentType: T[extname(f)] || 'application/octet-stream', body: readFileSync(f) }) : x.fulfill({ status: 404, body: '' });
    });
    await p.goto('https://godsatlas.com' + r, { waitUntil: 'load' });
    await p.locator('#site-search-box').click(); await p.keyboard.type('sat', { delay: 30 });
    await p.waitForFunction(() => document.querySelectorAll('#site-search-list a').length > 1, null, { timeout: 10000 });
    const covered = await p.evaluate(() => [...document.querySelectorAll('#site-search-list a')].filter((a) => { const q = a.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !t || !t.closest('#site-search-list'); }).map((a) => a.textContent.trim().slice(0, 25)));
    if (covered.length) problems.push(`${r} at ${w}: covered: ${covered.join(' | ')}`);
    await p.close();
  }
  await b.close();
  assert.deepEqual(problems, []);
});

// 12-20: a 12 px credit link is still a tap target: 44 px tall on a phone (home credit and every layer page caption).
test('credit links under the globe picture are 44 px tall on a phone', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 120000 }, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), problems = [];
  for (const r of ['/', '/layers/wind/', '/layers/earthquakes/']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.route('https://godsatlas.com/**', (x) => {
      let f = join(dist, decodeURIComponent(new URL(x.request().url()).pathname));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      return existsSync(f) ? x.fulfill({ status: 200, contentType: T[extname(f)] || 'application/octet-stream', body: readFileSync(f) }) : x.fulfill({ status: 404, body: '' });
    });
    await p.goto('https://godsatlas.com' + r, { waitUntil: 'load' });
    const small = await p.evaluate(() => [...document.querySelectorAll('.h-credit a, figcaption a')].filter((a) => a.getBoundingClientRect().height < 43.5).map((a) => a.textContent.slice(0, 20)));
    const n = await p.evaluate(() => document.querySelectorAll('.h-credit a, figcaption a').length);
    if (!n) problems.push(`${r}: no credit link found`); if (small.length) problems.push(`${r}: credit link under 44 px: ${small.join(' | ')}`);
    await p.close();
  }
  await b.close();
  assert.deepEqual(problems, []);
});

// 12-20: every row of cards reaches the right edge of its list on a wide screen (a checker found 4 + 3 with an empty slot).
test('card rows are full on wide screens', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 120000 }, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), problems = [];
  for (const [r, w] of [['/', 1440], ['/layers/', 1440], ['/layers/', 1000], ['/404.html', 1440], ['/layers/wind/', 1440]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.route('https://godsatlas.com/**', (x) => {
      let f = join(dist, decodeURIComponent(new URL(x.request().url()).pathname));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      return existsSync(f) ? x.fulfill({ status: 200, contentType: T[extname(f)] || 'application/octet-stream', body: readFileSync(f) }) : x.fulfill({ status: 404, body: '' });
    });
    await p.goto('https://godsatlas.com' + r, { waitUntil: 'load' });
    const bad = await p.evaluate(() => [...document.querySelectorAll('ul.h-cards')].flatMap((ul) => { const right = ul.getBoundingClientRect().right, rows = {}; for (const c of ul.children) { const q = c.getBoundingClientRect(); (rows[Math.round(q.top)] ||= []).push(q.right); } return Object.values(rows).filter((rr) => Math.abs(Math.max(...rr) - right) > 2).map((rr) => `${ul.children.length} cards, a row ends ${Math.round(right - Math.max(...rr))}px short`); }));
    if (bad.length) problems.push(`${r} at ${w}: ${bad.join('; ')}`);
    await p.close();
  }
  await b.close();
  assert.deepEqual(problems, []);
});

// 12-20: the breadcrumb links ("Home", "Layers") are tap targets: 44 px tall on a phone, on every kind of page.
test('breadcrumb links are 44 px tall on a phone', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 120000 }, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), problems = [];
  for (const r of ['/layers/', '/layers/wind/', '/about/', '/privacy/', '/sources/', '/globe/', '/404.html']) {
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

// 12-21: at 320 px the licence value column on /sources/ was 52 px wide and cut words (checker 12-20); labels now stack over values.
test('sources page: every licence value is at least 200 px wide on a 320 px screen', { skip: !process.env.CI && (!chromium || !existsSync(dist)) && 'no playwright or no site/dist', timeout: 120000 }, async () => {
  assert.ok(chromium && existsSync(dist), 'no playwright or no site/dist');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 320, height: 700 } });
  await p.route('https://godsatlas.com/**', (x) => {
    let f = join(dist, decodeURIComponent(new URL(x.request().url()).pathname));
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    return existsSync(f) ? x.fulfill({ status: 200, contentType: T[extname(f)] || 'application/octet-stream', body: readFileSync(f) }) : x.fulfill({ status: 404, body: '' });
  });
  await p.goto('https://godsatlas.com/sources/', { waitUntil: 'load' });
  const w = await p.evaluate(() => [...document.querySelectorAll('main dl dd')].map((d) => Math.round(d.getBoundingClientRect().width)));
  await b.close();
  assert.ok(w.length > 10, `found ${w.length} licence values`);
  assert.ok(Math.min(...w) >= 200, `narrowest value column ${Math.min(...w)} px`);
});
