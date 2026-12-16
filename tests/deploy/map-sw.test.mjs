// Run: node --test tests/deploy/map-sw.test.mjs
// The map's service worker, run in a tiny fake worker scope against GEV's own handlers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { directFetch, feedsWithin, newsPage, referrer } from '../../ops/deploy/map-sw/rules.mjs';
import { MAP_LAYER_HOSTS } from '../../site/src/lib/privacy-facts.mjs';
import { isEnabled } from '../licensing/gate.mjs';

const GEV_PATH = (process.env.GEV_DIR || 'gev'); // the engine under test: our pin, or a candidate (gev-update sets GEV_DIR)
const GEV = existsSync(GEV_PATH + '/node_modules') && existsSync(GEV_PATH + '/server/providers/weather.js');
const ORIGIN = 'https://map.example';
async function scope(fetchImpl) {
  const { buildMapWorker } = await import('../../ops/deploy/map-sw/build.mjs');
  const { code, feeds } = await buildMapWorker(GEV_PATH), on = {}, calls = [];
  const ctx = { URL, URLSearchParams, Headers, Response, Request, AbortController, AbortSignal, DOMException, TextDecoder, TextEncoder, Uint8Array, DataView, ArrayBuffer, setTimeout, clearTimeout, setInterval: (...a) => setInterval(...a).unref(), clearInterval, console, performance, queueMicrotask, crypto,
    fetch: async (u, o) => { calls.push([String(u), o]); return fetchImpl(u, o); } };
  ctx.self = { location: new URL(ORIGIN), addEventListener: (n, f) => { on[n] = f; }, skipWaiting() {}, clients: { claim() {} }, fetch: ctx.fetch };

  vm.runInNewContext(code, ctx);
  const ask = (path) => { let r = null; on.fetch({ request: new Request(path.startsWith('http') ? path : ORIGIN + path), respondWith: (p) => { r = p; } }); return r; };
  return { ask, calls, code, feeds };
}
const down = async () => new Response('<html>down</html>', { status: 503 });

test('only the listed /api/ paths are answered; every other request is left alone', { skip: !GEV }, async () => {
  const { ask, calls } = await scope(down);
  for (const p of ['/', '/api/flights', '/api/military', '/api/weatherx/a', '/api/routex', '/api/openai/chat', '/assets/x.js', 'https://other.example/api/weather/manifest?product=radar']) assert.equal(ask(p), null, p);
  assert.equal(calls.length, 0);
});

test('bad queries and unlisted hosts are refused without asking anyone', { skip: !GEV }, async () => {
  const { ask, calls } = await scope(down);
  for (const p of ['/api/weather/manifest?product=x', '/api/weather/tile?product=radar&url=https://evil.example']) assert.equal((await ask(p)).status, 400, p);
  assert.ok((await ask('/api/gbfs/' + encodeURIComponent('https://evil.example/x.json'))).status >= 400);
  assert.equal(calls.length, 0);
});

test('a NOAA failure is said as unavailable, never as an empty sky; no cookie and no custom header goes to NOAA', { skip: !GEV }, async () => {
  const { ask, calls } = await scope(down);
  for (const product of ['radar', 'clouds', 'lightning']) assert.equal((await (await ask(`/api/weather/manifest?product=${product}`)).json()).unavailable, true, product);
  assert.ok(calls.length >= 3);
  for (const [u, o] of calls) {
    assert.equal(new URL(u).host, 'nowcoast.noaa.gov');
    assert.deepEqual([o.credentials, o.redirect, Object.keys(o.headers).length], ['omit', 'error', 0]);
  }
});

test('transit and rail offer only operators whose every address is listed', { skip: !GEV }, async () => {
  const { ask, feeds } = await scope(down);
  for (const kind of ['transit', 'rail']) {
    const got = (await (await ask(`/api/${kind}/feeds`)).json()).feeds.map((f) => f.id);
    assert.ok(got.length > 0 && got.every((id) => feeds[kind].includes(id)), kind);
  }
  assert.deepEqual([...feeds.transit, ...feeds.rail].filter((id) => /mta|lirr|metro-north/i.test(id)), [], 'MTA terms: own server only');
});

test('local news says it needs a key', { skip: !GEV }, async () => {
  const { ask } = await scope(down);
  assert.equal((await ask('/api/news/feed?at=1,2')).status, 503);
});

test('directions: one request to FOSSGIS with the site name only; a bad or too-long route asks nobody', { skip: !GEV }, async () => {
  // the engine moved from OSRM to Valhalla (12-15): answer in the format the engine under test asks for
  const valhalla = GEV && readFileSync(GEV_PATH + '/server/providers/places/routes.js', 'utf8').includes('VALHALLA_ENDPOINT');
  const enc = (pts) => { let out = '', pl = 0, pn = 0; const e = (v) => { v = v < 0 ? ~(v << 1) : v << 1; let s = ''; while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
    for (const [lon, lat] of pts) { const a1 = Math.round(lat * 1e6), b1 = Math.round(lon * 1e6); out += e(a1 - pl) + e(b1 - pn); pl = a1; pn = b1; } return out; };
  const { ask, calls } = await scope(async () => Response.json(valhalla
    ? { trip: { status: 0, summary: { length: 7, time: 300 }, legs: [{ shape: enc([[0, 50], [0.1, 50]]), summary: { length: 7, time: 300 }, maneuvers: [] }] } }
    : { code: 'Ok', routes: [{ distance: 1, duration: 1, geometry: { coordinates: [[0, 50], [0.1, 50]] }, legs: [] }] }));
  for (const c of ['x', '0,50;90,50']) assert.equal((await (await ask('/api/route?profile=car&coords=' + encodeURIComponent(c))).json()).ok, false, c);
  assert.equal(calls.length, 0);
  const r = await (await ask('/api/route?profile=car&steps=1&coords=' + encodeURIComponent('0,50;0.1,50'))).json();
  assert.equal(r.ok, true, JSON.stringify(r).slice(0, 400));
  assert.deepEqual([calls.length, new URL(calls[0][0]).host, calls[0][1].referrerPolicy, calls[0][1].credentials], [1, valhalla ? 'valhalla1.openstreetmap.de' : 'routing.openstreetmap.de', 'strict-origin', 'omit']);
});

test('the bundle holds no restricted source', { skip: !GEV }, async () => {
  const { code } = await scope(down);
  assert.ok(!/opensky|adsb\.lol|telegeography|inaturalist/i.test(code));
});

test('every host the worker may ask has an enabled licence row', async () => {
  const { sources } = JSON.parse(readFileSync('data/source-permissions.json', 'utf8'));
  const { MAP_LAYER_HOSTS } = await import('../../site/src/lib/privacy-facts.mjs');
  for (const h of MAP_LAYER_HOSTS.filter((x) => x.browserServer)) assert.ok(isEnabled(sources.find((s) => s.id === h.permId), new Date()), h.host);
  assert.ok(isEnabled(sources.find((s) => s.id.startsWith('noaa-nowcoast-lightning')), new Date()));
});

test('rules: hosts, feeds and news rows', async () => {
  const go = directFetch(async () => 'ok', ['a.example', '*.b.example']);
  assert.equal(await go('https://x.b.example/'), 'ok');
  for (const bad of ['http://a.example/', 'https://evil.example/', 'https://a.example.evil.example/', 'https://evilb.example/']) await assert.rejects(go(bad), bad);
  assert.deepEqual(feedsWithin({ feeds: [{ id: 'a' }, { id: 'b' }] }, ['b']).feeds, [{ id: 'b' }]);
  const r = (publishedAt, hotspotIds = []) => ({ publishedAt, hotspotIds, category: 'c', relevance: 'r', event: 1 });
  const page = newsPage({ reports: [r('2026-03'), r('2026-02', ['h']), r('2026-01')] }, new URLSearchParams('hotspot=h'));
  assert.deepEqual(page.reports.map((x) => [x.publishedAt, x.event]), [['2026-02', undefined]]);
  assert.equal(newsPage({ reports: [r('2026-03'), r('2026-02')] }, new URLSearchParams('limit=1')).nextBefore, '2026-03');
});

test('both FOSSGIS routing hosts (OSRM, and Valhalla the engine moved to 12-15) are listed and get the referrer FOSSGIS asks for', () => {
  for (const h of ['routing.openstreetmap.de', 'valhalla1.openstreetmap.de']) {
    assert.equal(referrer(h), 'strict-origin', h);
    assert.ok(MAP_LAYER_HOSTS.some((x) => x.host === h && x.browserServer), h);
  }
});
