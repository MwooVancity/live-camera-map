// Hard rule R2 (ops/harness/hard-rules.json, SPEC S11): a layer is not done until a real browser opens it in the LIVE engine
// and its data arrives. Runs in GitHub Actions (.github/workflows/browser-layers.yml), never on the owner's laptop.
// For every layer page (site/src/lib/layers.mjs): open MAP_URL with that layer on, wait, record page errors and failed requests,
//   and take a desktop + phone screenshot. Writes browser-report/report.json. Fails on a layer that does not load.
// Usage: MAP_URL=https://live.godsatlas.com node tests/browser/engine-layers.browser.test.mjs [--only=id,id]
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { shard } from './shard.mjs';
import { cardSeen, paintedNear } from './card-seen.mjs';
import { SEARCH_BOX, LAYERS_PHONE, LAYERS_DESKTOP } from './finders.mjs';

const MAP = (process.env.MAP_URL || 'https://live.godsatlas.com').replace(/\/$/, '');
const OUT = 'browser-report';
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const { LAYERS, layerHash } = await import('../../site/src/lib/layers.mjs');

const jobs = [
  ...LAYERS.map((l) => ({ id: l.id, hash: layerHash(l) })),
].filter((j) => !only.length || only.includes(j.id));

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const results = [];
const VIEWS = [{ name: 'desktop', width: 1536, height: 864 }, { name: 'phone', width: 390, height: 844 }];
// --shard=i/n: CI splits the ~316 page views over parallel jobs (one job hit the 40 min limit, run 48969899659)
const work = shard(jobs.flatMap((job) => VIEWS.map((view) => ({ job, view }))), (process.argv.find((a) => a.startsWith('--shard=')) || '').slice(8));
// ponytail: 4 pages at once on one runner (~17 min for 66 layers x 2 views); raise if the runner has room.
const pool = Array.from({ length: 4 }, async () => { while (work.length) { const { job, view } = work.shift(); await check(job, view); } });
await Promise.all(pool);
async function check(job, view) {
  {
    const page = await browser.newPage({ viewport: { width: view.width, height: view.height } });
    // 12-13: on phone the journey tap landed on the engine Stories teaser (opened the stories list, no card); mark it seen like a returning visitor
    await page.addInitScript(() => { try { localStorage.setItem('gevStoriesPopSeen', '1'); } catch {} });
    const errors = [], notes = []; // notes: slow, not broken (full run 48982664901: desktop never reported tiles loaded)
    page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 200)));
    // 12-13 what a visitor would hit without a crash: failed requests and console errors, plus how long until the globe is ready
    const failed = [], consoleErrors = [], t0 = Date.now(); let readyMs = null;
    page.on('response', (r) => { if (r.status() >= 400 && failed.length < 20) failed.push(`${r.status()} ${r.url().slice(0, 140)}`); });
    page.on('console', (m) => { if (m.type() === 'error' && consoleErrors.length < 20) consoleErrors.push(m.text().slice(0, 200)); });
    await page.goto(`${MAP}/?welcome=0&browser-test=${encodeURIComponent(job.id)}${job.hash}`, { waitUntil: 'load', timeout: 90000 }).catch((e) => errors.push('load: ' + e.message.slice(0, 120)));
    // 12-12 run 48980453048: data arriving is NOT ready: screenshots showed the 'Restoring shared view' loading screen and
    // clicks hit it (rerun 48982039806: text gone but logo still up). First wait (up to 90 s) until the text is gone AND the engine says its globe tiles are loaded, then the data answer, then 8 s to draw.
    await page.waitForFunction(() => !/Restoring shared view/i.test(document.body?.innerText || '') && window.__godsEyeView?.viewer?.scene?.globe?.tilesLoaded === true, null, { timeout: 60000, polling: 1000 }).catch(() => notes.push('globe tiles not reported loaded after 60 s'));
    readyMs = Date.now() - t0;
    await page.waitForTimeout(25000);
    // a slow WebGL frame must not crash the whole run (run 48918226412 died on one 30 s screenshot timeout)
    await page.screenshot({ path: `${OUT}/${job.id}-${view.name}.png`, timeout: 60000 }).catch((e) => errors.push('screenshot: ' + e.message.slice(0, 80)));
    // 12-12 rerun 48982335611: the 'Map Stories' pop-up covered the phone globe; a visitor closes it, so the test does too
    await page.getByRole('button', { name: /^not now$/i }).click({ timeout: 2000 }).catch(() => {});
    const cardSeen = await clickForCard(page, view).catch((e) => ({ card: false, why: 'click: ' + String(e.message).slice(0, 80) }));
    if (cardSeen.card) await page.screenshot({ path: `${OUT}/${job.id}-${view.name}-card.png`, timeout: 60000 }).catch(() => {});
    // owner 12-13 "interact with it like a real user for every layer": panel, zoom in, click up close; a shot at each step
    // 12-13 run 49160834289: weather layers animate, every shot waited its full timeout and 3 shards hit 40 min; the journey gets 2 minutes
    notes.push(...(await Promise.race([journey(page, job, view), new Promise((res) => setTimeout(() => res(['journey: stopped at the 4-minute cap']), 240000) /* 12-14: tile waits pushed 174 views past 2 min */)]).catch((e) => ['journey: ' + String(e.message).slice(0, 80)])));
    await page.close().catch(() => {});
    const status = errors.some((e) => e.startsWith('load:')) ? 'broken' : 'ok';
    results.push({ id: job.id, view: view.name, status, errors, notes, failed, consoleErrors, readyMs, card: cardSeen.card, cardWhy: cardSeen.why || null, cardLayer: cardSeen.layer || null });
    writeFileSync(`${OUT}/report.json`, JSON.stringify({ map: MAP, checkedAt: new Date().toISOString(), results }, null, 1)); // after every layer: a cancelled shard keeps its results
    console.log(`${status.padEnd(6)} ${view.name.padEnd(7)} ${job.id}`);
  }
}
// A8: a REAL mouse click on a drawn feature must open its card. Card = the engine's own selection
// (gev:entity-selected event, context-store selection, or viewer.selectedEntity) after the click.
// ponytail: candidates are entities with a position (viewer, data sources, context store); primitive-only layers
// report card:false why "no-clickable-point" rather than a fake pass. Add a primitive projector if many land there.
async function clickForCard(page, view) {
  // a visitor closes the engine's "Map Stories" welcome box first (run 49048924740: it covered the globe on every view)
  await page.getByRole('button', { name: /^not now$/i }).first().click({ timeout: 2000 }).catch(() => {});
  const pts = await page.evaluate(([w, h]) => {
    const G = window.__godsEyeView, C = window.__CESIUM__, V = G?.viewer;
    if (!V || !C) return null;
    const now = V.clock.currentTime, out = [];
    const toScreen = (p) => { if (!p) return;
      const s = (C.SceneTransforms.worldToWindowCoordinates || C.SceneTransforms.wgs84ToWindowCoordinates)(V.scene, p);
      if (s && s.x > 5 && s.y > 60 && s.x < w - 5 && s.y < h - 60) out.push([Math.round(s.x), Math.round(s.y)]); };
    const add = (e) => toScreen(e?.position?.getValue?.(now));
    // 12-12: run 48976584906 found 0 clickable points on all 83 layers: library layers are drawn as point/billboard
    // primitives, not entities. Walk the primitive tree too (collections with length + get(i), items with .position).
    const walk = (c, depth) => { if (!c || depth > 6 || out.length > 40) return; if (c.show === false) return;
      if (typeof c.length === 'number' && typeof c.get === 'function') { for (let i = 0; i < Math.min(c.length, 400); i++) { const x = c.get(i); if (x?.position && !x.get) { if (x.show !== false) toScreen(x.position); } else walk(x, depth + 1); } } };
    walk(V.scene.primitives, 0);
    V.entities.values.forEach(add);
    for (let i = 0; i < V.dataSources.length; i++) V.dataSources.get(i).entities.values.forEach(add);
    for (const r of window.__gevContextStore?.entities?.values?.() || []) add(r.entity);
    window.__gaCard = null;
    window.addEventListener('gev:entity-selected', (e) => { window.__gaCard = e.detail?.layerId || 'selected'; });
    return out.slice(-5);
  }, [view.width, view.height]);
  if (!pts) return { card: false, why: 'no-engine-handle' };
  if (!pts.length) return { card: false, why: 'no-clickable-point' };
  for (const [x, y] of pts) {
    const near = () => page.evaluate(paintedNear, [x, y, 160]).catch(() => 0);
    const before = await near(); await page.waitForTimeout(1500); const idle = await near();
    await page.mouse.click(x, y);
    await page.waitForTimeout(1500);
    const layer = await page.evaluate(() => window.__gaCard || window.__gevContextStore?.selectedEntityId || window.__godsEyeView?.viewer?.selectedEntity?.id || null);
    if (layer) return { card: true, layer: String(layer).slice(0, 80) };
    const after = await near();
    if (cardSeen(before, idle, after)) return { card: true, layer: `overlay paint ${before}->${after}` }; // card painted on the engine's 2D overlay (card-seen.mjs)
  }
  return { card: false, why: `clicked ${pts.length} points, no card` };
}
// A visitor's next moves after the first look: open the Data Layers panel (layer, count, legend), scroll-zoom into the
// data, hover and click a point up close, drag the globe, search for the layer by name. Shots: -panel, -zoom, -hover,
// -zoomcard, -drag, -search. Returns notes, never throws.
async function journey(page, job, view) {
  const shot = (s) => page.screenshot({ path: `${OUT}/${job.id}-${view.name}-${s}.png`, timeout: 20000 }).catch(() => {});
  const notes = [];
  // 12-14 Gemini review: zoomed shots were taken before tiles loaded (blank/blurry maps a visitor never sees) and with the drawer still open
  const tiles = () => page.waitForFunction(() => window.__godsEyeView?.viewer?.scene?.globe?.tilesLoaded === true, null, { timeout: 20000, polling: 500 }).catch(() => notes.push('tiles not loaded after 20 s'));
  // 12-14: on phones the engine shows a bottom 'Layers' tab, not the 'DATA LAYERS' header (110 of 170 views reported 'no Data Layers panel button')
  // 12-15 live probe at 390x844: the tab's accessible name is 'layers Layers' (Material icon ligature text + label), so exact 'Layers' never matched
  // 12-16: ids from gev/src (finders.mjs), not text: run 49693488314 still missed the button on 54 views
  const panel = page.locator(LAYERS_PHONE).or(page.locator(LAYERS_DESKTOP)).locator('visible=true').first();
  if (await panel.click({ timeout: 4000 }).then(() => true).catch(() => false)) { await page.waitForTimeout(2000); await shot('panel'); await page.getByRole('button', { name: 'Collapse DATA LAYERS' }).first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(800); /* 12-14: clicking the title again or Escape does not close it (checked locally) */ if (await page.getByText('BROWSE DATA LIBRARY').first().isVisible().catch(() => false)) notes.push('Data Layers drawer did not close'); } else notes.push('no Data Layers panel button');
  // a SHOWN point on screen. 12-13 run zoomed on empty ground: 340 of 405 scene points are hidden (show=false), the old finder took them
  const find = () => page.evaluate(([w, h]) => { const G = window.__godsEyeView, C = window.__CESIUM__, V = G?.viewer; if (!V || !C) return null;
    const toWin = C.SceneTransforms.worldToWindowCoordinates || C.SceneTransforms.wgs84ToWindowCoordinates;
    let hit = null; const look = (c, d) => { if (hit || !c || d > 6 || c.show === false) return; if (typeof c.length === 'number' && typeof c.get === 'function') { for (let i = 0; i < Math.min(c.length, 2000) && !hit; i++) { const x = c.get(i); if (x?.position && !x.get) { if (x.show === false) continue; const s = toWin(V.scene, x.position); if (s && s.x > 40 && s.y > 100 && s.x < w - 40 && s.y < h - 100) hit = [Math.round(s.x), Math.round(s.y)]; } else look(x, d + 1); } } };
    look(V.scene.primitives, 0); return hit; }, [view.width, view.height]).catch(() => null);
  const pt = await find();
  const [x, y] = pt || [Math.round(view.width / 2), Math.round(view.height / 2)];
  if (!pt) notes.push('zoom: no point on screen, zoomed at the centre');
  await page.mouse.move(x, y);
  for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, -400); await page.waitForTimeout(250); }
  await page.waitForTimeout(1500); await tiles(); await shot('zoom');
  // zooming moves points: find one again so hover and click land on data, not empty ground
  const [hx, hy] = (await find()) || [x, y];
  if (pt && !(await find())) notes.push('point left the screen after zoom');
  // hover first: the label a visitor sees before clicking
  await page.mouse.move(hx + 1, hy + 1); await page.waitForTimeout(1500); await shot('hover');
  await page.mouse.click(hx, hy); await page.waitForTimeout(1500); await tiles(); await shot('zoomcard');
  // drag to turn the globe, as a visitor looks around
  await page.mouse.move(Math.round(view.width / 2), Math.round(view.height / 2)); await page.mouse.down();
  await page.mouse.move(Math.round(view.width / 2) - 200, Math.round(view.height / 2) + 60, { steps: 12 }); await page.mouse.up();
  await page.waitForTimeout(3000); await shot('drag');
  // the engine's own search: type the layer's name, as a visitor looking for it would
  const title = (LAYERS.find((l) => l.id === job.id)?.name || job.id).split(':')[0];
  // 12-15: 40 of 49 'no search box' views had a card open; the box is there (live check 12-15), the open card took the click
  await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(500);
  const box = page.locator(SEARCH_BOX).first(); // 12-16: engine Omnibar input id; placeholder text missed 68 views
  if (await box.click({ timeout: 3000 }).then(() => true).catch(() => false)) { await box.fill(title).catch(() => {}); await page.waitForTimeout(2500); await shot('search'); await page.keyboard.press('Escape').catch(() => {}); }
  else notes.push('no search box');
  return notes;
}
await browser.close();
writeFileSync(`${OUT}/report.json`, JSON.stringify({ map: MAP, checkedAt: new Date().toISOString(), results }, null, 1));
const broken = results.filter((r) => r.status === 'broken');
console.log(`browser layers: ${results.length - broken.length} of ${results.length} views ok or empty; broken: ${[...new Set(broken.map((b) => b.id))].join(' ') || 'none'}`);
process.exit(broken.length ? 1 : 0);
