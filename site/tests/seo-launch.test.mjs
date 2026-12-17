// Launch check (noindex NOT flipped here): with PUBLIC_NOINDEX unset, robots lets crawlers in, the sitemap offers only
// indexable pages, each with a self canonical on godsatlas.com; every page has og:image + twitter:card and fits search-result lengths.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { newestShot } from '../src/lib/home-now.mjs';
import { join } from 'node:path';
import { fitTitle, fitDesc } from '../src/lib/meta.mjs';
import { renderPages } from './render.mjs';
import { DIST, readPages } from './helpers.mjs';

delete process.env.PUBLIC_NOINDEX; delete process.env.PUBLIC_SITE_URL;
const ORIGIN = 'https://godsatlas.com';
const attr = (h, re) => (h.match(re) || [])[1];
const title = (h) => attr(h, /<title>([^<]*)<\/title>/);
const desc = (h) => attr(h, /<meta name="description" content="([^"]*)"/);
const canon = (h) => attr(h, /<link rel="canonical" href="([^"]*)"/);
const dec = (s) => s.replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');

test('fitTitle never cuts; fitDesc caps at 160', () => {
  assert.equal(fitTitle('word '.repeat(30)), 'word '.repeat(30), 'title words are never cut');
  assert.ok(fitDesc('a long sentence '.repeat(20)).length <= 160);
});

let site;
const get = async () => site ??= await (async () => {
  const first = await renderPages(['/robots.txt', '/sitemap.xml', '/', '/status/', '/404/']);
  const locs = [...first.get('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const step = Math.max(1, Math.floor(locs.length / 12)); // one sample spread over the sitemap; a full render is the dist check below
  const sample = locs.filter((_, i) => i % step === 0).map((u) => u.slice(ORIGIN.length)).filter((r) => r !== '/' && r !== '/status/');
  return { first, locs, pages: new Map([...first, ...await renderPages(sample)]) };
})();

test('robots.txt allows crawling and names the sitemap', async () => {
  const r = (await get()).first.get('/robots.txt');
  assert.match(r, /Allow: \//); assert.doesNotMatch(r, /Disallow: \/\s/); assert.match(r, new RegExp(`Sitemap: ${ORIGIN}/sitemap.xml`));
});

test('sitemap: only godsatlas.com URLs, each page indexable with a self canonical', async () => {
  const { locs, pages } = await get();
  assert.ok(locs.length > 20, 'sitemap lists pages');
  assert.deepEqual(locs.filter((u) => !u.startsWith(ORIGIN + '/')), []);
  assert.ok(!locs.includes(`${ORIGIN}/404/`));
  for (const [route, h] of pages) {
    if (!route.endsWith('/') || route === '/404/') continue;
    assert.doesNotMatch(h, /<meta name="robots" content="noindex/, `${route} in sitemap but noindex`);
    assert.equal(canon(h), ORIGIN + route, `${route} canonical`);
  }
});

test('every page: og:image (a real globe still), twitter:card, description <= 160', async () => {
  for (const [route, h] of (await get()).pages) {
    if (!route.endsWith('/')) continue;
    assert.match(h, new RegExp(`<meta property="og:image" content="${ORIGIN}/globe-shots/[^"]+\\.webp"`), `${route} og:image`);
    assert.match(h, /<meta name="twitter:card" content="summary_large_image"/, `${route} twitter:card`);
    assert.ok(dec(desc(h)).length <= 160, `${route} description too long`);
  }
  const shot = newestShot(readdirSync('public/globe-shots')); // the newest engine still, not a hard-coded date (globe-shot.mjs deletes older ones)
  assert.ok(shot && existsSync('public' + shot.src), 'default og:image file exists');
});

test('footer is one sentence plus the credits and the link row; status shows the share of the whole catalogue', async () => {
  const { pages } = await get();
  const f = pages.get('/status/').match(/<footer[\s\S]*<\/footer>/)[0];
  const lead = f.split('<details')[0].replace(/<[^>]+>/g, '').trim();
  assert.equal((lead.match(/[.!?](\s|$)/g) || []).length, 1, `footer lead is one sentence: ${lead}`);
  const st = pages.get('/status/'); if (/health-pct/.test(st)) assert.match(st, /data-catalogue-share>\([\d.]+% of all [\d,]+ cameras in the catalogue\)/); // no health file = no 90% line to sit next to
});

test('built site (when present): no noindex page is in the sitemap', { skip: !existsSync(join(DIST, 'sitemap.xml')) && 'no build' }, async () => {
  const { locs } = await get();
  const noidx = [...readPages()].filter(([, h]) => /<meta name="robots" content="noindex/.test(h)).map(([r]) => ORIGIN + r);
  assert.deepEqual(noidx.filter((u) => locs.includes(u)), []);
});
