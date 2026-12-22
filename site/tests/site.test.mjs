// The kept site: the layer list, three text pages, a 404, and redirects to the engine. Run `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderPages } from './render.mjs';
import { DIST, SITE_URL, readPages, titleOf, sitemapViolations } from './helpers.mjs';
import { pageList, buildSitemap } from '../src/lib/pages.mjs';
import { fitDesc } from '../src/lib/meta.mjs';
import { NOT_LISTED } from '../src/lib/home.mjs';

const pages = readPages(), KEPT = ['/', '/404/', '/about/', '/privacy/', '/sources/'];
const redirects = readFileSync('public/_redirects', 'utf8').split(/\r?\n/).filter((x) => x.startsWith('/')).map((x) => x.split(/\s+/));

test('only the kept pages are built', () => assert.deepEqual([...pages.keys()].sort(), KEPT));
test('every removed address forward (302) to the engine; other redirects reach a built page; none shadows a page', () => {
  for (const from of ['/map/*', '/layers/*', '/globe/*', '/argos-atlas-alternative/*']) assert.deepEqual(redirects.find((r) => r[0] === from), [from, 'https://live.godsatlas.com/', '302'], from);
  for (const [from, to] of redirects) {
    assert.ok(to === 'https://live.godsatlas.com/' || pages.has(to), `${from} goes to ${to}`);
    const re = new RegExp('^' + from.replace(/\*/g, '.*') + '$');
    for (const p of pages.keys()) assert.ok(!re.test(p), `${from} shadows ${p}`);
  }
});
test('each page: one h1, unique title and description, canonical (not on 404), internal links resolve', () => {
  const titles = new Set(), descs = new Set();
  for (const [route, h] of pages) {
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, route);
    titles.add(titleOf(h)); descs.add(h.match(/<meta name="description" content="([^"]*)"/)[1]);
    assert.equal(h.includes(`<link rel="canonical" href="${SITE_URL}${route}">`), route !== '/404/', route + ' canonical');
    for (const m of h.matchAll(/<a\s[^>]*href="(\/[^"]*)"/g)) assert.ok(m[1] === '/' || pages.has(m[1].split('#')[0]), `${route}: broken link ${m[1]}`);
  }
  assert.equal(titles.size, pages.size); assert.equal(descs.size, pages.size);
  assert.ok(fitDesc('a long sentence '.repeat(20)).length <= 160);
});
test('the home page links every engine layer with a full share link (a short one is ignored by the engine)', async () => {
  const { LAYER_STATE_REGISTRY } = await import('../../gev/src/data/layerState.js');
  const links = [...pages.get('/').matchAll(/href="https:\/\/live\.godsatlas\.com\/#([^"]*)"/g)].map((m) => new URLSearchParams(m[1].replace(/&#38;|&amp;/g, '&')));
  const want = LAYER_STATE_REGISTRY.filter((r) => !NOT_LISTED.includes(r.id)).map((r) => r.token).sort();
  assert.ok(want.length >= 30);
  assert.deepEqual(links.map((p) => p.get('l')).sort(), want);
  for (const p of links) for (const k of ['v', 'lat', 'lon', 'alt', 'hv', 'map']) assert.ok(p.get(k), `${p.get('l')}: ${k}`);
  assert.match(links.find((p) => p.get('l') === '1').get('lo') || '', /1\.w\..*1\.n\./);
});
test('sitemap and robots: indexable pages only; a noindex page never reaches the sitemap', () => {
  assert.deepEqual(sitemapViolations(), []);
  assert.match(readFileSync(join(DIST, 'robots.txt'), 'utf8'), new RegExp(`Sitemap: ${SITE_URL}/sitemap.xml`));
  assert.ok(!buildSitemap([{ route: '/b/', indexable: false }], 'https://x.test').includes('/b/'));
  assert.deepEqual(pageList().map((p) => p.route).sort(), KEPT.filter((r) => r !== '/404/'));
});
test('launch switch: PUBLIC_NOINDEX=1 hides every page and offers no URL', async () => {
  const html = ['/', '/404', '/about/', '/privacy/', '/sources/'];
  const out = await renderPages([...html, '/robots.txt', '/sitemap.xml'], { PUBLIC_NOINDEX: '1' });
  for (const r of html) assert.match(out.get(r), /<meta name="robots" content="noindex,nofollow"/, r);
  assert.doesNotMatch(out.get('/robots.txt'), /Disallow|Sitemap:/);
  assert.doesNotMatch(out.get('/sitemap.xml'), /<loc>/);
});
test('footer carries the camera credits, licence links and the change note; About keeps removal requests', () => {
  const srcs = JSON.parse(readFileSync('../data/camera-registry/sources.json', 'utf8'));
  for (const [route, h] of pages) {
    const f = h.match(/<footer[^>]*>[\s\S]*<\/footer>/)[0].replace(/&#39;/g, "'");
    for (const id of ['digitraffic', 'quebec-mtmd']) { const s = srcs.find((x) => x.id === id); assert.ok(f.includes(s.attribution) && f.includes(`href="${s.licenseUrl}"`), `${route}: ${id}`); }
    assert.match(f, /Changes by the engine:/); assert.match(f, /href="\/about\/"/);
  }
  assert.match(pages.get('/about/'), /In an emergency, follow official warnings[\s\S]*Removal requests/);
});
test('HARD RULE (owner 12-16): no built page or public file shows "God\'s Eye"', () => {
  const bad = [...pages].filter(([, h]) => /god.?s\s*eye|god&#(39|x27);s eye/i.test(h.replace(/href="[^"]*"/g, ''))).map(([r]) => r);
  assert.deepEqual(bad, []);
  for (const f of ['logo.svg', 'favicon.svg']) assert.doesNotMatch(readFileSync('public/' + f, 'utf8'), /god.?s\s*eye/i, f);
});
test('_headers never noindexes godsatlas.com itself', () => {
  const blocks = readFileSync('public/_headers', 'utf8').replace(/\r/g, '').split(/\n(?=\S)/).filter((b) => /^\s+X-Robots-Tag/im.test(b));
  assert.ok(blocks.length);
  for (const b of blocks) assert.match(b.split('\n')[0], /^https:\/\/(www\.)?worldtrafficcameras\./);
});
