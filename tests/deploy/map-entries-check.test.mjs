// 12-17: map-freshness reported all 61 of our layers missing because the built bundle writes ids in backticks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missingIds } from '../../ops/deploy/map-entries-check.mjs';

test('ids in backticks, double or single quotes count as present; absent ids are reported', () => {
  const bundle = '{id:`ga-airports`,kind:1},{id:"ga-aqhi"},{id:\'ga-argo\'}';
  assert.deepEqual(missingIds(bundle, ['ga-airports', 'ga-aqhi', 'ga-argo', 'ga-aurora']), ['ga-aurora']);
});

test('a longer id does not count as a shorter one', () => {
  assert.deepEqual(missingIds('`ga-airports-x`', ['ga-airports']), ['ga-airports']);
});
