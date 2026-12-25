// /sources/ page: every camera network maps to a licence row and the built page shows that row. Run `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { DIST, SITE_URL } from './helpers.mjs';

const J = (f) => JSON.parse(readFileSync(resolve(process.cwd(), '..', f), 'utf8'));
const sources = J('data/camera-registry/sources.json'), map = J('data/source-cards.json').map;
const rows = new Map(J('data/source-permissions.json').sources.map((r) => [r.id, r]));
const plain = (t) => t.replace(/&(?:#39|#x27|apos);/g, "'").replace(/&(?:#34|quot);/g, '"').replace(/&(?:#38|amp);/g, '&').replace(/&(?:#60|lt);/g, '<').replace(/&(?:#62|gt);/g, '>');

test('every camera network has a credit and an enabled licence row, and no mapping is left over', () => {
  assert.deepEqual(Object.keys(map).sort(), sources.map((s) => s.id).sort());
  for (const s of sources) { const r = rows.get(map[s.id]); assert.ok(r?.enabled && !r.mustNotShip, s.id); assert.ok(s.attribution && s.attribution !== 'unverified', s.id); assert.doesNotMatch(s.attribution, /site owner|owner's approval/i, s.id); }
});

test('/sources/ renders one card per network with its licence sentence, date and status, no pictures, in the sitemap', () => {
  const html = readFileSync(join(DIST, 'sources', 'index.html'), 'utf8');
  assert.equal((html.match(/data-source-id="/g) || []).length, sources.length);
  for (const s of sources) {
    const i = html.indexOf(`data-source-id="${s.id}"`), card = plain(html.slice(i, html.indexOf('</section>', i))), row = rows.get(map[s.id]), mp = row.metadataPermission;
    assert.ok(i > 0, s.id);
    if (mp.quote) assert.ok(card.includes(mp.quote.replace(/https?:\/\/\S+/g, '[link]')), `${s.id} quote`);
    assert.ok(card.includes(`(terms read ${row.reviewedAt})`), `${s.id} date`);
    assert.ok(card.includes(mp.status === 'unverified' ? "We found no sentence in the source's terms that grants reuse" : `Our record of it: ${mp.status}`), `${s.id} status`);
  }
  assert.ok(!/<img|<picture|<video|<iframe/i.test(html.slice(html.indexOf('data-block="sources"'), html.indexOf('</main>'))), 'picture tag');
  assert.ok(readFileSync(join(DIST, 'sitemap.xml'), 'utf8').includes(`${SITE_URL}/sources/`));
});

test('/sources/ thanks OpenSky with a link and lists every provider credit line, without our internal notes', () => {
  const html = plain(readFileSync(join(DIST, 'sources', 'index.html'), 'utf8'));
  const credits = html.slice(html.indexOf('id="credits"'), html.indexOf('</main>'));
  assert.ok(html.indexOf('id="thanks"') > 0 && html.indexOf('id="thanks"') < html.indexOf('id="layers"'), 'thanks sits above the table');
  assert.match(html.slice(html.indexOf('id="thanks"'), html.indexOf('id="layers"')), /href="https:\/\/opensky-network\.org"[^>]*>The OpenSky Network</);
  for (const name of ['Golemio', 'um.warszawa.pl', 'MARTA', 'Carris', 'Deutscher Wetterdienst', 'Transport for London|Powered by TfL', '511 Idaho']) assert.match(credits, new RegExp(name), name);
  assert.doesNotMatch(credits, /God's Eye|site owner|shown (on|in)|while the provider|Credit the operator|\(courtesy|Attribution to|legally required|contributed by/i);
});
