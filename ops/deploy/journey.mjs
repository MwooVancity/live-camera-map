// After a deploy: open the live map as a visitor, turn every layer the engine lists on, and say what a visitor would call broken.
// Red = a visible AI button, a layer that errors or says its source is unavailable (unless journey-rules.mjs says why).
// Warn = an empty layer. Never holds a deploy (rule 9). Usage: node ops/deploy/journey.mjs https://live.godsatlas.com [screenshot folder]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { judge } from './journey-rules.mjs';

const { chromium } = createRequire(resolve('package.json'))('playwright-core');
const base = (process.argv[2] || '').replace(/\/$/, ''), shots = process.argv[3];
if (!/^https?:\/\//.test(base)) { console.error('give the map address'); process.exit(2); }
if (shots) mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), crash = [];
p.on('pageerror', (e) => crash.push(e.message.slice(0, 140)));
await p.goto(base + '/?welcome=0');
await p.waitForFunction(() => document.getElementById('loading-screen')?.classList.contains('hidden'), null, { timeout: 150000 }).catch(() => {});
await p.waitForTimeout(10000);
await p.evaluate(async () => { const d = window.__godsEyeView.dataManager; for (const k of d.layers.keys()) { try { if (!d.isEnabled(k)) await d.setEnabled(k, true); } catch { /* the table below shows it */ } } });
await p.waitForTimeout(45000);
const rows = await p.evaluate(() => window.__godsEyeView.dataManager.getAll().map((x) => ({ id: x.id, en: !!x.enabled, count: x.stats?.count ?? 0, error: x.stats?.error ?? null, unavailable: !!x.stats?.sourceUnavailable })));
const buttons = await p.evaluate(() => ['gev-voice-button', 'gev-chat-button'].map((id) => ({ id, width: Math.round(document.getElementById(id)?.getBoundingClientRect().width || 0) })));
if (shots) await p.screenshot({ path: `${shots}/all-layers.png` });
await b.close();
const { red, warn } = judge(rows, buttons);
console.log(`layers listed by the engine: ${rows.length}; on: ${rows.filter((r) => r.en).length}; red: ${red.length}; empty (warning): ${warn.length}; page errors: ${crash.length}`);
for (const r of red) console.log(`::error::visitor-journey ${r}`);
for (const w of warn) console.log(`::warning::visitor-journey ${w}`);
console.log('machine check only: it cannot judge how the map looks. A fresh critic or Mike does that.');
process.exit(red.length || !rows.some((r) => r.en) ? 1 : 0);
