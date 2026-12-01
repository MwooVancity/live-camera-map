// Opens a built map folder in a real browser and fails if it does not start. Usage: node ops/deploy/map-smoke.mjs <map-dist> (needs playwright)
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const { chromium } = createRequire(resolve('package.json'))('playwright');
const OUT = resolve(process.argv[2]), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const f = join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(OUT) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[extname(f)] || 'application/json' }); r.end(readFileSync(f));
}).listen(8911);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 900, height: 600 } }), errs = [];
p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
await p.goto('http://localhost:8911/#v=2&lat=49.25&lon=-123.1&alt=300000&heading=360&pitch=-90&roll=0&style=normal&map=osm&sc=0');
const started = await p.waitForFunction(() => /data layers/i.test(document.body.innerText) && document.querySelector('canvas')?.width > 100 && navigator.serviceWorker?.controller, null, { timeout: 150000 }).then(() => true, () => false);
const api = started ? await p.evaluate(async () => { const j = (u) => fetch(u).then((r) => r.json()); return { cams: JSON.stringify(await j('/api/cctv/sources')).length, transit: (await j('/api/transit/feeds')).feeds.length, rail: (await j('/api/rail/feeds')).feeds.length, weather: (await fetch('/api/weather/manifest?product=x')).status }; }).catch((e) => ({ error: e.message })) : {};
console.log(JSON.stringify({ started, api, errs }));
await b.close(); srv.close();
process.exit(started && api.cams > 500 && api.transit > 0 && api.rail > 0 && api.weather === 400 && !errs.length ? 0 : 1);
