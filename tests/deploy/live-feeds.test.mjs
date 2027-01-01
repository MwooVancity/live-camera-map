// Edge cases: empty feed, error page, thin feed, cold cache, provider refusal, no answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { judge, endedStreams, NASA_STREAMS } from '../../ops/monitoring/live-feeds.mjs';
import { rebrand } from '../../ops/deploy/rebrand-dist.mjs';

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

// one item of NASA's page as YouTube writes it (read 12-31), then an old recording
const streams = (live) => [...live.map((id) => [id, 'LIVE']), ['IhpBgLB8JUQ', 'DEFAULT']].map(([id, badge]) => `{"richItemRenderer":{"content":{"lockupViewModel":{"badgeStyle":"THUMBNAIL_OVERLAY_BADGE_STYLE_${badge}","onTap":{"videoId":"${id}"}}}}}`).join(',');

test('a NASA stream that ended is named; the ids are those the map plays', () => {
  const ended = (body, status = 200) => endedStreams({ status, body });
  assert.deepEqual(ended(streams(NASA_STREAMS)), []);
  assert.deepEqual(ended(streams(['PhI1EBqEcmc', NASA_STREAMS[1]])), [NASA_STREAMS[0]]);
  assert.deepEqual(ended(streams(['PhI1EBqEcmc']) + streams([]).replace('IhpBgLB8JUQ', NASA_STREAMS[0])), NASA_STREAMS, 'its recording still on the page is not live');
  assert.deepEqual(ended(streams([])), NASA_STREAMS, 'old recordings only: both have ended');
  for (const none of [ended('<html>consent</html>'), ended(streams(NASA_STREAMS).replaceAll('BADGE_STYLE', 'BADGE_LOOK')), ended(streams(NASA_STREAMS), 429), endedStreams({ error: 'timeout' })]) assert.equal(none, null);
  assert.deepEqual(rebrand('ROboUHfPUrU M3HKLzjvKPc').split(' '), NASA_STREAMS);
});

// 12-31: the only watch on empty layers since the hourly feed-watch went. Run as production.yml runs it, against a small server of our own.
test('the script asks all eight feeds and goes red for one that is empty, broken, refused or silent', async () => {
  const rows = (n) => Array(n).fill({});
  const full = { flights: { time: Date.now() / 1000, states: rows(500) }, vessels: { rows: rows(500) }, military: { ac: rows(1) }, 'drone-airspace': { rows: rows(1) }, shipwrecks: { records: rows(1) }, 'radio/stations': { stations: rows(1) }, nasa: streams(NASA_STREAMS),
    'layer-counts': { counts: [{ layerId: 'cctv', count: 9000 }, { layerId: 'local-firms', count: 1 }], warming: [] } };
  let bodies;
  const server = createServer((q, r) => { const b = bodies[q.url.replace('/api/', '')]; if (b === 'closed') return q.socket.destroy(); r.writeHead(b?.http ?? (b ? 200 : 404), b?.headers); r.end(typeof b === 'string' ? b : JSON.stringify(b ?? {})); }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const run = async (over) => {
    bodies = { ...full, ...over };
    const at = `http://127.0.0.1:${server.address().port}`;
    const child = spawn(process.execPath, [fileURLToPath(new URL('../../ops/monitoring/live-feeds.mjs', import.meta.url)), at], { env: { ...process.env, NASA_STREAMS_PAGE: `${at}/api/nasa` } });
    let out = ''; child.stdout.on('data', (d) => { out += d; });
    const [code] = await once(child, 'close');
    return { code, lines: [...out.matchAll(/FEED (\w+) (\w+):/g)].map((m) => `${m[2]} ${m[1]}`).sort() };
  };
  const all = (bad, word = 'FAIL') => ['airspace', 'cameras', 'fires', 'flights', 'military', 'radio', 'shipwrecks', 'vessels'].map((n) => `${n} ${n === bad ? word : 'OK'}`);
  try {
    assert.deepEqual(await run({}), { code: 0, lines: all() });
    assert.deepEqual(await run({ 'radio/stations': { stations: [] } }), { code: 1, lines: all('radio') });
    assert.deepEqual(await run({ military: { http: 502 } }), { code: 1, lines: all('military') });
    assert.deepEqual(await run({ shipwrecks: { http: 429 } }), { code: 1, lines: all('shipwrecks') });
    assert.deepEqual(await run({ vessels: 'closed' }), { code: 1, lines: all('vessels') });
    assert.deepEqual(await run({ military: { ac: rows(1), headers: { 'x-ads-b-upstream-status': '429' } } }), { code: 0, lines: all('military', 'REFUSED') }, 'full rows behind a refusal: named, not red');
    assert.deepEqual(await run({ nasa: streams(NASA_STREAMS.slice(1)) }), { code: 1, lines: all() }, 'a stream NASA ended turns the check red');
    assert.deepEqual(await run({ nasa: 'closed' }), { code: 0, lines: all() }, 'YouTube silent: not our fault, not red');
    assert.deepEqual(await run({ nasa: '<html>Before you continue to YouTube</html>' }), { code: 0, lines: all() }, 'a page without streams says nothing about them');
  } finally { server.close(); }
});

test('production.yml runs the script every day, for all feeds, also after a failed deploy', () => {
  const yml = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.match(yml, /^  schedule:\n(?: *#.*\n)*    - cron: /m);
  const job = yml.match(/^  feeds:\n(?:(?: {4}.*)?\n)+/m)?.[0] ?? '';
  assert.match(job, /^    if: always\(\)$/m);
  assert.deepEqual(job.match(/^ *continue-on-error:.*/gm)?.map((l) => l.search(/\S/)), [4], 'only the job may carry on: on a step it would hide a dead feed');
  assert.match(job, /^        run: node ops\/monitoring\/live-feeds\.mjs "https:\/\/[^"\n]+"$/m); // nothing after the address: no filter, no "|| true"
  assert.doesNotMatch(yml, /^    needs:.*feeds/m, 'no job waits for the feeds: a dead feed or an ended stream never stops a release');
});
