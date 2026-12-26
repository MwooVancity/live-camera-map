// The Iceland page must never show an old or missing reading as today's. The built page is the fallback when the feeds are down.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STOPS, readings, NO_ROAD, NO_WX } from '../src/lib/iceland.mjs';

const now = Date.UTC(2026, 11, 26, 18, 0);
const wx = (o = {}) => STOPS.map((s) => ({ Nr: s.wx, Dags: '26.12.2026 17:50:00', Hiti: -0.2, Veghiti: -3.4, Vindhradi: 9.1, Vindhvida: 13, ...o }));
const road = (id, name, o = {}) => ({ IdButur: id, FulltNafnButs: name, AstandYfirbord: 'HALKA', AstandLysingEn: 'Slippery', DagsSkrad: '2026-12-26T10:41:00Z', DagsKeyrtUt: '2026-12-26T17:52:00Z', ...o });
const ids = [...new Set(STOPS.flatMap((s) => s.road))];
const roads = (o = {}) => ids.map((id) => road(id, `Hringvegur: S${id}`, o));

test('fresh feeds become plain words', () => {
  const { stops, summary } = readings(wx(), roads(), now);
  assert.equal(stops[0].road, 'Slippery (reported 26 Dec, 10:41)');
  assert.equal(stops[0].weather, 'Air 0°C, road surface -3°C, wind 9 m/s, gusts 13 m/s (29 mph) at 17:50');
  assert.match(summary, /^Ice, snow or slippery road on 22 of 22 Ring Road sections reported in the last 24 hours\. Strongest/);
});
test('a closure anywhere on the Ring Road leads, even between stops; side roads do not count', () => {
  const between = readings(wx(), [...roads(), road(1, 'Hringvegur: Biskupsháls', { AstandYfirbord: 'LOKAD', AstandLysingEn: 'Fine words' })], now).summary;
  assert.match(between, /^Marked closed or impassable: Biskupsháls\./);
  for (const [id, name] of [[904690037, 'Hvalfjarðargöng'], [814700037, 'Hvalfjarðargöng til suðurs'], [909060037, 'Ljósavatnsskarð'], [910020037, 'Mývatnsheiði'], [801100037, 'Vík'], [911040037, 'Egilsstaðir']])
    assert.ok(readings(wx(), [...roads(), road(id, name, { AstandYfirbord: 'LOKAD' })], now).summary.startsWith(`Marked closed or impassable: ${name}.`), name);
  for (const side of ['Hringvegur - Hvítá', 'Mjóafjarðarvegur: Hringvegur - Brekka']) assert.match(readings(wx(), [...roads(), road(1, side, { AstandYfirbord: 'OFAERT_VEDUR' })], now).summary, /^Ice, snow or slippery road on 22 of 22/, side);
});
test('the page never claims that nothing is closed or that the road is open', () => {
  for (const o of [{}, { AstandYfirbord: 'GREIDFAERT', AstandLysingEn: 'Easily passable' }]) assert.doesNotMatch(readings(wx(), roads(o), now).summary, /none|open|clos|clear/i);
});
test('an old closure stays a closure, with its date', () => {
  const out = readings(wx(), roads({ AstandYfirbord: 'LOKAD', AstandLysingEn: 'Closed', DagsSkrad: '2026-12-20T10:00:00Z' }), now);
  assert.equal(out.stops[0].road, 'Closed (reported 20 Dec 2026)');
  assert.match(readings(wx(), roads({ AstandYfirbord: 'LOKAD', DagsSkrad: null }), now).stops[0].road, /date unknown/);
});
test('the worse of two directions is shown; a driving ban is a closure', () => {
  const r = roads(); Object.assign(r.find((x) => x.IdButur === STOPS[0].road[0]), { AstandVidbotaruppl: 'ALLUR_AKSTUR_BANN', AstandLysingEn: 'Closed' });
  const s = readings(wx(), r, now).stops[0];
  assert.deepEqual([s.level, s.road.slice(0, 6)], ['closed', 'Closed']);
  for (const i of [0, 1]) for (const other of [{ AstandYfirbord: 'OTHEKKT' }, { AstandYfirbord: 'EKKI_I_THJONUSTU' }, { DagsSkrad: '2026-12-25T10:00:00Z' }, { IdButur: 0 }]) {
    const fine = roads({ AstandYfirbord: 'GREIDFAERT', AstandLysingEn: 'Easily passable' }); Object.assign(fine.find((x) => x.IdButur === STOPS[0].road[i]), other);
    assert.equal(readings(wx(), fine, now).stops[0].road, NO_ROAD, 'one good direction does not speak for the other');
  }
});
test('a state code we do not know is never called open', () => {
  for (const code of ['FLOD', null, 5, 'constructor']) {
    const out = readings(wx(), roads({ AstandYfirbord: code, AstandLysingEn: 'Flooded' }), now);
    assert.equal(out.stops[0].level, 'odd'); assert.match(out.stops[0].road, /^Flooded/); assert.match(out.summary, /^Unusual report, see the official map/);
  }
  assert.equal(readings(wx(), roads({ AstandYfirbord: 'GREIDFAERT', AstandVidbotaruppl: 'NEW_BAN' }), now).stops[0].level, 'odd');
});
test('old, future, null, unknown, broken or missing data is never shown as a reading', () => {
  const bad = { Hiti: -999, Veghiti: null, Vindhradi: -1, Vindhvida: '9' };
  const cases = [[null, null], [[], []], [[null], [null]], [wx({ Dags: '25.12.2026 17:50:00' }), roads({ DagsKeyrtUt: '2026-12-25T17:00:00Z' })], [wx({ Dags: '27.12.2026 17:50:00' }), roads({ DagsSkrad: '2025-08-01T10:00:00Z' })], [wx({ Dags: 'x' }), roads({ DagsSkrad: null })], [wx({ Dags: 'x' }), roads({ DagsSkrad: '2026-12-28T10:00:00Z' })], [wx(bad), roads({ AstandYfirbord: 'OTHEKKT' })]];
  for (const [w, r] of cases) {
    const out = readings(w, r, now);
    assert.doesNotMatch(out.summary ?? '', /slippery|gusts|surface:/);
    for (const s of out.stops) assert.deepEqual([s.road, s.weather, s.level], [NO_ROAD, NO_WX, 'none']);
  }
  assert.match(readings(wx(), null, now).summary, /^Road reports are not loading: check the official map/);
  assert.match(readings(wx({ Vindhvida: null }), null, now).summary, /^Road reports are not loading/);
});
test('the function serves listed cameras only and fills every slot the built page has', async () => {
  // .js outside a package with "type": read as a module from its text, with the shared file's real address
  const code = readFileSync('../functions/iceland-ring-road/[[path]].js', 'utf8').replace("'../../site/src/lib/iceland.mjs'", JSON.stringify(new URL('../src/lib/iceland.mjs', import.meta.url).href));
  const { onRequest } = await import('data:text/javascript,' + encodeURIComponent(code));
  const saved = globalThis.fetch, asked = [];
  globalThis.fetch = async (u) => { asked.push(String(u)); return new Response('x', { headers: { 'content-type': 'image/jpeg' } }); };
  try {
    const go = (p) => onRequest({ request: new Request('https://godsatlas.com/iceland-ring-road/' + p), env: {}, next: () => new Response('next') });
    assert.equal((await go('cam/hellisheidi_1.jpg')).headers.get('content-type'), 'image/jpeg');
    for (const p of ['cam/other_1.jpg', 'cam/..%2fx.jpg', 'x/cam/hellisheidi_1.jpg', 'cam/hellisheidi_1.jpg/x']) assert.equal(await (await go(p)).text(), 'next', p);
    assert.equal(asked.length, 1);
    // HTMLRewriter exists only at Cloudflare: this stand-in records which slots are filled
    const filled = {};
    globalThis.HTMLRewriter = class { on(sel, h) { h.element({ setInnerContent: (v) => { filled[sel] = v; }, setAttribute() {} }); return this; } transform(r) { return r; } };
    globalThis.fetch = async (u) => { const at = new Date().toISOString(); return Response.json(String(u).includes('faerd') ? roads({ DagsSkrad: at, DagsKeyrtUt: at }) : wx({ Dags: `${at.slice(8, 10)}.${at.slice(5, 7)}.${at.slice(0, 4)} ${at.slice(11, 19)}` })); };
    const html = readFileSync('dist/iceland-ring-road/index.html', 'utf8');
    const page = () => onRequest({ request: new Request('https://godsatlas.com/iceland-ring-road/', { headers: { 'If-None-Match': 'x' } }), env: { ASSETS: { fetch: async (r) => new Response(html, { status: r.headers.get('If-None-Match') ? 500 : 200, headers: { ETag: 'x' } }) } } });
    const res = await page();
    assert.deepEqual([res.status, res.headers.get('ETag')], [200, null]);
    assert.equal(Object.keys(filled).length, 2 + 2 * STOPS.length);
    for (const sel of Object.keys(filled)) assert.ok(html.includes(`id="${sel.slice(1)}"`), sel);
    assert.match(filled['#road-0'], /^Slippery/); assert.match(filled['#wx-0'], /^Air/);
    for (const k of Object.keys(filled)) delete filled[k];
    globalThis.fetch = async () => { throw new Error('down'); };
    await page();
    assert.ok(!('#summary' in filled) && filled['#road-0'] === NO_ROAD, 'feeds down: the built fallback stays');
    assert.match(asked[0], /vegagerdin\.is\/vgdata\/vefmyndavelar\/hellisheidi_1\.jpg$/);
  } finally { globalThis.fetch = saved; delete globalThis.HTMLRewriter; }
});
test('the built page has a slot for every stop and an honest fallback', () => {
  const html = readFileSync('dist/iceland-ring-road/index.html', 'utf8');
  assert.match(html, /Live readings are not loading right now\. Check the official map/);
  STOPS.forEach((s, i) => assert.ok(html.includes(`id="road-${i}"`) && html.includes(`id="wx-${i}"`), s.name));
  assert.equal(new Set(STOPS.map((s) => s.cam)).size, STOPS.length);
});
