// The layer walk (owner 12-20, SPEC S43): open every layer page's globe on the live map as a visitor, wait, take a screenshot, and
// write ops/reports/layer-walk/<date>/index.txt with one row per layer (what the engine says it loaded, and the picture's name).
// A person or a fresh critic LOOKS at each picture and adds one plain line per layer; a reply may call layers ready only after that (hook-truth.mjs).
// Usage (laptop with a graphics card): node ops/reports/layer-walk.mjs [https://live.godsatlas.com]   RATE-OK: our own map server, one view per layer, no retries
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { LAYERS, layerHash } = await import(new URL('../../site/src/lib/layers.mjs', import.meta.url));
const req = createRequire(join(root, 'gev', 'package.json'));
let pw; for (const n of ['playwright', 'playwright-core']) { try { pw = req(n); break; } catch { /* next */ } }
if (!pw) { console.error('no playwright found'); process.exit(2); }
const base = (process.argv[2] || 'https://live.godsatlas.com').replace(/\/$/, '');
const day = new Date().toISOString().slice(0, 10), dir = join(root, 'ops', 'reports', 'layer-walk', day);
mkdirSync(dir, { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const rows = [];
for (const l of LAYERS) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }), p = await ctx.newPage();
  await p.goto(`${base}/?welcome=0${layerHash(l)}`, { waitUntil: 'commit' });
  await p.waitForFunction(() => document.getElementById('loading-screen')?.classList.contains('hidden'), null, { timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(22000);
  const said = await p.evaluate(() => { const d = window.__godsEyeView?.dataManager; return d ? d.getAll().filter((x) => x.enabled).map((x) => `${x.id}: ${x.stats?.count ?? '?'}${x.stats?.error ? ' ERROR' : ''}${x.stats?.sourceUnavailable ? ' UNAVAILABLE' : ''}`).join(', ') : 'engine did not start'; });
  await p.screenshot({ path: join(dir, `${l.slug}.png`) });
  rows.push(`| ${l.slug} | ${said} | ${l.slug}.png | (a person or critic writes one plain line here) |`);
  console.log(l.slug.padEnd(22), said);
  await ctx.close();
}
await b.close();
writeFileSync(join(dir, 'index.txt'), `# Layer walk ${day} on ${base}\n\nOne row per layer page. The last column is filled in by someone who LOOKED at the picture.\n\n| layer | engine says | picture | what a visitor sees |\n|---|---|---|---|\n${rows.join('\n')}\n`);
console.log('wrote', join(dir, 'index.txt'));
