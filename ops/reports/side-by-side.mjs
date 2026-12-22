// THE RULE (CLAUDE.md 2): one picture per engine layer, our map on the left, the engine's own app on the right, same layer and camera.
// Every layer the engine registers is shown, so a new engine layer gets its pair automatically.
// A machine cannot judge "looks the same" (live data differs on every load): a person or a fresh critic looks at each pair.
// Usage: node ops/reports/side-by-side.mjs [layer-id,id...]   env: OURS (default https://live.godsatlas.com), ENGINE (default http://127.0.0.1:5173 = the engine run in a terminal: npm --prefix gev run dev -- --port 5173)
// Needs playwright (same install as tests.yml). One page at a time, one try per page, the engine runs on this machine: a layer whose key it was not given shows KEY REQUIRED there while ours has data. That difference is expected (expected); anything else is a bug.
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
const [part, parts] = (process.env.SHARD || '0/1').split('/').map(Number); // CI splits the layers over several jobs
const out = resolve(root, 'ops/reports/side-by-side'); mkdirSync(out, { recursive: true });
// places where a layer has something to draw (our list has none for it, or its own shows nothing)
const CAM = { military: [36, -115, 900000], 'military-awareness': [36, -115, 900000], 'gnss-integrity': [55, 20, 1500000], 'alpr-cameras': [33.75, -84.39, 8000], traffic: [51.5074, -0.1278, 3000], shipwrecks: [51, 1.5, 500000], 'bhote-koshi-locator': [27.9, 85.95, 40000], 'recent-imagery': [49.28, -123.12, 30000] };
const hashOf = ({ id, token }) => { const page = LAYERS.find((l) => l.id === id); return layerHash(CAM[id] ? { token, at: CAM[id] } : page || { token }); }; // else our list's camera, else the global default

const b = await chromium.launch({ args: process.env.CI ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11'] });
// CLAUDE.md 2: phone and desktop. The desktop files keep the plain name; phone files end in -phone.
const VIEWS = [['', { viewport: { width: 1280, height: 800 } }, 1260], ['-phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }, 390]];
const failed = []; // a page that did not load or a picture not taken: listed in index.txt and the run turns red
const shot = async (url, path, view, id) => {
  const ctx = await b.newContext(view);
  try {
    const p = await ctx.newPage(), name = path.split('/').pop();
    const res = await p.goto(url, { waitUntil: 'load', timeout: 45000 }).catch((e) => { failed.push(`${name}: page did not load (${String(e.message).split('\n')[0]})`); });
    if (res && res.status() >= 400) failed.push(`${name}: page answered HTTP ${res.status()}`);
    // ready = loading screen gone and the layer counts something, at most 60 s; an empty or failed layer is pictured after that
    await p.waitForFunction((id) => document.getElementById('loading-screen')?.classList.contains('hidden') !== false && window.__godsEyeView?.dataManager?.getAll().some((l) => l.id === id && l.stats?.count > 0), id, { timeout: 60000, polling: 1000 }).catch(() => {});
    await p.waitForTimeout(8000);
    await p.addStyleTag({ content: '#gev-stories #hPop{display:none!important}' }).catch(() => {}); // the engine's Stories pop-up (ours hides it the same way); a click missed it when it came late
    await p.screenshot({ path, timeout: 120000 }); // software rendering on CI: a heavy 3D scene (street-level, 12-22) takes more than the 30 s default
  } finally { await ctx.close(); }
};
const img = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const sheet = await b.newContext({ viewport: { width: 820, height: 600 } });
const rows = [];
for (const l of LAYER_STATE_REGISTRY.filter((_, i) => i % parts === part)) {
  if (only && !only.includes(l.id)) continue;
  const q = '/?welcome=0' + hashOf(l);
  for (const [tag, view, w] of VIEWS) try {
    const a = `${out}/${l.id}${tag}-ours.png`, e = `${out}/${l.id}${tag}-engine.png`;
    await shot(OURS + q, a, view, l.id); await shot(ENGINE + q, e, view, l.id);
    const pg = await sheet.newPage();
    try {
    await pg.setContent(`<body style="margin:0;background:#222;color:#fff;font:16px sans-serif"><div style="display:inline-flex;gap:20px;padding:10px"><div><div>OURS: ${l.id}</div><img src="${img(a)}" width="${w}"></div><div><div>ENGINE: ${l.id}</div><img src="${img(e)}" width="${w}"></div></div>`);
    await pg.screenshot({ path: `${out}/${l.id}${tag}-SIDE-BY-SIDE.png`, fullPage: true });
    } finally { await pg.close(); }
  } catch (e) { failed.push(`${l.id}${tag}: ${String(e.message).split('\n')[0]}`); } // one bad layer never loses the others
  rows.push(l.id); console.log('pair', l.id);
}
await b.close();
writeFileSync(`${out}/index.txt`, [...rows, ...failed.map((f) => `FAILED ${f}`)].join('\n') + '\n');
if (failed.length) { console.error(`${failed.length} FAILED:\n${failed.join('\n')}`); process.exitCode = 1; }
console.log(`${rows.length} layers, desktop and phone pairs, in ops/reports/side-by-side/ (open each *-SIDE-BY-SIDE.png and look)`);
