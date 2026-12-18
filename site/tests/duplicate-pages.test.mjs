// 12-17 launch audit: /cameras/finland/ and /cameras/finland/finland/ had the same title and count, both indexed.
// One page per fact for search: a country with one region keeps only one of the two indexed. /near/ is JavaScript-only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cameras } from '../src/lib/data.mjs';
import { pageList, curatedPlaces, curatedRoads, regionsOfCountry, countryRoute, regionRoute } from '../src/lib/pages.mjs';
import { countryOf } from '../../ops/importers/lib/registry.mjs';

const pages = pageList(cameras, curatedPlaces(cameras), '2026-12-17', curatedRoads(cameras), {}, []);
const indexed = new Set(pages.filter((p) => p.indexable).map((p) => p.route));

test('a one-region country never has both its country page and its region page indexed', () => {
  const countries = [...new Set(pages.filter((p) => p.kind === 'region').map((p) => p.route.split('/')[2]))];
  const both = countries.filter((c) => { const rs = regionsOfCountry(cameras, c); return rs.length === 1 && indexed.has(countryRoute(c)) && indexed.has(regionRoute(rs[0])); });
  assert.deepEqual(both, []);
  assert.ok(countryOf('finland'), 'fixture still exists');
});

test('/near/ (JavaScript-only, depends on the visitor position) is not indexed', () => {
  assert.equal(indexed.has('/near/'), false);
});
