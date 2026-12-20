// After a deploy: open the live map once, turn every layer on, and list every request our server refused or lost.
// A refusal is expected only if the owner's deny list says so (data/proxy-allowlist.json) or EXPECTED below says why.
// Anything else exits 1 and names the path, so a route the engine adds in an update cannot vanish silently (owner 12-20).
// Usage: node ops/deploy/live-gaps.mjs https://live.godsatlas.com   (needs playwright-core and Chrome, like map-smoke.mjs)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { chromium } = createRequire(resolve('package.json'))('playwright-core');
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https?:\/\//.test(base)) { console.error('give the map address'); process.exit(2); }
const host = new URL(base).host;
const allow = JSON.parse(readFileSync(new URL('../../data/proxy-allowlist.json', import.meta.url), 'utf8'));
const denied = [...allow.neverAllowed.map((p) => (u) => u.startsWith(p)), ...allow.deny.map((d) => { const r = new RegExp(d.pattern); return (u) => r.test(u); })];
// refused or lost on purpose or harmlessly; each line says why. Keep it short: every line hides a failure.
const EXPECTED = [
  [/^\/assets\/(cable-geo|landing-point-geo)-/, 403, 'TeleGeography cables, licence says do not ship'],
  [/^\/api\/local-receivers\//, 403, 'owner-run ADS-B receivers, none here'],
  [/^\/api\/overpass\/status/, 403, 'engine capability probe, engine skips when refused'],
  [/^\/api\/air-quality\/field\//, 403, 'model field needs a local folder, engine shows stations only'],
  [/^\/api\/satellites\/classified/, 403, 'amateur observer files (mmccants.org): no licence row yet, plan.md'],
  [/^\/api\/(terrain\/heights|celestrak\/active|fire-perimeters\/inciweb|gnss-integrity)/, 502, 'data source answered badly; engine serves stale or falls back'],
];
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), seen = new Map(), crash = [];
p.on('pageerror', (e) => crash.push(e.message.slice(0, 160)));
p.on('response', (r) => { const u = new URL(r.url()); if (u.host === host && r.status() >= 400) seen.set(`${r.status()} ${u.pathname}`, [r.status(), u.pathname]); });
await p.goto(base + '/?welcome=0');
await p.waitForFunction(() => document.getElementById('loading-screen')?.classList.contains('hidden'), null, { timeout: 150000 }).catch(() => {});
await p.waitForTimeout(15000);
const total = await p.evaluate(async () => { const d = window.__godsEyeView.dataManager; for (const k of d.layers.keys()) { try { if (!d.isEnabled(k)) await d.setEnabled(k, true); } catch { /* one layer failing must not stop the rest */ } } return d.layers.size; });
await p.waitForTimeout(45000);
const on = await p.evaluate(() => { const d = window.__godsEyeView.dataManager; return [...d.layers.keys()].filter((k) => d.isEnabled(k)).length; });
await b.close();
const surprise = [...seen.values()].filter(([s, u]) => !denied.some((f) => f(u)) && !EXPECTED.some(([re, st]) => re.test(u) && st === s));
console.log(`layers on ${on} of ${total}; refused or lost: ${seen.size}; unexplained: ${surprise.length}; page errors: ${crash.length}`);
for (const [s, u] of surprise) console.log(`::error::unexplained ${s} ${u}`);
process.exit(surprise.length || !on ? 1 : 0);
