// /sources/ page: who provides each layer, and no list that reads as "the camera networks on the globe" (inbox audit 12-24). Run `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, SITE_URL } from './helpers.mjs';

const plain = (t) => t.replace(/&(?:#39|#x27|apos);/g, "'").replace(/&(?:#34|quot);/g, '"').replace(/&(?:#38|amp);/g, '&');
const read = (...p) => plain(readFileSync(join(DIST, ...p), 'utf8'));

test('/sources/ and the footer claim no partial camera-network list; the page points to the map credits and is in the sitemap', () => {
  const html = read('sources', 'index.html');
  assert.doesNotMatch(html, /camera networks the globe|camera networks on the globe|data-source-id|from these networks/);
  assert.match(html, /"Data attribution" at the bottom left of the globe to see every credit/);
  assert.ok(readFileSync(join(DIST, 'sitemap.xml'), 'utf8').includes(`${SITE_URL}/sources/`));
});

test('/sources/ thanks OpenSky with a link, above the layer table', () => {
  const html = read('sources', 'index.html');
  const thanks = html.slice(html.indexOf('id="thanks"'), html.indexOf('id="layers"'));
  assert.match(thanks, /href="https:\/\/opensky-network\.org"[^>]*>The OpenSky Network</);
});

test('/sources/ keeps the change notice CC BY camera lists require, with their licence links', () => {
  const html = read('sources', 'index.html'), cameras = html.slice(html.indexOf('id="cameras"'));
  assert.match(cameras, /Changes by the engine: positions and names are read from the agency lists, and large lists are shortened\./);
  assert.match(cameras, />licence<\/a>/);
});
