// Headless 390x844 (and 1536x900) screenshots of a built page from site/dist, plus tab bar / picture measurements.
// Usage: node ops/reports/phone-shot.mjs <path like /layers/hazards/earthquake-map/> <out-prefix>
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
const root = new URL('../../site/dist/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = createServer(async (q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; try { const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const port = srv.address().port, [path = '/', out = 'shot'] = process.argv.slice(2);
const b = await chromium.launch();
for (const [name, w, h, m] of [['phone', 390, 844, true], ['desktop', 1536, 900, false]]) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: m ? 2 : 1, isMobile: m, hasTouch: m });
  await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await pg.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'load' });
  console.log(name, JSON.stringify(await pg.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const x = e.getBoundingClientRect(); return [Math.round(x.top), Math.round(x.bottom), Math.round(x.width)]; };
    return { vh: innerHeight, tabs: r('#tabs'), tabLabels: [...document.querySelectorAll('#tabs a')].map((a) => [a.textContent.trim(), Math.round(a.getBoundingClientRect().bottom)]), crumbs: document.querySelector('nav.crumbs')?.innerText, fig: r('figure.lg'), img: r('figure.lg img'), cap: r('figure.lg figcaption'), main: r('main'), wide: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth - 0 && e.getBoundingClientRect().right > 391).slice(0, 6).map((e) => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right)) };
  })));
  await pg.screenshot({ path: `${out}-${name}.png` });
  await pg.close();
}
await b.close(); srv.close();
