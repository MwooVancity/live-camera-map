// Edge cases: empty feed, error page, thin feed, cold cache, provider refusal, no answer, recent deploy, unknown deploy time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, decide } from '../../ops/monitoring/live-feeds.mjs';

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

test('ship refusals on a 200 hold the restart; a silent or dropped feed does not', () => {
  assert.equal(state('vessels', ship('auth-failed', 'AISStream rejected the API key (HTTP 403)')), 'refused');
  assert.equal(state('vessels', ship('auth-failed', null)), 'refused');
  for (const e of ['Api Key Is Not Valid', 'Bounding Box Not Allowed For This Key', 'AISStream rate-limited this key (HTTP 429)', 'some new refusal', 'AISStream websocket closed'])
    assert.equal(state('vessels', ship('reconnecting', e)), 'refused', e);
  assert.equal(state('vessels', ship('missing-key', 'AISSTREAM_API_KEY is not set'), 503), 'refused');
  for (const e of [null, 'AISStream delivered no data for 2340s', 'AISStream websocket error', 'read ECONNRESET'])
    assert.equal(state('vessels', ship('down', e)), 'empty', String(e));
});

test('flight refusals named only in the header hold the restart', () => {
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

test('a refusal behind full or stale rows holds the restart; a military 502 is not empty', () => {
  const planes = { states: Array(5000).fill([]) };
  const results = {
    flights: judge('flights', res(planes, 200, null, 'rate_limited_serving_stale')),
    military: judge('military', res({ error: 'ADS-B proxy error' }, 502, '429')),
    vessels: judge('vessels', res(ship('down', null))),
  };
  assert.equal(results.flights.state, 'refused');
  assert.equal(results.flights.full, true);
  assert.equal(decide(results, '', '').restart, false);
  assert.equal(state('flights', planes, 200, null, 'opensky_snapshot_stale_regional_fallback'), 'refused');
  assert.equal(state('flights', planes, 200, null, 'oauth_ok'), 'ok');
  const at = (minutes) => ({ ...planes, time: Date.now() / 1000 - minutes * 60 });
  assert.deepEqual([state('flights', at(2), 200, null, 'oauth_ok'), state('flights', at(11), 200, null, 'oauth_ok')], ['ok', 'refused'], 'old planes from our own copy are not healthy');
  assert.equal(state('military', { ac: [{}] }, 200, '429'), 'refused');
  assert.equal(state('vessels', { rows: Array(500).fill({}), status: 'auth-failed' }), 'refused');
  assert.equal(state('airspace', { rows: [{}], stale: true }), 'refused');
  const down = judge('military', res({ error: 'ADS-B proxy error' }, 502));
  assert.equal(down.state, 'error');
  assert.equal(decide({ military: down }, '', '').restart, false);
});

test('restart only for empty flights, military or ships; 6 h after a deploy, 24 h after a restart, never blind', () => {
  const now = Date.parse('2026-12-25T12:00:00Z');
  const ok = { state: 'ok' }, empty = { state: 'empty' };
  const go = (results, deploy = '2026-12-25T05:00:00Z', restart = '2026-12-24T11:00:00Z') => decide(results, deploy, restart, now).restart;
  for (const n of ['flights', 'military', 'vessels']) assert.equal(go({ [n]: empty, radio: ok }), true, n);
  assert.equal(go({ vessels: empty }, '', ''), true);
  for (const n of ['cameras', 'fires', 'airspace', 'shipwrecks', 'radio']) assert.equal(go({ [n]: empty }), false, n);
  assert.equal(go({ flights: ok, vessels: { state: 'warming' } }), false);
  assert.equal(go({ flights: empty, radio: { state: 'refused' } }), false);
  assert.equal(go({ flights: empty, radio: { state: 'unreachable' } }), false);
  assert.equal(go({ flights: empty }, '2026-12-25T07:00:00Z'), false);
  assert.equal(go({ flights: empty }, '', '2026-12-24T13:00:00Z'), false);
  assert.equal(go({ flights: empty }, null), false);
  assert.equal(go({ flights: empty }, '', null), false);
});

test('the repair only restarts the running engine: no code update, build or deploy', () => {
  const y = readFileSync(new URL('../../.github/workflows/feed-watch.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const run = y.slice(y.indexOf('- name: Restart the engine'));
  assert.equal(run.match(/"root@\$HOST_IP" \\\n\s*'([^']*)'\n$/)?.[1],
    'cd /opt/live-camera-map && docker compose -f ops/deploy/docker-compose.yml -f ops/deploy/docker-compose.preview.yml restart gev');
  assert.equal(y.match(/\bssh -i/g).length, 1);
  // no marker, no restart: the marker is uploaded first and the restart waits for it
  assert.ok(y.indexOf('name: feed-restart,') < y.indexOf('- name: Restart the engine'));
  assert.match(run, /if: \$\{\{ !cancelled\(\) && steps\.marker\.outcome == 'success' \}\}/);
  assert.match(y, /if: \$\{\{ !cancelled\(\) && steps\.check\.outputs\.restart == 'true' \}\}/);
  assert.doesNotMatch(y.replace(/^\s*#.*$/gm, ''), /git |gh workflow|server-setup|compose [^\n]*\b(up|build|pull)\b|actions: write/);
});
