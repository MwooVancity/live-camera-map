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
  assert.match(summary, /^None of the 22 Ring Road sections with a report today is marked closed\. Ice, snow or slippery road on 22 of 22\. Strongest/);
});
test('a closure anywhere on the Ring Road leads, even between stops; side roads do not count', () => {
  const between = readings(wx(), [...roads(), road(1, 'Hringvegur: Biskupsháls', { AstandYfirbord: 'LOKAD', AstandLysingEn: 'Fine words' })], now).summary;
  assert.match(between, /^Closed or impassable: Biskupsháls\./);
  assert.doesNotMatch(between, /None of/);
  for (const side of ['Hringvegur - Hvítá', 'Mjóafjarðarvegur: Hringvegur - Brekka']) assert.match(readings(wx(), [...roads(), road(1, side, { AstandYfirbord: 'OFAERT_VEDUR' })], now).summary, /^None of the 22/, side);
});
test('the worse of two directions is shown; a driving ban is a closure', () => {
  const r = roads(); Object.assign(r.find((x) => x.IdButur === STOPS[0].road[0]), { AstandVidbotaruppl: 'ALLUR_AKSTUR_BANN', AstandLysingEn: 'Closed' });
  const s = readings(wx(), r, now).stops[0];
  assert.deepEqual([s.level, s.road.slice(0, 6)], ['closed', 'Closed']);
});
test('a state code we do not know is never called open', () => {
  for (const code of ['FLOD', null, 5, 'constructor']) {
    const out = readings(wx(), roads({ AstandYfirbord: code, AstandLysingEn: 'Flooded' }), now);
    assert.equal(out.stops[0].level, 'odd'); assert.match(out.stops[0].road, /^Flooded/); assert.match(out.summary, /^Unusual report, see the official map/); assert.doesNotMatch(out.summary, /None of/);
  }
});
test('old, future, null, unknown, broken or missing data is never shown as a reading', () => {
  const bad = { Hiti: -999, Veghiti: null, Vindhradi: -1, Vindhvida: '9' };
  const cases = [[null, null], [[], []], [[null], [null]], [wx({ Dags: '25.12.2026 17:50:00' }), roads({ DagsKeyrtUt: '2026-12-25T17:00:00Z' })], [wx({ Dags: '27.12.2026 17:50:00' }), roads({ DagsSkrad: '2025-08-01T10:00:00Z' })], [wx({ Dags: 'x' }), roads({ DagsSkrad: null })], [wx({ Dags: 'x' }), roads({ DagsSkrad: '2026-12-28T10:00:00Z' })], [wx(bad), roads({ AstandYfirbord: 'OTHEKKT' })]];
  for (const [w, r] of cases) {
    const out = readings(w, r, now);
    assert.doesNotMatch(out.summary ?? '', /None of|gusts|surface:/);
    for (const s of out.stops) assert.deepEqual([s.road, s.weather, s.level], [NO_ROAD, NO_WX, 'none']);
  }
  assert.match(readings(wx(), null, now).summary, /^Road reports are not loading: check the official map/);
  const one = readings(wx(), roads().map((r, i) => (i ? { ...r, AstandYfirbord: 'OTHEKKT' } : r)), now).summary;
  assert.match(one, /None of the 1 Ring Road sections .* 21 more have no report\./);
});
test('the picture route serves listed cameras only', async () => {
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
    assert.match(asked[0], /vegagerdin\.is\/vgdata\/vefmyndavelar\/hellisheidi_1\.jpg$/);
  } finally { globalThis.fetch = saved; }
});
test('the built page has a slot for every stop and an honest fallback', () => {
  const html = readFileSync('dist/iceland-ring-road/index.html', 'utf8');
  assert.match(html, /Live readings are not loading right now\. Check the official map/);
  STOPS.forEach((s, i) => assert.ok(html.includes(`id="road-${i}"`) && html.includes(`id="wx-${i}"`), s.name));
  assert.equal(new Set(STOPS.map((s) => s.cam)).size, STOPS.length);
});
