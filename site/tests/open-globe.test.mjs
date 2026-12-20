// Every layer page is a front door with ONE "Open on the 3D globe" link to its own engine layer, names its source, and embeds that same layer.
// Run `npm run build` first. tests/registry/layer-links-engine.test.mjs reads each link back with the engine's own reader.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readPages } from './helpers.mjs';
import { LAYERS, layerPage, layerUrl, layerHash } from '../src/lib/layers.mjs';

const pages = readPages(), text = (s) => s.replaceAll('&amp;', '&').replaceAll('&#38;', '&').replaceAll('&#39;', "'");
test('one page per engine layer, and no other layer page', () => {
  assert.deepEqual([...pages.keys()].filter((r) => /^\/layers\/.+/.test(r)).sort(), LAYERS.map(layerPage).sort());
});
test('each layer page: one globe link to its own layer, its source, what it does not show, and the same layer in the frame', () => {
  for (const l of LAYERS) {
    const h = text(pages.get(layerPage(l)));
    assert.deepEqual([...h.matchAll(/<a[^>]*href="([^"]*)"[^>]*>\s*Open on the 3D globe\s*<\/a>/g)].map((m) => m[1]), [layerUrl(l)], l.id);
    assert.ok(h.includes(l.credit ? 'Open Waters AIS' : l.source), l.id + ': no source'); assert.ok(h.includes(l.not), l.id + ': no limits');
    assert.ok(h.includes(`data-href="${layerUrl(l)}"`) || h.includes('?embed=1' + layerHash(l)), l.id + ': frame opens another layer');
  }
});
test('the map page the links open is built', () => assert.ok(pages.has('/map/')));
test('old layer and data addresses forward to a page that exists', async () => {
  const { readFileSync } = await import('node:fs');
  const rows = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8').split(/\r?\n/).filter((x) => x.startsWith('/')).map((x) => x.split(/\s+/));
  for (const from of ['/layers/military-aircraft', '/layers/military-aircraft/*']) assert.deepEqual(rows.find((r) => r[0] === from)?.[1], '/layers/flights/', from);
  for (const [from, to] of rows) assert.ok(pages.has(to), `${from} goes to ${to}, which is not built`);
  for (const [from] of rows) assert.ok(!pages.has(from), `${from} is a real page and would be forwarded away`);
});
