// Owner 12-13 "check literally every layer once": a phone and a desktop screenshot of every layer PAGE on the live site,
// next to the globe shots engine-layers.browser.test.mjs already takes. Runs in GitHub Actions (browser-layers.yml).
// Writes browser-report/pages/<slug>-<view>.png and pages-<shard>.json ({ route, view, status, errors, title }).
// Usage: SITE_URL=https://godsatlas.com node tests/browser/layer-pages.browser.mjs [--shard=i/n]
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { shard } from './shard.mjs';

process.chdir(new URL('../../site/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const { LAYER_PAGES, layerPageRoute } = await import('../../site/src/lib/layer-single.mjs');
const SITE = (process.env.SITE_URL || 'https://godsatlas.com').replace(/\/$/, '');
const OUT = '../browser-report/pages';
mkdirSync(OUT, { recursive: true });
const VIEWS = [{ name: 'desktop', width: 1536, height: 864 }, { name: 'phone', width: 390, height: 844 }];
const { SILOS } = await import('../../site/src/lib/layer-pages.mjs');
// 12-18: the 15 topic hubs too (owner: "literally every layer")
const routes = [...SILOS.map((x) => `/layers/${x.slug}/`), ...LAYER_PAGES.map((p) => { try { return layerPageRoute(p); } catch { return null; } }).filter(Boolean)];
const work = shard(routes.flatMap((route) => VIEWS.map((view) => ({ route, view }))), (process.argv.find((a) => a.startsWith('--shard=')) || '').slice(8));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); // same as engine-layers: headless has no GPU, the globe never draws without this
const out = [];
// ponytail: 4 pages at once; pages are static HTML, so this is quick
await Promise.all(Array.from({ length: 4 }, async () => {
  while (work.length) {
    const { route, view } = work.shift();
    const page = await browser.newPage({ viewport: { width: view.width, height: view.height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 200)));
    const r = await page.goto(SITE + route, { waitUntil: 'load', timeout: 60000 }).catch((e) => { errors.push('load: ' + e.message.slice(0, 120)); return null; });
    // a visitor dismisses the analytics question; the shot should show the page, not the banner
    await page.getByRole('button', { name: /^decline$/i }).click({ timeout: 2000 }).catch(() => {});
    const slug = route.split('/').filter(Boolean).pop();
    await page.screenshot({ path: `${OUT}/${slug}-${view.name}.png`, fullPage: true, timeout: 60000 /* owner 12-13: top to bottom, for ChatGPT to scrutinize as a visitor */ }).catch((e) => errors.push('screenshot: ' + e.message.slice(0, 80)));
    const title = await page.title().catch(() => '');
    // 12-18 visitor walk: the inline globe showed "This content is blocked" and no test tapped it. Tap it and wait for the engine's own
    // drawing area (a canvas inside the engine frame; Playwright can look inside a cross-site frame). None in 30 s = the visitor sees no globe.
    let inline = null;
    const tap = page.getByRole('button', { name: /show the live globe here/i }).first();
    if (await tap.count().catch(() => 0)) {
      await tap.click({ timeout: 5000 }).catch(() => {});
      inline = await page.frameLocator('figure.lg iframe').first().locator('canvas').first().waitFor({ state: 'attached', timeout: 30000 }).then(() => 'drawn', () => 'no globe after 30 s');
      if (inline !== 'drawn') errors.push('inline globe: ' + inline);
      await page.locator('figure.lg').first().scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(4000);
      await page.screenshot({ path: `${OUT}/${slug}-${view.name}-inline.png`, timeout: 60000 }).catch(() => {});
    }
    // a visitor's next click: "Open on the 3D globe" must land on the map with this layer, and the map page must show it
    let globe = null;
    const cta = page.getByRole('link', { name: /open on the 3d globe/i }).first();
    if (await cta.count().catch(() => 0)) {
      await Promise.all([page.waitForURL(/\/map\//, { timeout: 30000 }).catch(() => {}), cta.click({ timeout: 5000 }).catch(() => {})]);
      await page.waitForTimeout(12000);
      globe = page.url().replace(SITE, '');
      if (!/\/map\/\?(lib|layer)=/.test(globe)) errors.push('globe link landed on ' + globe);
      await page.screenshot({ path: `${OUT}/${slug}-${view.name}-globe.png`, timeout: 60000 }).catch(() => {});
    }
    out.push({ route, view: view.name, status: r?.status() ?? null, title, inline, globe, errors });
    await page.close();
  }
}));
await browser.close();
const sh = ((process.argv.find((a) => a.startsWith('--shard=')) || '').slice(8) || 'all').replace('/', 'of');
writeFileSync(`${OUT}/pages-${sh}.json`, JSON.stringify(out, null, 1) + '\n');
const bad = out.filter((x) => x.status !== 200 || x.errors.length);
console.log(`layer pages: ${out.length} views, ${bad.length} with a problem`);
for (const b of bad) console.log('PROBLEM', b.route, b.view, b.status, b.errors.join(' | '));
