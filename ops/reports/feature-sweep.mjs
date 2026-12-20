// The feature sweep (owner 12-20, SPEC S43): for each layer, find EVERY control the engine puts in its panel (buttons, tabs, selects,
// sliders, checkboxes) and operate all of them like a curious, desperate visitor: click each button, pick each select option, set each
// slider to min / middle / max, toggle each checkbox twice. After each step: a picture, whether the panel changed, new page errors,
// new refused requests. The controls come from the page itself, never from a hand-written list, so new layers get the same sweep.
// Known limits (dams trial 12-20): opening a list item's card replaces the list, so controls after it read 'control gone' (the sweep presses plain controls first, ONE list item next,
// layout togglers last); 'NOTHING CHANGED' compares the panel's words with clocks, "N min/h/days ago" ages and "· N min" freshness tags removed (counts and readouts like "Last 24 h" are kept); a button that only changes the map still shows as unchanged: look at its picture.
// Usage: node ops/reports/feature-sweep.mjs [layer-slug,slug...] [https://live.godsatlas.com]   RATE-OK: our own map server, one page view per layer, no retries
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { LAYERS, layerHash } = await import(new URL('../../site/src/lib/layers.mjs', import.meta.url));
const req = createRequire(join(root, 'gev', 'package.json'));
let pw; for (const n of ['playwright', 'playwright-core']) { try { pw = req(n); break; } catch { /* next */ } }
if (!pw) { console.error('no playwright found'); process.exit(2); }
const want = (process.argv[2] || '').split(',').filter(Boolean), base = (process.argv[3] || 'https://live.godsatlas.com').replace(/\/$/, '');
const day = new Date().toISOString().slice(0, 10), dir = join(root, 'ops', 'reports', 'layer-walk', day, 'features');
mkdirSync(dir, { recursive: true });
const SKIP = /sign ?(in|out)|log ?(in|out)|download|upload|share|export|delete|remove|unpin|undo|clear|close|dismiss|not now|exit|reset|settings|provider|openai|gemini|\bkeys?\b|^$/i; // never changes the visitor's data or leaves the page
const MAX = 60;
const b = await pw.chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const report = [];
for (const l of LAYERS.filter((x) => !want.length || want.includes(x.slug))) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = [], refused = [];
  p.on('pageerror', (e) => errs.push(e.message.slice(0, 90)));
  p.on('response', (r) => { if (r.status() >= 400 && new URL(r.url()).host === new URL(base).host) refused.push(`${r.status()} ${new URL(r.url()).pathname.slice(0, 50)}`); });
  try {
  await p.goto(`${base}/?welcome=0${layerHash(l)}`, { waitUntil: 'commit' });
  await p.waitForFunction(() => document.getElementById('loading-screen')?.classList.contains('hidden'), null, { timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(20000);
  const not = p.getByText('NOT NOW', { exact: true }); if (await not.count()) await not.first().click().catch(() => {});
  // every operable control inside the layer panel, found on the page (the right-hand panel; the engine's own markup)
  const found = await p.evaluate(() => {
    const panel = [...document.querySelectorAll('aside, section, div')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 250 && r.width < 500 && r.height > 300 && r.left > innerWidth - 560; }).sort((a, c) => c.getBoundingClientRect().height - a.getBoundingClientRect().height)[0] || document.body;
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden'; };
    return [...panel.querySelectorAll('button, [role=tab], select, input[type=range], input[type=checkbox]')].filter(vis).map((e, i) => ({ i, tag: e.tagName.toLowerCase(), type: e.type || '', label: (e.getAttribute('aria-label') || e.innerText || e.title || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40), long: (e.getAttribute('aria-label') || e.innerText || '').trim().length > 38 }));
  });
  // the layer panel's own words with digits removed: a clock or a live counter must not make a dead button look alive
  async function panelText() { return p.evaluate(() => { const panel = [...document.querySelectorAll('aside, section, div')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 250 && r.width < 500 && r.height > 300 && r.left > innerWidth - 560; }).sort((a, d) => d.getBoundingClientRect().height - a.getBoundingClientRect().height)[0] || document.body; return panel.innerText.replace(/\d{1,2}:\d{2}(:\d{2}(\.\d+)?)?( UTC)?/g, '#').replace(/(\u00b7 ?|\b)\d+ ?(s|secs?|seconds?|m|mins?|minutes?|h|hrs?|hours?|d|days?|weeks?)\b( ago)?/gi, (m, dot) => (dot.includes('\u00b7') || /ago$/i.test(m) ? '#' : m)); }).catch(() => ''); }
  const seen = new Set(); const uniq = found.filter((c) => { const k = c.tag + c.type + c.label; if (seen.has(k)) return false; seen.add(k); return true; });
  const rows = [];
  let n = 0;
  // layout togglers (collapse, expand, hide rows) hide the other controls, so they are pressed LAST (dams trial 12-20: 10 controls vanished after 'Collapse CONTEXT')
  const layout = (c) => (/collapse|expand|hide|show|minimi[sz]e|maximi[sz]e/i.test(c.label) ? 2 : (/\d[\d,.]* ?(km|m)\b/.test(c.label) || (c.long && c.tag === 'button')) ? 1 : 0);
  // order: plain controls, then ONE list item (opening its card hides the list), then layout togglers
  let pickedItem = false;
  const order = [...uniq].sort((a, d) => layout(a) - layout(d)).filter((c) => { if (layout(c) !== 1) return true; if (pickedItem) return false; pickedItem = true; return true; });
  for (const c of order.slice(0, MAX)) {
    if (c.tag === 'button' && SKIP.test(c.label)) { rows.push(`skipped "${c.label}"`); continue; }
    const before = await panelText(); const e0 = errs.length, r0 = refused.length;
    const res = await p.evaluate(async ({ c }) => {
      const panel = [...document.querySelectorAll('aside, section, div')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 250 && r.width < 500 && r.height > 300 && r.left > innerWidth - 560; }).sort((a, d) => d.getBoundingClientRect().height - a.getBoundingClientRect().height)[0] || document.body;
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden'; };
      const lab = (e) => (e.getAttribute('aria-label') || e.innerText || e.title || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      const el = [...panel.querySelectorAll('button, [role=tab], select, input[type=range], input[type=checkbox]')].filter(vis).find((e) => e.tagName.toLowerCase() === c.tag && lab(e) === c.label);
      if (!el) return 'control gone';
      const fire = (t) => el.dispatchEvent(new Event(t, { bubbles: true }));
      if (c.tag === 'select') { const out = []; for (const o of [...el.options]) { el.value = o.value; fire('input'); fire('change'); out.push(o.text.slice(0, 14)); await new Promise((r) => setTimeout(r, 700)); } return 'select options: ' + out.join('/'); }
      if (c.type === 'range') { const out = []; for (const v of [el.min || 0, (Number(el.min || 0) + Number(el.max || 100)) / 2, el.max || 100]) { el.value = String(v); fire('input'); fire('change'); out.push(v); await new Promise((r) => setTimeout(r, 700)); } return 'slider min/mid/max: ' + out.join('/'); }
      if (c.type === 'checkbox') { el.click(); await new Promise((r) => setTimeout(r, 900)); el.click(); return 'checkbox toggled twice'; }
      el.click(); return 'clicked';
    }, { c }).catch((x) => 'failed ' + String(x).slice(0, 40));
    if (res === 'control gone') { rows.push(`gone before it could be pressed: "${c.label}" (an earlier control changed the panel)`); continue; }
    await p.waitForTimeout(1500);
    const after = await panelText();
    n++; await p.screenshot({ path: join(dir, `${l.slug}-${String(n).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 55 }).catch(() => {});
    rows.push(`${c.tag}${c.type ? ':' + c.type : ''} "${c.label}" -> ${res}; ${after !== before ? 'panel changed' : 'NOTHING CHANGED'}${errs.length > e0 ? '; PAGE ERROR ' + errs.slice(e0).join(' | ') : ''}${refused.length > r0 ? '; REFUSED ' + refused.slice(r0).join(' | ') : ''}`);
  }
  report.push(`${l.slug}: ${found.length} controls found, ${n} operated\n  ${rows.join('\n  ')}`);
  writeFileSync(join(dir, 'features.txt'), `Feature sweep ${day} on ${base}\n\n${report.join('\n\n')}\n`);
  console.log(`${l.slug.padEnd(22)} ${found.length} controls, ${n} operated, page errors ${errs.length}, refused ${refused.length}`);
  } catch (e) { report.push(`${l.slug}: SWEEP FAILED ${String(e).slice(0, 80)}`); console.log(l.slug, 'SWEEP FAILED', String(e).slice(0, 80)); }
  await ctx.close().catch(() => {});
}
await b.close();
writeFileSync(join(dir, 'features.txt'), `Feature sweep ${day} on ${base}\n\n${report.join('\n\n')}\n`);
console.log('wrote', join(dir, 'features.txt'));
