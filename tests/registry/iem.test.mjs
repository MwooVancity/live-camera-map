// IEM webcams importer: names, places and IEM page links only (TV-station pictures never shown).
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIem, PAGE, IEM_SOURCE } from '../../ops/importers/iem.mjs';

const f = (cid, name, lon, lat) => ({ type: 'Feature', id: cid, properties: { cid, name, county: 'Linn', state: 'IA' }, geometry: { type: 'Point', coordinates: [lon, lat] } });

test('good rows become link-only cameras with the owner in the name', () => {
  const drop = {};
  const rows = normalizeIem({ features: [f('KCRG-032', 'Amana Colonies', -91.9098, 41.8001), f('KCRG-032', 'dup', -91.9, 41.8), f('bad', 'x', -91, 41), f('WOI-001', '', -93, 42), f('KCCI-036', 'Far away', 10, 50)] }, '2026-12-07T00:00:00Z', drop);
  assert.equal(rows.length, 1);
  const [c] = rows;
  assert.equal(c.name, 'Amana Colonies (KCRG-TV)');
  assert.equal(c.officialUrl, PAGE('KCRG-032'));
  assert.match(c.officialUrl, /^https:\/\/mesonet\.agron\.iastate\.edu\/current\/webcam\.php\?id=/);
  assert.deepEqual(drop, { duplicate: 1, 'bad id': 1, 'no name': 1, 'outside the area': 1 });
});

test('pictures are never cleared for display (TV-station owned)', () => {
  assert.notEqual(IEM_SOURCE.permissions.image_display, 'allowed');
  assert.throws(() => normalizeIem({}, 'x'));
});
