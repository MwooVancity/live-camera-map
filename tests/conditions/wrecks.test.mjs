// 12-12 coverage audit: wrecks showed 40 (then 311) of 7,979 listed: only Wikidata rows with an English article
// and a year were kept, so all 6,412 EMODnet wrecks were dropped. Now every wreck with a position is kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS } from '../../ops/importers/layers.mjs';

const rec = (o) => ({ source: 'emodnet', lat: 50, lon: -1, name: 'A1', vesselType: 'Submarine', year: 1911, url: null, ...o });
test('EMODnet wrecks, wrecks with no year and with no name are kept; no position is dropped', () => {
  const { rows, total } = PARTS.wrecks.read({ records: [rec({}), rec({ year: null }), rec({ name: null }), rec({ source: 'wikidata', url: 'https://en.wikipedia.org/wiki/X' }), rec({ lat: null })] });
  assert.equal(total, 5);
  assert.equal(rows.length, 4);
  assert.ok(rows.some((r) => r.name === 'Shipwreck, name unknown'));
  assert.equal(rows.filter((r) => r.url).length, 1, 'only English Wikipedia links are kept as links');
});
