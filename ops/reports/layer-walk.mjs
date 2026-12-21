// The layer walk (owner 12-20, SPEC S43): open every layer page's globe on the live map as a visitor, wait, take a screenshot, and
// write ops/reports/layer-walk/<date>/index.txt with one row per layer (what the engine says it loaded, and the picture's name).
// A person or a fresh critic LOOKS at each picture and adds one plain line per layer; a reply may call layers ready only after that (hook-truth.mjs).
// Usage (laptop with a graphics card): node ops/reports/layer-walk.mjs [https://live.godsatlas.com]   RATE-OK: our own map server, one view per layer, no retries
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
  // USE it like a visitor (owner 12-20: a loaded page and one screenshot is not using the layer): close the Stories card, click the first
  // item in the layer's list, look at the card that opens, zoom in on the globe, then switch the layer off and on again.
  const used = [], bad = [];
  p.on('pageerror', (e) => bad.push(e.message.slice(0, 80)));
  const not = p.getByText('NOT NOW', { exact: true }); if (await not.count()) { await not.first().click().catch(() => {}); used.push('closed Stories card'); }
  const row = p.locator('button:has-text(" km")').first();
  if (await row.count()) {
    const before = await p.locator('body').innerText();
    await row.click().catch(() => {}); await p.waitForTimeout(5000);
    const after = await p.locator('body').innerText();
    used.push(after !== before ? 'clicked first list item: panel changed' : 'clicked first list item: NOTHING CHANGED');
    await p.screenshot({ path: join(dir, `${l.slug}-card.png`) });
  } else used.push('no list item to click');
  await p.mouse.move(720, 450); for (let i = 0; i < 2; i++) { await p.mouse.wheel(0, -500); await p.waitForTimeout(600); } /* 2 steps: 6 steps took every layer to blurred ground (12-20) */
  await p.waitForTimeout(6000); used.push('zoomed in 2 wheel steps'); await p.screenshot({ path: join(dir, `${l.slug}-zoom.png`) });
  // the desperate visitor also: taps the globe itself, tries Follow and Enter Cockpit on a flight, searches for the layer, presses play on the timeline
  await p.mouse.click(720, 450).catch(() => {}); await p.waitForTimeout(3000); used.push('clicked the globe centre'); await p.screenshot({ path: join(dir, `${l.slug}-click.png`) });
  for (const [label, name] of [['FOLLOW', 'follow'], ['ENTER COCKPIT', 'cockpit']]) {
    const b2 = p.getByText(label, { exact: false }).first();
    if (await b2.count() && await b2.isVisible().catch(() => false)) { await b2.click().catch(() => {}); await p.waitForTimeout(7000); used.push(`pressed ${label}`); await p.screenshot({ path: join(dir, `${l.slug}-${name}.png`) }); break; }
  }
  await p.keyboard.press('Control+K').catch(() => {}); await p.keyboard.type(l.name.split(' ')[0], { delay: 40 }).catch(() => {}); await p.waitForTimeout(2500);
  used.push(`searched "${l.name.split(' ')[0]}"`); await p.screenshot({ path: join(dir, `${l.slug}-search.png`) }); await p.keyboard.press('Escape').catch(() => {});
  const play = p.locator('button:has-text("play_arrow")').first();
  if (await play.count() && await play.isVisible().catch(() => false)) { await play.click().catch(() => {}); await p.waitForTimeout(5000); used.push('pressed play on the timeline'); await p.screenshot({ path: join(dir, `${l.slug}-play.png`) }); await play.click().catch(() => {}); }
  const toggled = await p.evaluate(async (layerId) => { const d = window.__godsEyeView.dataManager; const ids = [layerId, ...d.getAll().filter((x) => x.enabled).map((x) => x.id)].filter((id, i, a) => d.layers.has(id) && a.indexOf(id) === i); /* the page's OWN layer first (12-20: the toggle step had been switching flights off and on for 22 of 26 layers) */ if (!ids[0]) return 'nothing on to toggle'; await d.setEnabled(ids[0], false); await new Promise((r) => setTimeout(r, 1500)); const off = d.isEnabled(ids[0]); await d.setEnabled(ids[0], true); await new Promise((r) => setTimeout(r, 4000)); return `${ids[0]} off=${!off ? 'yes' : 'NO'} then on=${d.isEnabled(ids[0]) ? 'yes' : 'NO'}`; }, l.id).catch((e) => 'toggle failed ' + String(e).slice(0, 40));
  used.push('toggled ' + toggled);
  // 12-21 rule 12 (ChatGPT review; verifier 314491ba: layer= must be what the browser toggled, not l.id from the list, or the 12-20 wrong-layer bug hides): evidence the BROWSER produced, which the reply gate (hook-truth.mjs) checks against the layer's real id and the picture on disk: Claude may read it, never write it
  const sha = createHash('sha256').update(readFileSync(join(dir, `${l.slug}.png`))).digest('hex').slice(0, 8);
  const evidence = `EVIDENCE layer=${String(toggled).split(' ')[0]} toggled=${/off=yes then on=yes/.test(toggled) ? 'yes' : 'no'} errors=${bad.length} sha=${sha}`;
  rows.push(`${l.slug.padEnd(22)} USED: ${used.join('; ')}${bad.length ? '; PAGE ERRORS ' + bad.join(' | ') : ''} || engine says ${said} || ${evidence} || pictures ${l.slug}*.png || SEES: (a person or critic writes one plain line here)`);
  console.log(l.slug.padEnd(22), said);
  await ctx.close();
}
await b.close();
writeFileSync(join(dir, 'index.txt'), `# Layer walk ${day} on ${base}\n\nOne row per layer page. The last column is filled in by someone who LOOKED at the picture.\n\n${rows.join('\n')}\n`);
console.log('wrote', join(dir, 'index.txt'));
