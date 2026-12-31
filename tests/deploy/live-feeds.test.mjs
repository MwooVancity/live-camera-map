// Edge cases: empty feed, error page, thin feed, cold cache, provider refusal, no answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../../ops/monitoring/live-feeds.mjs';

const res = (body, status = 200, upstream = null, reason = null) => ({ status, upstream, reason, body: typeof body === 'string' ? body : JSON.stringify(body) });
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

// bodies as the engine writes them: ais-live.js (200 + status/error), opensky.js (X-OpenSky-Auth-Reason)
const ship = (status, error) => ({ rows: [], source: 'AISStream', status, error, refreshing: true });

test('ship refusals on a 200 are refusals; a silent or dropped feed is empty', () => {
  assert.equal(state('vessels', ship('auth-failed', 'AISStream rejected the API key (HTTP 403)')), 'refused');
  assert.equal(state('vessels', ship('auth-failed', null)), 'refused');
  for (const e of ['Api Key Is Not Valid', 'Bounding Box Not Allowed For This Key', 'AISStream rate-limited this key (HTTP 429)', 'some new refusal', 'AISStream websocket closed'])
    assert.equal(state('vessels', ship('reconnecting', e)), 'refused', e);
  assert.equal(state('vessels', ship('missing-key', 'AISSTREAM_API_KEY is not set'), 503), 'refused');
  for (const e of [null, 'AISStream delivered no data for 2340s', 'AISStream websocket error', 'read ECONNRESET'])
    assert.equal(state('vessels', ship('down', e)), 'empty', String(e));
});

test('flight refusals named only in the header are refusals', () => {
  const none = { time: 1, states: [] };
  for (const why of ['rate_limited_serving_stale', 'oauth_invalid_or_missing', 'oauth_invalid_credentials', 'opensky_http_403_regional_fallback', 'opensky_cooldown_regional_fallback'])
    assert.equal(state('flights', none, 200, null, why), 'refused', why);
  assert.equal(state('flights', none, 200, null, 'oauth_ok'), 'empty');
  assert.equal(state('flights', { error: 'OpenSky auth invalid. OAuth client credentials were rejected.' }, 401), 'refused');
  assert.equal(state('flights', { error: 'OpenSky rate limited.' }, 429), 'refused');
});

test('429, 403, rate limit and bad key are refusals; no answer is unreachable', () => {
  assert.equal(state('flights', '', 429), 'refused');
  assert.equal(state('military', '', 403), 'refused');
  assert.equal(state('military', { ac: [] }, 200, '429'), 'refused');
  assert.equal(state('shipwrecks', { error: 'rate_limited' }, 502), 'refused');
  assert.equal(state('airspace', { error: 'invalid API key' }, 503), 'refused');
  assert.equal(judge('radio', { error: 'timeout' }).state, 'unreachable');
  assert.equal(state('radio', 'tunnel error', 530), 'unreachable');
});

test('a refusal behind full or stale rows is still named; a military 502 is not empty', () => {
  const planes = { states: Array(5000).fill([]) };
  const flights = judge('flights', res(planes, 200, null, 'rate_limited_serving_stale'));
  assert.equal(flights.state, 'refused');
  assert.equal(flights.full, true);
  assert.equal(state('military', { error: 'ADS-B proxy error' }, 502, '429'), 'refused');
  assert.equal(state('flights', planes, 200, null, 'opensky_snapshot_stale_regional_fallback'), 'refused');
  assert.equal(state('flights', planes, 200, null, 'oauth_ok'), 'ok');
  const at = (minutes) => ({ ...planes, time: Date.now() / 1000 - minutes * 60 });
  assert.deepEqual([state('flights', at(2), 200, null, 'oauth_ok'), state('flights', at(11), 200, null, 'oauth_ok')], ['ok', 'refused'], 'old planes from our own copy are not healthy');
  assert.equal(state('military', { ac: [{}] }, 200, '429'), 'refused');
  assert.equal(state('vessels', { rows: Array(500).fill({}), status: 'auth-failed' }), 'refused');
  assert.equal(state('airspace', { rows: [{}], stale: true }), 'refused');
  assert.equal(state('military', { error: 'ADS-B proxy error' }, 502), 'error');
});
