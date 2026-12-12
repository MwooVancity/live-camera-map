// 12-12 coverage audit: inat showed 200 of 5,417 (one page). Now every page of the 2-day window.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS, INAT_PAGES } from '../../ops/importers/layers.mjs';

test('asks every page, not only the first', () => {
  assert.equal(PARTS.inat.urls.length, INAT_PAGES);
  assert.ok(INAT_PAGES * 200 >= 5417, 'pages cover the 12-12 total');
  assert.match(PARTS.inat.urls.at(-1), new RegExp('page=' + INAT_PAGES + '&'));
});
test('rows from all pages are kept', () => {
  const o = (id) => ({ id, taxon: { name: 'X' + id }, license_code: 'cc-by', location: '1,2', user: { login: 'u' } });
  const { rows } = PARTS.inat.read([{ results: [o(1), o(2)] }, { results: [o(3)] }, { results: [] }]);
  assert.equal(rows.length, 3);
});
test('a sighting that shifts onto the next page while paging is kept once', () => {
  const o = (id) => ({ id, taxon: { name: 'X' }, license_code: 'cc-by', location: '1,2', user: { login: 'u' } });
  assert.equal(PARTS.inat.read([{ results: [o(1), o(2)] }, { results: [o(2), o(3)] }]).rows.length, 3);
});
