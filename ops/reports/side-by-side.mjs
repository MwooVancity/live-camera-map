// THE RULE (CLAUDE.md 1): one picture per engine layer, our map on the left, the engine's own app on the right, same layer and camera.
// Every layer the engine registers is shown (not only the ones with a page), so a new engine layer gets its pair automatically.
// A machine cannot judge "looks the same" (live data differs on every load): a person or a fresh critic looks at each pair.
// Usage: node ops/reports/side-by-side.mjs [layer-id,id...]   env: OURS (default https://live.godsatlas.com), ENGINE (default http://127.0.0.1:5173 = the engine run in a terminal: npm --prefix gev run dev -- --port 5173)
// Needs playwright (same install as tests.yml). One page at a time, one try per page, the engine runs on this machine and has no API keys: a key-based layer shows KEY REQUIRED there while ours has data. That difference is expected (EDGE-CASES.md); anything else is a bug.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '../..');
let chromium; // playwright comes from site/ (CI installs it there) or, on the laptop, from the engine clone's node_modules (read only)
for (const d of ['site', 'gev']) { try { ({ chromium } = createRequire(resolve(root, d, 'package.json'))('playwright')); break; } catch { /* next */ } }
const { LAYER_STATE_REGISTRY } = await import(pathToFileURL(resolve(root, 'gev/src/data/layerState.js')).href);
const { LAYERS, layerHash } = await import(pathToFileURL(resolve(root, 'site/src/lib/layers.mjs')).href);
const OURS = (process.env.OURS || 'https://live.godsatlas.com').replace(/\/$/, ''), ENGINE = (process.env.ENGINE || 'http://127.0.0.1:5173').replace(/\/$/, '');
const only = process.argv[2] ? process.argv[2].split(',') : null;
const out = resolve(root, 'ops/reports/side-by-side'); mkdirSync(out, { recursive: true });
const hashOf = ({ id, token }) => { const page = LAYERS.find((l) => l.id === id); return layerHash(page || { token }); }; // page camera when there is one, else the global default

const b = await chromium.launch({ args: process.env.CI ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11'] });
const shot = async (url, path) => {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load', timeout: 45000 }).catch(() => {});
  await p.waitForTimeout(18000);
  await p.screenshot({ path }); await ctx.close();
};
const img = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const sheet = await b.newContext({ viewport: { width: 2580, height: 860 } });
const rows = [];
for (const l of LAYER_STATE_REGISTRY) {
  if (only && !only.includes(l.id)) continue;
  const q = '/?welcome=0' + hashOf(l), a = `${out}/${l.id}-ours.png`, e = `${out}/${l.id}-engine.png`;
  await shot(OURS + q, a); await shot(ENGINE + q, e);
  const pg = await sheet.newPage();
  await pg.setContent(`<body style="margin:0;background:#222;color:#fff;font:20px sans-serif"><div style="display:flex;gap:20px;padding:10px"><div><div>OURS ${OURS}: ${l.id}</div><img src="${img(a)}" width="1260"></div><div><div>ENGINE ${ENGINE}: ${l.id}</div><img src="${img(e)}" width="1260"></div></div>`);
  await pg.screenshot({ path: `${out}/${l.id}-SIDE-BY-SIDE.png` }); await pg.close();
  rows.push(`${l.id}\t${LAYERS.some((x) => x.id === l.id) ? 'has a page' : 'NO PAGE'}`); console.log('pair', l.id);
}
await b.close();
writeFileSync(`${out}/index.txt`, rows.join('\n') + '\n');
console.log(`${rows.length} pairs in ops/reports/side-by-side/ (open each *-SIDE-BY-SIDE.png and look)`);
