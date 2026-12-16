// Opens a built map folder in a real browser and fails if it does not start. Usage: node ops/deploy/map-smoke.mjs <map-dist> (needs playwright-core and Chrome)
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const { chromium } = createRequire(resolve('package.json'))('playwright-core');
// Live mode (2026-12-06, ChatGPT: "a passing health check is not a working map"): an https address is opened as a fresh visitor,
// then reloaded as a returning one (cached app code); both must leave the splash screen. Usage: node ops/deploy/map-smoke.mjs https://live.godsatlas.com
if (/^https?:\/\//.test(process.argv[2] || '')) {
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 900, height: 600 } }), errs = [];
  p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  const up = () => p.waitForFunction(() => /data layers/i.test(document.body.innerText) && document.querySelector('canvas')?.width > 100, null, { timeout: 150000 }).then(() => true, () => false);
  await p.goto(process.argv[2].replace(/\/$/, '') + '/#v=2&lat=49.25&lon=-123.1&alt=300000&heading=360&pitch=-90&roll=0&style=normal&map=osm&sc=0');
  const fresh = await up();
  await p.reload();
  const returning = await up();
  // HARD RULE (owner 12-16): we are God's Atlas; the page never shows God's Eye (any apostrophe, any case)
  const brand = await p.evaluate(() => (document.body.innerText + ' ' + document.title).match(/god.?s\s*eye/i)?.[0] || '');
  console.log(JSON.stringify({ fresh, returning, errs, brand }));
  await b.close();
  if (brand && process.env.BRAND_WARN) { (await import('node:fs')).writeFileSync(process.env.BRAND_WARN, brand); console.log('::error::brand leak (update still ships): ' + brand); }
  process.exit(fresh && returning && !errs.length && (!brand || process.env.BRAND_WARN) ? 0 : 1);
}
const OUT = resolve(process.argv[2]), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const f = join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(OUT) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[extname(f)] || 'application/json' }); r.end(readFileSync(f));
}).listen(8911);
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 900, height: 600 } }), errs = [];
p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await p.goto('http://localhost:8911/#v=2&lat=49.25&lon=-123.1&alt=300000&heading=360&pitch=-90&roll=0&style=normal&map=osm&sc=0');
const started = await p.waitForFunction(() => /data layers/i.test(document.body.innerText) && document.querySelector('canvas')?.width > 100 && navigator.serviceWorker?.controller, null, { timeout: 150000 }).then(() => true, () => false);
const api = started ? await p.evaluate(async () => { const j = (u) => fetch(u).then((r) => r.json()); return { cams: JSON.stringify(await j('/api/cctv/sources')).length, transit: (await j('/api/transit/feeds')).feeds.length, rail: (await j('/api/rail/feeds')).feeds.length, weather: (await fetch('/api/weather/manifest?product=x')).status }; }).catch((e) => ({ error: e.message })) : {};
// Layers drawn from live data: a train, bus or bike that cannot be drawn throws here (2026-11-30: GEV's own train layer did).
for (const [l, lat, lon, alt] of [['02', 60.2, 24.9, 150000], ['j', 38.72, -9.14, 15000], ['b', 40.75, -73.98, 6000]]) { const q = await b.newPage({ viewport: { width: 900, height: 600 } }); q.on('pageerror', (e) => errs.push(`${l}: ${e.message.slice(0, 200)}`)); await q.goto(`http://localhost:8911/?x=${l}#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&map=osm&l=${l}&sc=0`); await q.waitForTimeout(60000); await q.close(); }
console.log(JSON.stringify({ started, api, errs }));
await b.close(); srv.close();
process.exit(started && api.cams > 500 && api.transit > 0 && api.rail > 0 && api.weather === 400 && !errs.length ? 0 : 1);
