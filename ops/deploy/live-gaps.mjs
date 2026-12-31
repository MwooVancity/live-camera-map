// After a deploy: open the live map once, turn every layer on, and list every request our server refused or lost.
// A refusal is expected only if live-gaps-rules.mjs says so (the owner's deny list or EXPECTED).
// Anything else exits 1 and names the path, so a route the engine adds in an update cannot vanish silently (owner 12-20).
// Usage: node ops/deploy/live-gaps.mjs https://live.godsatlas.com   (needs playwright-core and Chrome, like map-smoke.mjs)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { isSurprise } from './live-gaps-rules.mjs';

const { chromium } = createRequire(resolve('package.json'))('playwright-core');
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https?:\/\//.test(base)) { console.error('give the map address'); process.exit(2); }
const host = new URL(base).host;
const allow = JSON.parse(readFileSync(new URL('../../data/proxy-allowlist.json', import.meta.url), 'utf8'));
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), seen = new Map(), crash = [];
p.on('pageerror', (e) => crash.push(e.message.slice(0, 160)));
const lost = new Set(), esri = {}; // satellite tiles go straight to Esri: say how many it refused (sharp globe asks for 3-5x more, 12-30); a count only, never red
const tile = (r, answer) => { if (new URL(r.url()).host.endsWith('.arcgisonline.com')) esri[answer] = (esri[answer] || 0) + 1; };
p.on('requestfailed', (r) => { tile(r, r.failure()?.errorText); const u = new URL(r.url()); if (u.host === host && !/ERR_ABORTED/.test(r.failure()?.errorText || '')) lost.add(`${r.failure()?.errorText} ${u.pathname}`); });
p.on('response', (r) => { tile(r, r.status()); const u = new URL(r.url()); if (u.host === host && r.status() >= 400) seen.set(`${r.status()} ${u.pathname}`, [r.status(), u.pathname]); });
await p.goto(base + '/?welcome=0');
await p.waitForFunction(() => document.getElementById('loading-screen')?.classList.contains('hidden'), null, { timeout: 150000 }).catch(() => {});
await p.waitForTimeout(15000);
const total = await p.evaluate(async () => { const d = window.__godsEyeView.dataManager; for (const k of d.layers.keys()) { try { if (!d.isEnabled(k)) await d.setEnabled(k, true); } catch { /* one layer failing must not stop the rest */ } } return d.layers.size; });
await p.waitForTimeout(45000);
const on = await p.evaluate(() => { const d = window.__godsEyeView.dataManager; return [...d.layers.keys()].filter((k) => d.isEnabled(k)).length; });
await b.close();
const surprise = [...seen.values()].filter(([s, u]) => isSurprise(s, u, allow));
console.log(`layers on ${on} of ${total}; refused or lost: ${seen.size}; unexplained: ${surprise.length}; lost: ${lost.size}; page errors: ${crash.length}`);
console.log(`Esri tile answers (anything but 200 or ERR_ABORTED = refused or lost): ${JSON.stringify(esri)}`);
for (const [s, u] of surprise) console.log(`::error::unexplained ${s} ${u}`);
for (const l of lost) console.log(`::error::lost on the network ${l}`);
process.exit(surprise.length || lost.size || !on ? 1 : 0);
