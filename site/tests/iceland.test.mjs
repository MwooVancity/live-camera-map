// The Iceland page must never show an old or missing reading as today's. The built page is the fallback when the feeds are down.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STOPS, readings, NO_ROAD, NO_WX } from '../src/lib/iceland.mjs';

const now = Date.UTC(2026, 11, 26, 18, 0);
const wx = (o = {}) => STOPS.map((s) => ({ Nr: s.wx, Dags: '26.12.2026 17:50:00', Hiti: -0.2, Veghiti: -3.4, Vindhradi: 9.1, Vindhvida: 13, ...o }));
const roads = (o = {}) => STOPS.map((s) => ({ IdButur: s.road, AstandLysingEn: 'Slippery', DagsSkrad: '2026-12-26T10:41:00Z', DagsKeyrtUt: '2026-12-26T17:52:00Z', ...o }));

test('fresh feeds become plain words', () => {
  const { stops, summary } = readings(wx(), roads(), now);
  assert.equal(stops[0].road, 'Slippery (reported 26 Dec, 10:41)');
  assert.equal(stops[0].weather, 'Air 0°C, road surface -3°C, wind 9 m/s, gusts 13 m/s (29 mph) at 17:50');
  assert.match(summary, /None of the 21 stops with a report is marked closed\. Ice, snow or slippery road at 21 of 21\./);
});
test('a closed road is named first and marked', () => {
  const r = roads();
  r.find((x) => x.IdButur === STOPS[0].road).AstandLysingEn = 'Closed';
  r.find((x) => x.IdButur === STOPS[3].road).AstandLysingEn = 'Impassable';
  const out = readings(wx(), r, now);
  assert.match(out.summary, /^Closed or impassable at: Hellisheiði, Reynisfjall\./);
  assert.equal(out.stops[0].level, 'closed');
});
test('old, null, unknown or missing data is never shown as a reading', () => {
  const empty = { Hiti: null, Veghiti: null, Vindhradi: null, Vindhvida: null };
  const cases = [[null, null], [[], []], [[null], [null]], [wx({ Dags: '25.12.2026 17:50:00' }), roads({ DagsKeyrtUt: '2026-12-25T17:00:00Z' })], [wx({ Dags: 'x' }), roads({ DagsKeyrtUt: null })], [wx(empty), roads({ AstandLysingEn: 'Not known' })]];
  for (const [w, r] of cases) {
    const out = readings(w, r, now);
    assert.equal(out.summary, null);
    for (const s of out.stops) assert.deepEqual([s.road, s.weather, s.level], [NO_ROAD, NO_WX, 'none']);
  }
  assert.doesNotMatch(readings(wx(), null, now).summary, /closed/i, 'weather alone says nothing about closures');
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
