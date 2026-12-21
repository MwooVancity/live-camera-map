// Tests over the built site. Run `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderPages, templateOf } from './render.mjs';
import { DIST, SITE_URL, readPages, titleOf, isNoindex, sitemapViolations } from './helpers.mjs';

const pages = readPages();

test('page count: layers, globe and a few site pages', () => {
  const n = [...pages.keys()].filter((r) => r !== '/404/').length;
  assert.ok(n >= 30 && n <= 60, `built ${n} pages`);
});

test('every page: one h1, unique title, canonical, breadcrumb JSON-LD', () => {
  const titles = new Map();
  for (const [route, html] of pages) {
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${route}: h1 count`);
    const t = titleOf(html);
    assert.ok(t && t.length > 5, `${route}: title`);
    assert.ok(!titles.has(t), `${route}: duplicate title with ${titles.get(t)}`);
    titles.set(t, route);
    const canon = html.includes(`<link rel="canonical" href="${SITE_URL}${route}">`);
    if (route === '/404/') assert.ok(!html.includes('rel="canonical"'), '/404/: no canonical (12-15)');
    else assert.ok(canon || /name="robots" content="noindex/.test(html), `${route}: canonical`); // noindex pages carry none
    assert.ok(html.includes('"@type":"BreadcrumbList"'), `${route}: breadcrumb`);
  }
});

test('descriptions are unique', () => {
  const seen = new Map();
  for (const [route, html] of pages) {
    const d = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    assert.ok(d, `${route}: description`);
    assert.ok(!seen.has(d), `${route}: same description as ${seen.get(d)}`);
    seen.set(d, route);
  }
});

test('no camera image or media on any page, except stills of our own globe', () => {
  for (const [route, html] of pages) {
    // 12-16: stills captured from our own globe (DESIGN.md 6), only from /globe-shots/
    const ours = html.replace(/<img\b[^>]*\bsrc="\/globe-shots\/[\w.-]+\.webp"[^>]*>/gi, '');
    assert.ok(!/<img\b/i.test(ours), `${route}: has an <img>`);
    assert.ok(!/<(video|source|embed|object)\b/i.test(html), `${route}: has a media tag`);
    for (const m of html.matchAll(/<(?:img|iframe|script|link)\b[^>]*?(?:src|href)="([^"]+)"/gi)) {
      if (/<a\b/i.test(m[0])) continue;
      assert.ok(!/^(https?:)?\/\//.test(m[1]) || /^https:\/\/([a-z0-9-]+\.)*godsatlas\.com/.test(m[1]), `${route}: loads ${m[1]}`);
    }
  }
});

test('no third-party scripts or fonts', () => {
  for (const [route, html] of pages) {
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) assert.ok(m[1].startsWith('/'), `${route}: external script ${m[1]}`); // Google Analytics only (owner 2026-12-03)
    if (route !== '/privacy/') assert.ok(!/fonts\.(googleapis|gstatic)/.test(html), `${route}: external fonts`); // /privacy/ names the map engine's font hosts as text; requests are checked in privacy.test.mjs
  }
});

test('all internal links resolve to a built page', () => {
  for (const [route, html] of pages) {
    for (const m of html.matchAll(/<a\s[^>]*href="([^"]+)"/gi)) {
      const h = m[1];
      if (/^(https?:|mailto:|#)/.test(h)) continue;
      const target = h.split('#')[0].split('?')[0];
      assert.ok(pages.has(target), `${route}: broken link ${h}`);
    }
  }
});

test('sitemap: only indexable pages, none noindex, real lastmod', () => {
  assert.deepEqual(sitemapViolations(), []);
  const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  for (const m of xml.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) assert.match(m[1], /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(xml.includes(`<loc>${SITE_URL}/layers/</loc>`));
  assert.ok(readFileSync(join(DIST, 'robots.txt'), 'utf8').includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
});

test('failing fixture: the sitemap check catches a noindex page that is listed', () => {
  const d = mkdtempSync(join(tmpdir(), 'fx-'));
  mkdirSync(join(d, 'tiny'));
  writeFileSync(join(d, 'index.html'), '<title>a</title><h1>a</h1>');
  writeFileSync(join(d, 'tiny', 'index.html'), '<meta name="robots" content="noindex,follow"><title>b</title>');
  writeFileSync(join(d, 'sitemap.xml'), `<urlset><url><loc>${SITE_URL}/</loc></url><url><loc>${SITE_URL}/tiny/</loc></url></urlset>`);
  const v = sitemapViolations(d);
  assert.equal(v.length, 1);
  assert.match(v[0], /noindex page \/tiny\/ is in the sitemap/);
});

test('map page: works without JS, fallback when no engine, iframe is the engine in embed mode', async () => {
  const map = pages.get('/map/');
  assert.ok(!/<iframe/.test(map) && map.includes('The map engine is not deployed yet'));
  // JS only enhances (search box, /map/?lat= position): every script is data (ld+json, application/json) or a first-party module, and the lists below work without it.
  assert.ok(!/<script\b(?![^>]*(ld\+json|application\/json|type="module"))/.test(map), 'map page needs no JS (only data, first-party modules and the analytics tag)');
  assert.ok(!/<script\b[^>]*\bsrc="(?!\/)/.test(map), 'no third-party script');
  assert.ok(/<noscript>/.test(map) && map.includes('href="/layers/"'), 'the layer pages are linked without JS');
  const built = (await renderPages(['/map/'], { PUBLIC_GEV_EMBED_URL: 'https://gev.example/app?x=1#h' })).get('/map/');
  const src = built.match(/<iframe[^>]*\bsrc="([^"]+)"/)[1];
  assert.equal(src.replace(/&#38;|&amp;/g, '&'), 'https://gev.example/app?embed=1', 'embed mode (the full engine refuses framing) on its default imagery (no map=osm)');
  assert.match(built, /<iframe[^>]*sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"/);
});

test('pages built the way production builds them promise no layer that was taken out', async () => {
  const live = await renderPages(['/', '/map/', '/privacy/', '/layers/flights/'], { PUBLIC_GEV_EMBED_URL: 'https://live.godsatlas.com/' });
  assert.match(live.get('/privacy/'), /Live layers such as flights are fetched by that server/, 'the sentence only a production build shows');
  for (const [route, html] of [...pages, ...live]) assert.doesNotMatch(html, /military aircraft/i, route);
});

test('globe buttons: no welcome card and no layer named (the loading screen waits for each: 11.2 s with cameras, 3.1 s without)', async () => {
  const home = (await renderPages(['/'], { PUBLIC_GEV_EMBED_URL: 'https://gev.example/app?x=1#h' })).get('/');
  const links = [...home.matchAll(/href="(https:\/\/gev\.example[^"]*)"/g)].map((m) => m[1]);
  assert.ok(links.length >= 1 && links.every((l) => l === 'https://gev.example/app?welcome=0'), links.join(' '));
  const map = (await renderPages(['/map/'], { PUBLIC_GEV_EMBED_URL: 'https://gev.example/app?x=1#h' })).get('/map/');
  assert.equal(map.match(/<a class="cta" href="([^"]*)"[^>]*>Full screen with layers/)[1], 'https://gev.example/app?welcome=0');
  const src = readFileSync('src/pages/map/index.astro', 'utf8');
  assert.match(src, /location\.replace\([^;]*layerHash\(layer\) : GLOBE_START\)/, '/map/ hands a visitor over with the same start');
});

test('footer credit lines come from sources.json (one place): Finland and Quebec attribution appear on every page', () => {
  const srcs = JSON.parse(readFileSync('../data/camera-registry/sources.json', 'utf8'));
  const credits = ['digitraffic', 'quebec-mtmd'].map((id) => srcs.find((s) => s.id === id).attribution);
  for (const [route, html] of pages) { if (route === '/404/') continue; const f = html.match(/<footer[^>]*>[\s\S]*<\/footer>/)[0].replace(/&#39;/g, "'"); for (const c of credits) assert.ok(f.includes(c), `${route} footer lacks "${c}"`); }
});
test('footer credits link to the licence terms and say what we changed (CC BY: link to licence, note changes)', () => {
  const srcs = JSON.parse(readFileSync('../data/camera-registry/sources.json', 'utf8'));
  for (const [route, html] of pages) {
    if (route === '/404/') continue;
    const f = html.match(/<footer[^>]*>[\s\S]*<\/footer>/)[0];
    for (const id of ['digitraffic', 'quebec-mtmd']) assert.ok(f.includes(`href="${srcs.find((s) => s.id === id).licenseUrl}"`), `${route} footer has no licence link for ${id}`);
    assert.ok(/Changes by the engine:/.test(f), `${route} footer does not say what was changed`);
  }
});
// ---- launch switch (owner 2026-11-23): PUBLIC_NOINDEX=1 hides EVERY page, robots disallows all, sitemap is empty ----
// One built route per page template (every template has its own head), rendered with the switch on; a full build per env took ~3 min.
test('launch switch: PUBLIC_NOINDEX=1 hides every page template and offers no URL to search engines', async () => {
  const seen = new Set(), sample = [];
  for (const r of pages.keys()) { const t = templateOf(r === '/404/' ? '/404' : r); if (!seen.has(t)) { seen.add(t); sample.push(r === '/404/' ? '/404' : r); } }
  const out = await renderPages([...sample, '/robots.txt', '/sitemap.xml'], { PUBLIC_NOINDEX: '1' });
  assert.ok(sample.length >= 10 && !seen.has(undefined), 'templates: ' + sample.length);
  for (const r of sample) assert.match(out.get(r), /<meta name="robots" content="noindex,nofollow"/, r + ' is not noindex,nofollow');
  assert.doesNotMatch(out.get('/robots.txt'), /Disallow/, 'crawling allowed so Google can read noindex');
  assert.doesNotMatch(out.get('/robots.txt'), /Sitemap:/);
  assert.doesNotMatch(out.get('/sitemap.xml'), /<loc>/);
});
test('default build (launch switch off) is indexable and has a real sitemap', () => {
  assert.match(readFileSync(join(DIST, 'robots.txt'), 'utf8'), /Allow: \//);
  assert.match(readFileSync(join(DIST, 'sitemap.xml'), 'utf8'), /<loc>/);
});

test('the camera site stays deleted: no camera, road, corridor, pass, status, saved, near-me or road work page is built, and every old address redirects (owner 2026-12-20)', () => {
  const red = readFileSync('public/_redirects', 'utf8').replaceAll('\r\n', '\n');
  for (const d of ['cameras', 'roads', 'corridors', 'passes', 'observability', 'briefing', 'work-zones']) {
    assert.ok(![...pages.keys()].some((r) => r.startsWith(`/${d}/`)), d);
    assert.ok(red.includes(`\n/${d}/* /map/ 301\n`), d);
  }
  for (const d of ['saved', 'status', 'near']) { assert.ok(!pages.has(`/${d}/`), d); assert.ok(red.includes(`\n/${d}/ /`), d); }
  for (const l of red.split('\n').filter((x) => x.startsWith('/'))) { const to = l.split(/\s+/)[1]; assert.ok(pages.has(to), `redirect goes to ${to}, which is not a built page`); }
});

test('no redirect shadows a built page: a Cloudflare Pages redirect runs before the file, and a splat (*) also matches the bare folder (bike share page, 12-21)', () => {
  const red = readFileSync('public/_redirects', 'utf8').replaceAll('\r\n', '\n');
  const rules = red.split('\n').filter((x) => x.startsWith('/')).map((l) => l.split(/\s+/)[0]);
  const hits = [];
  for (const path of pages.keys()) for (const src of rules) {
    const re = new RegExp('^' + src.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:[A-Za-z]+/g, '[^/]+') + '$');
    if (re.test(path)) hits.push(`${src} shadows ${path}`);
  }
  assert.deepEqual(hits, []);
});
