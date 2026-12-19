// Owner 12-13 "check literally every layer once": a phone and a desktop screenshot of every layer PAGE on the live site,
// next to the globe shots engine-layers.browser.test.mjs already takes. Runs in GitHub Actions (browser-layers.yml).
// Writes browser-report/pages/<slug>-<view>.png and pages-<shard>.json ({ route, view, status, errors, title }).
// Usage: SITE_URL=https://godsatlas.com node tests/browser/layer-pages.browser.mjs [--shard=i/n]
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { shard } from './shard.mjs';

process.chdir(new URL('../../site/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const { LAYER_PAGES, layerPageRoute } = await import('../../site/src/lib/layer-single.mjs');
const { LAYERS } = await import('../../site/src/lib/layers.mjs');
const SITE = (process.env.SITE_URL || 'https://godsatlas.com').replace(/\/$/, '');
const ENGINE = (process.env.ENGINE_URL || 'https://live.godsatlas.com').replace(/\/$/, '');
const OUT = '../browser-report/pages';
mkdirSync(OUT, { recursive: true });
const VIEWS = [{ name: 'desktop', width: 1536, height: 864 }, { name: 'phone', width: 390, height: 844 }];
const { SILOS } = await import('../../site/src/lib/layer-pages.mjs');
// 12-18: the 15 topic hubs too (owner: "literally every layer")
const routes = [...SILOS.map((x) => `/layers/${x.slug}/`), ...LAYER_PAGES.map((p) => { try { return layerPageRoute(p); } catch { return null; } }).filter(Boolean)];
const work = shard(routes.flatMap((route) => VIEWS.map((view) => ({ route, view }))), (process.argv.find((a) => a.startsWith('--shard=')) || '').slice(8));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); // same as engine-layers: headless has no GPU, the globe never draws without this
const out = [];
// 12-18 owner: numbers, not opinions. Limits a page must meet (a page over a limit is a PROBLEM line):
const LIMITS = { emptyShare: 0.45, smallestTextPx: 12, globeSeconds: 20 };
const linkStatus = new Map(); // internal link -> HTTP status, each checked once per shard
// verifier 3407ae0: one link request at a time across the 4 page workers, and stop all link checks on a 429 or 403 (CLAUDE.md rule 4)
let linkChain = Promise.resolve(), linkStop = '';
const checkLink = (page, href) => (linkChain = linkChain.then(async () => {
  if (linkStop || linkStatus.has(href)) return;
  const st = await page.request.get(href, { timeout: 20000, maxRedirects: 3 }).then((x) => x.status(), () => 0);
  linkStatus.set(href, st);
  if (st === 429 || st === 403) { linkStop = `stopped link checks: ${st} on ${href}`; console.log(linkStop); }
}));
// Measured on the first screen the visitor sees: empty share (grid of 15x10 points landing on bare page background),
// smallest visible text, and how many links/buttons are tappable above the fold.
const firstScreen = () => {
  const W = innerWidth, H = innerHeight; let empty = 0, n = 0;
  for (let x = 0.5; x < 15; x++) for (let y = 0.5; y < 10; y++) { n++; const e = document.elementFromPoint(x * W / 15, y * H / 10); const own = e && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()); if (!e || !(own || /^(IMG|CANVAS|IFRAME|SVG|VIDEO|INPUT|BUTTON|A|PATH|SELECT|TEXTAREA)$/i.test(e.tagName))) empty++; }
  let smallest = 99;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) { const t = walker.currentNode; if (!t.textContent.trim()) continue; const el = t.parentElement, r = el.getBoundingClientRect(); if (r.top > H || r.bottom < 0 || r.width <= 1 || r.height <= 1) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.fontSize) === 0 || cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') continue; smallest = Math.min(smallest, parseFloat(cs.fontSize)); }
  const taps = [...document.querySelectorAll('a[href],button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top < H && r.bottom > 0; }).length;
  const links = [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => h.startsWith(location.origin)).map((h) => h.split('#')[0]))];
  return { emptyShare: +(empty / n).toFixed(2), smallestTextPx: smallest === 99 ? null : smallest, tapsAboveFold: taps, links };
};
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
    const m = await page.evaluate(firstScreen).catch(() => null);
    if (m) {
      if (m.emptyShare > LIMITS.emptyShare) errors.push(`first screen ${Math.round(m.emptyShare * 100)}% empty (limit ${LIMITS.emptyShare * 100}%)`);
      if (m.smallestTextPx !== null && m.smallestTextPx < LIMITS.smallestTextPx) errors.push(`text as small as ${m.smallestTextPx}px (limit ${LIMITS.smallestTextPx})`);
      // every internal link on the page answers 200 (a visitor's tap that goes nowhere is a bug); checked once per link per shard
      for (const href of m.links) await checkLink(page, href);
      const dead = m.links.filter((h) => linkStatus.has(h) && linkStatus.get(h) !== 200 && linkStatus.get(h) !== 429 && linkStatus.get(h) !== 403);
      if (linkStop) errors.push(linkStop);
      if (dead.length) errors.push('dead links: ' + dead.map((h) => h.replace(SITE, '') + ' ' + linkStatus.get(h)).join(', '));
    }
    // 12-18 visitor walk: the inline globe showed "This content is blocked" and no test tapped it. Tap it and wait for the engine's own
    // drawing area (a canvas inside the engine frame; Playwright can look inside a cross-site frame). None in 30 s = the visitor sees no globe.
    let inline = null, globeSeconds = null;
    const tap = page.getByRole('button', { name: /show the live globe here/i }).first();
    if (await tap.count().catch(() => 0)) {
      const t0 = Date.now();
      await tap.click({ timeout: 5000 }).catch(() => {});
      inline = await page.frameLocator('figure.lg iframe').first().locator('canvas').first().waitFor({ state: 'attached', timeout: 30000 }).then(() => 'drawn', () => 'no globe after 30 s');
      globeSeconds = inline === 'drawn' ? Math.round((Date.now() - t0) / 1000) : null;
      if (inline !== 'drawn') errors.push('inline globe: ' + inline);
      else if (globeSeconds > LIMITS.globeSeconds) errors.push(`globe took ${globeSeconds} s (limit ${LIMITS.globeSeconds})`);
      await page.locator('figure.lg').first().scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(4000);
      await page.screenshot({ path: `${OUT}/${slug}-${view.name}-inline.png`, timeout: 60000 }).catch(() => {});
    }
    // a visitor's next click: "Open on the 3D globe" must land on the map with this layer, and the map page must show it
    let globe = null;
    const cta = page.getByRole('link', { name: /open on the 3d globe/i }).first();
    if (await cta.count().catch(() => 0)) {
      // the layer this page asks for, read from its own link (/map/?layer=<id> or ?lib=<token>), so the engine must open THAT layer (verifier b51a005)
      const want = new URL(await cta.getAttribute('href').catch(() => '') || '/', SITE).searchParams;
      const wantLib = want.get('lib'), wantTok = want.get('layer') ? LAYERS.find((l) => l.id === want.get('layer'))?.token : null;
      await Promise.all([page.waitForURL((u) => !u.href.startsWith(SITE + route), { timeout: 30000 }).catch(() => {}), cta.click({ timeout: 15000 }) /* 12-19: 4 software-drawn globes at once slow the runner; alone the click lands in 16 s (wildfire probe) */.catch(() => {})]);
      await page.waitForTimeout(12000);
      globe = page.url().replace(SITE, '');
      // 12-18: /map/ hands the visitor to the full engine (its own page) with the layer set; a layer that is not available stays on /map/ with its reason
      const h = new URLSearchParams(page.url().split('#')[1] || ''), tokens = (h.get('l') || '').split('.').filter(Boolean); // the engine joins layer tokens with '.' (gev/src/data/layerState.test.mjs:524)
      const inEngine = page.url().startsWith(ENGINE) && h.get('v') === '2' && (wantLib ? h.get('lib') === wantLib : wantTok ? tokens.includes(wantTok) : false);
      const explained = /\/map\/\?(lib|layer)=/.test(globe) && await page.locator('#layer-empty:not([hidden])').count().catch(() => 0);
      if (!inEngine && !explained) errors.push('globe link landed on ' + globe);
      await page.screenshot({ path: `${OUT}/${slug}-${view.name}-globe.png`, timeout: 60000 }).catch(() => {});
    }
    out.push({ route, view: view.name, status: r?.status() ?? null, title, inline, globeSeconds, emptyShare: m?.emptyShare ?? null, smallestTextPx: m?.smallestTextPx ?? null, tapsAboveFold: m?.tapsAboveFold ?? null, globe, errors });
    await page.close();
  }
}));
await browser.close();
const sh = ((process.argv.find((a) => a.startsWith('--shard=')) || '').slice(8) || 'all').replace('/', 'of');
writeFileSync(`${OUT}/pages-${sh}.json`, JSON.stringify(out, null, 1) + '\n');
const bad = out.filter((x) => x.status !== 200 || x.errors.length);
console.log(`layer pages: ${out.length} views, ${bad.length} with a problem`);
for (const b of bad) console.log('PROBLEM', b.route, b.view, b.status, b.errors.join(' | '));
