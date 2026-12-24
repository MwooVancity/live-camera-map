// Opens the running map in a real browser and fails if it does not start (needs playwright-core and Chrome).
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const { chromium } = createRequire(resolve('package.json'))('playwright-core');
// Live mode (2026-12-06, ChatGPT: "a passing health check is not a working map"): an https address is opened as a fresh visitor,
// then reloaded as a returning one (cached app code); both must leave the splash screen. Usage: node ops/deploy/map-smoke.mjs https://live.godsatlas.com
if (!/^https?:\/\//.test(process.argv[2] || '')) { console.error('give the map address'); process.exit(2); }
{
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
  // 12-22: the owner's phone could not scroll the layer list while every scripted check passed. Swipe and tap it with real touch events.
  // Only our own deploy asks for this (PHONE_CHECK=1): an engine update is never blocked by it (CLAUDE.md 6).
  let phoneOk = true;
  if (process.env.PHONE_CHECK) {
    const phone = await b.newContext({ viewport: { width: 390, height: 660 }, isMobile: true, hasTouch: true });
    const q = await phone.newPage(), cdp = await phone.newCDPSession(q);
    q.on('pageerror', (e) => errs.push(`phone: ${e.message.slice(0, 200)}`));
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x, y }] });
    const tap = async (sel) => { const r = await q.locator(sel).boundingBox({ timeout: 15000 }); await touch('touchStart', r.x + r.width / 2, r.y + r.height / 2); await touch('touchEnd'); await q.waitForTimeout(1500); };
    const scrolled = () => q.evaluate(() => document.getElementById('left-panel-stack').scrollTop);
    const step = {};
    try {
      await q.goto(process.argv[2]);
      // The list no longer opens by itself (owner 12-24): wait for the map, then tap Layers as a visitor does.
      await q.waitForFunction(() => document.body.classList.contains('mobile-shell') && (document.getElementById('loading-screen')?.classList.contains('hidden') ?? true)
        && document.querySelector('button[data-mobile-sheet="layers"]')?.getClientRects().length, null, { timeout: 150000 });
      await q.waitForTimeout(3000);
      await tap('button[data-mobile-sheet="layers"]');
      await q.waitForSelector('body[data-mobile-sheet="layers"] #data-toggles', { timeout: 15000 });
      await q.waitForTimeout(3000);
      step.startsAtTop = (await scrolled()) === 0;
      for (let n = 0; n < 2; n++) {
        await touch('touchStart', 195, 540);
        for (let i = 1; i <= 12; i++) { await touch('touchMove', 195, 540 - 20 * i); await q.waitForTimeout(16); }
        await touch('touchEnd');
        await q.waitForTimeout(900);
      }
      step.swiped = (await scrolled()) > 100;
      await tap('#ga-close');
      step.closed = await q.evaluate(() => !document.body.getAttribute('data-mobile-sheet'));
      await tap('#ga-streets');
      step.streets = await q.evaluate(() => document.querySelector('button[title="OSM"]')?.getAttribute('aria-pressed') === 'true');
    } catch (e) { step.error = e.message.slice(0, 200); }
    console.log(JSON.stringify({ phone: step }));
    phoneOk = step.startsAtTop && step.swiped && step.closed && step.streets;
  }
  console.log(JSON.stringify({ fresh, returning, errs, brand }));
  await b.close();
  if (brand && process.env.BRAND_WARN) { (await import('node:fs')).writeFileSync(process.env.BRAND_WARN, brand); console.log('::error::brand leak (update still ships): ' + brand); }
  process.exit(fresh && returning && phoneOk && !errs.length && (!brand || process.env.BRAND_WARN) ? 0 : 1);
}
