// The page list and the sitemap gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageList, buildSitemap } from '../src/lib/pages.mjs';

test('a noindex page never reaches the sitemap', () => {
  const pages = [{ route: '/a/', indexable: true, lastmod: '2026-12-20' }, { route: '/b/', indexable: false }];
  const xml = buildSitemap(pages, 'https://x.test');
  assert.ok(xml.includes('https://x.test/a/</loc><lastmod>2026-12-20')); assert.ok(!xml.includes('/b/'));
});
test('the page list has no camera, road, corridor or pass page', () => assert.deepEqual(pageList().filter((p) => /^\/(cameras|roads|corridors|passes|status|saved|data|near|work-zones)\//.test(p.route)), []));
