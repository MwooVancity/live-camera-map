// Edge cases: empty feed, error page, too few rows, healthy feed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../../ops/monitoring/live-feeds.mjs';
test('empty, broken or thin feeds fail; full ones pass', () => {
  assert.notEqual(judge('flights', '{"time":1,"states":[]}'), true);
  assert.notEqual(judge('vessels', '<html>502</html>'), true);
  assert.notEqual(judge('vessels', JSON.stringify({ rows: Array(5).fill({}) })), true);
  assert.equal(judge('flights', JSON.stringify({ states: Array(500).fill([]) })), true);
  assert.equal(judge('vessels', JSON.stringify({ rows: Array(2318).fill({}) })), true);
});
