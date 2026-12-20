// The page list and the sitemap gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageList, buildSitemap } from '../src/lib/pages.mjs';

test('a noindex page never reaches the sitemap', () => {
  const pages = [{ route: '/a/', indexable: true, lastmod: '2026-12-20' }, { route: '/b/', indexable: false }];
  const xml = buildSitemap(pages, 'https://x.test');
  assert.ok(xml.includes('https://x.test/a/</loc><lastmod>2026-12-20')); assert.ok(!xml.includes('/b/'));
});
test('the page list has no camera, road, corridor or pass page', () => assert.deepEqual(pageList(null).filter((p) => /^\/(cameras|roads|corridors|passes|status|saved|data|near|work-zones)\//.test(p.route)), []));
test('slugify drops accents instead of splitting the word (Finnish and Quebec place names)', async () => {
  const { slugify } = await import('../src/lib/pages.mjs');
  assert.equal(slugify('Hämeenlinna'), 'hameenlinna');
  assert.equal(slugify('Enontekiö'), 'enontekio');
  assert.equal(slugify('Québec (Capitale-Nationale)'), 'quebec-capitale-nationale');
  assert.equal(slugify('Saguenay—Lac-Saint-Jean'), 'saguenay-lac-saint-jean');
  assert.equal(slugify('Fort St. John'), 'fort-st-john');
});
