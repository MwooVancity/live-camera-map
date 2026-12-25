// Edge cases: empty feed, error page, thin feed, cold cache, provider refusal, no answer, recent deploy, unknown deploy time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, decide } from '../../ops/monitoring/live-feeds.mjs';

const res = (body, status = 200, upstream = null) => ({ status, upstream, body: typeof body === 'string' ? body : JSON.stringify(body) });
const state = (name, ...a) => judge(name, res(...a)).state;

test('empty, broken or thin feeds are empty; full ones pass', () => {
  assert.equal(state('flights', { time: 1, states: [] }), 'empty');
  assert.equal(state('vessels', '<html>502</html>', 502), 'empty');
  assert.equal(state('vessels', { rows: Array(5).fill({}) }), 'empty');
  assert.equal(state('flights', { states: Array(500).fill([403, 429]) }), 'ok');
  assert.equal(state('vessels', { rows: Array(2318).fill({}) }), 'ok');
  assert.equal(state('cameras', { counts: [{ layerId: 'cctv', count: 1 }], warming: [] }), 'empty');
});

test('a cache still filling is not empty', () => {
  assert.equal(state('fires', { counts: [], warming: ['local-firms'] }), 'warming');
  assert.equal(state('fires', { counts: [], warming: [] }), 'empty');
});

test('429, 403, rate limit and bad key are refusals; no answer is unreachable', () => {
  assert.equal(state('flights', '', 429), 'refused');
  assert.equal(state('military', '', 403), 'refused');
  assert.equal(state('military', { ac: [] }, 200, '429'), 'refused');
  assert.equal(state('perimeters', { error: 'rate_limited' }, 502), 'refused');
  assert.equal(state('airspace', { error: 'invalid API key' }, 503), 'refused');
  assert.equal(judge('radio', { error: 'timeout' }).state, 'unreachable');
  assert.equal(state('radio', 'tunnel error', 530), 'unreachable');
});

test('restart only for an empty feed, not after a refusal or no answer, once per 6 h', () => {
  const now = Date.parse('2026-12-25T12:00:00Z');
  const ok = { state: 'ok' }, empty = { state: 'empty' };
  const go = (results, last = '2026-12-25T05:00:00Z') => decide(results, last, now).deploy;
  assert.equal(go({ a: empty, b: ok }), true);
  assert.equal(go({ a: empty }, ''), true);
  assert.equal(go({ a: ok, b: { state: 'warming' } }), false);
  assert.equal(go({ a: empty, b: { state: 'refused' } }), false);
  assert.equal(go({ a: empty, b: { state: 'unreachable' } }), false);
  assert.equal(go({ a: empty }, '2026-12-25T07:00:00Z'), false);
  assert.equal(go({ a: empty }, null), false);
});

test('the repair really restarts the engine (a same-commit deploy alone leaves it running)', () => {
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('ops/monitoring/live-feeds.mjs'), /'restart=true'/);
  assert.match(read('.github/workflows/server-deploy.yml'), /GA_RESTART: \$\{\{ inputs\.restart \}\}[\s\S]*GA_RESTART=%q[\s\S]*"\$GA_RESTART"/);
  assert.match(read('ops/deploy/server-setup.sh'), /GA_RESTART:-\}" != true \] \|\| docker compose \$files restart gev/);
});
