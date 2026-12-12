// Guards for the monthly Overpass importer (plan item 6): stop on refusal/busy, keep old data, one query at a time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run, thin, rowsOf } from '../../ops/importers/osm-lines.mjs';

const tmp = () => join(mkdtempSync(join(tmpdir(), 'osml-')), 'osm-lines.json');
const ans = (status, body) => ({ status, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });
const LU = { elements: [
  { type: 'way', id: 7, tags: { power: 'line', voltage: '220000;65000', operator: 'Creos' }, geometry: [{ lat: 49.61111, lon: 6.13111 }, { lat: 49.61112, lon: 6.13112 }, { lat: 49.7, lon: 6.2 }] },
  { type: 'relation', id: 9, tags: { route: 'hiking', name: 'Mullerthal Trail' }, members: [{ type: 'way', geometry: [{ lat: 49.8, lon: 6.3 }, { lat: 49.81, lon: 6.31 }] }, { type: 'node', ref: 1 }] },
] };
const quiet = () => {};
const E = { endpoint: 'https://overpass.example/api/interpreter', boxes: { LU: [49.5, 5.8, 50, 6.4], BE: [50.5, 4, 51, 4.5] } };

test('429 stops the whole run: no second query, old file untouched', async () => {
  const out = tmp(); writeFileSync(out, '{"regions":{"LU":{"trails":[1]}}}');
  const calls = []; const r = await run({ fetch: async (u, o) => (calls.push(o.body), ans(429, 'rate_limited')), regions: ['LU', 'BE'], out, pause: 0, log: quiet, ...E });
  assert.equal(calls.length, 1); assert.match(r.stopped, /429/); assert.equal(readFileSync(out, 'utf8'), '{"regions":{"LU":{"trails":[1]}}}');
});

test('502 queue full (and 403) stop the run', async () => {
  for (const [st, body] of [[502, 'Dispatcher_Client::request_read_and_idx::queue full'], [403, ''], [200, 'error: queue full']]) {
    const out = tmp(); const calls = [];
    const r = await run({ fetch: async () => (calls.push(1), ans(st, body)), regions: ['LU', 'BE'], out, pause: 0, log: quiet, ...E });
    assert.equal(calls.length, 1, `HTTP ${st}`); assert.ok(r.stopped); assert.equal(existsSync(out), false);
  }
});

test('an empty answer keeps the old rows of that region', async () => {
  const out = tmp(); writeFileSync(out, JSON.stringify({ regions: { LU: { fetched: 'old', trails: [{ osm: 'r1' }], power: [] } } }));
  const r = await run({ fetch: async () => ans(200, { elements: [] }), regions: ['LU'], out, pause: 0, log: quiet, ...E });
  assert.equal(r.fresh, 0); assert.equal(JSON.parse(readFileSync(out, 'utf8')).regions.LU.fetched, 'old');
});

test('a server error remark (timeout) stops and keeps old data', async () => {
  const out = tmp(); const r = await run({ fetch: async () => ans(200, { elements: [], remark: 'runtime error: Query timed out' }), regions: ['LU'], out, pause: 0, log: quiet, ...E });
  assert.ok(r.stopped); assert.equal(existsSync(out), false);
});

test('two regions run one after another, never at once, with a pause', async () => {
  let open = 0, most = 0; const t = [];
  const fetch = async () => { open++; most = Math.max(most, open); t.push(Date.now()); await new Promise((r) => setTimeout(r, 20)); open--; return ans(200, LU); };
  const out = tmp(); const r = await run({ fetch, regions: ['LU', 'BE'], out, pause: 50, log: quiet, ...E });
  assert.equal(most, 1); assert.equal(r.fresh, 2); assert.ok(t[1] - t[0] >= 65, 'pause between queries');
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(out, 'utf8')).regions), ['LU', 'BE']);
});

test('rows keep lines (3 decimals, repeats dropped), not dots', () => {
  assert.deepEqual(thin([{ lat: 1.00011, lon: 2.00011 }, { lat: 1.00012, lon: 2.00012 }, { lat: 1.5, lon: 2.5 }]), [2, 1, 2.5, 1.5]);
  assert.equal(thin([{ lat: 1, lon: 2 }]), null);
  assert.ok(thin(Array.from({ length: 1000 }, (_, i) => ({ lat: i / 100, lon: 0 }))).length / 2 <= 121);
  const { trails, power } = rowsOf(LU.elements);
  assert.equal(power[0].kv, 220); assert.equal(power[0].operator, 'Creos'); assert.deepEqual(power[0].lines, [[6.131, 49.611, 6.2, 49.7]]);
  assert.equal(trails[0].name, 'Mullerthal Trail'); assert.equal(trails[0].osm, 'r9'); assert.equal(trails[0].lines.length, 1);
});

// 12-12 engine way: operator-set server only, small boxes, no area query, 30 s timeout; `out body geom` keeps relation members
import { query as q12, tiles, upstreams } from '../../ops/importers/osm-lines.mjs';
test('query: box, members (out body geom), no area filter, engine timeout', () => {
  const q = q12([49.5, 5.8, 50, 6.4]);
  assert.match(q, /out body geom;/); assert.doesNotMatch(q, /out tags/);
  assert.doesNotMatch(q, /area\[/, 'the engine rejects area queries'); assert.match(q, /\[timeout:30\]/);
  assert.match(q, /\(49\.5,5\.8,50,6\.4\)/);
});
test('tiles are at most 2 x 2 degrees and cover the box', () => {
  const t = tiles([40, 0, 45, 5]);
  assert.ok(t.every(([s, w, n, e]) => n - s <= 2 && e - w <= 2)); assert.equal(t.length, 9);
});
test('no OVERPASS_UPSTREAMS: no request at all, old data kept (never a public default)', async () => {
  const calls = []; const out = tmp();
  const r = await run({ fetch: async () => (calls.push(1), ans(200, LU)), endpoint: upstreams({})[0], out, log: quiet });
  assert.equal(calls.length, 0); assert.ok(r.skipped); assert.equal(existsSync(out), false);
  assert.deepEqual(upstreams({ OVERPASS_UPSTREAMS: 'https://a/api, http://plain, https://b/api' }), ['https://a/api', 'https://b/api']);
});

// T10 12-12 11:21 UTC hand run: the committed file must carry trails (the 08:47 file had 0 hiking routes).
import { OUT as OUT12 } from '../../ops/importers/osm-lines.mjs';
import { readFileSync as rf12 } from 'node:fs';
test('committed osm-lines.json has hiking routes and power lines', () => {
  const lu = JSON.parse(rf12(OUT12, 'utf8')).regions.LU;
  assert.ok(lu.trails.length > 0, 'no hiking routes'); assert.ok(lu.power.length > 0, 'no power lines');
});
test('workflow never falls back to a public Overpass server (engine: operator-set only)', () => {
  const wf = rf12(new URL('../../.github/workflows/osm-lines.yml', import.meta.url), 'utf8');
  const line = wf.split('\n').find((l) => l.includes('OVERPASS_UPSTREAMS:'));
  assert.ok(line, 'workflow must pass OVERPASS_UPSTREAMS');
  assert.doesNotMatch(line, /https?:/, 'no default server in the workflow');
});
