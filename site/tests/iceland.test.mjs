// The Iceland page must never make a dangerous road look calm, or show an old or missing reading as today's. The built page is the fallback when the feeds are down.
// fixtures/iceland-2026-12-28.json: the road agency's real feeds (CC BY 4.0) on an evening with 17 m/s at Hali, from its bad direction.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AHEAD, AT, CAMS, KM, SECTIONS, SPOTS, TOWNS, age, answer, card, flip, forecast, report, ring, route, rows, slim, sun, warnings, watch } from '../src/lib/iceland.mjs';
import { LINES, map } from '../src/lib/iceland-map.mjs';

const now = Date.UTC(2026, 11, 28, 19, 15), real = JSON.parse(readFileSync('tests/fixtures/iceland-2026-12-28.json', 'utf8'));
const drive = (from, to, { weather = real.weather, roads = real.roads, notices = real.notices, alerts = [], at = now, ahead = null } = {}) => {
  const all = ring(weather, roads, notices, at), { legs, reverse } = route(TOWNS.indexOf(from), TOWNS.indexOf(to), KM), mine = all.filter((s) => legs.includes(s.leg)).map(slim), end = TOWNS.indexOf(to);
  return answer(reverse ? mine.reverse() : mine, alerts, { at: AT[end], name: to }, at, ahead);
};
const every = (list, o) => list.map((x) => ({ ...x, ...o })), words = (a) => JSON.stringify(a);
const one = (o) => real.roads.map((r) => (r.IdButur === 912090037 ? { ...r, ...o } : r)); // Skeiðarársandur, between Vík and Höfn
const wind = (dir, gust) => every(real.weather, { VindattAscEng: dir, Vindhvida: gust, Vindhradi: gust / 2 });
const fine = { AstandYfirbord: 'GREIDFAERT', AstandLysingEn: 'Easily passable', AstandVidbotaruppl: null, FrkvAudkenni: null, FrkvLysing: null, FrkvLysingEn: null, AsthungiAudkenni: null, AsthungiLysing: null, AsthungiLysingEn: null };

test('the real evening: road, gusts at Hali (the feed pads "NW "), light and report age', () => {
  const a = drive('Vík', 'Höfn');
  assert.equal(a.head, 'Strong gusts at Hali. Ice, snow or a warning on 11 of 11 sections.');
  assert.deepEqual(a.facts.map((f) => f[1]), ['None listed', '17 m/s', 'Sun has set', 'None', 'Unknown']);
  assert.deepEqual(a.watch[0].slice(0, 2), ['bad', 'Gusts from the bad direction: Hali']);
  assert.match(a.fine.join(' '), /Slippery 8, Slippery\/snowshowers 2, Spots of ice 1.*4 of 11 road reports are over 6 hours old, the oldest 10 hours\./);
});
test('routes: the shorter way round, driven in order, and the whole ring', () => {
  const legs = (a, b) => route(TOWNS.indexOf(a), TOWNS.indexOf(b), KM);
  assert.deepEqual(legs('Vík', 'Höfn'), { legs: [3, 4, 5, 6], reverse: false });
  assert.deepEqual(legs('Höfn', 'Vík'), { legs: [6, 5, 4, 3], reverse: true });
  assert.deepEqual(legs('Reykjavík', 'Akureyri'), { legs: [15, 14, 13, 12, 11], reverse: true });
  assert.equal(legs('Akureyri', 'Akureyri').legs.length, KM.length);
});
test('a closure from any source leads, and "None listed" is never beside it', () => {
  const feed = (o) => [{ IdButur: 912090037, DagsKeyrtUt: '2026-12-28T19:10:00Z', GildirTil: '2026-12-29T19:10:00Z', ...o }];
  const cases = [{ roads: one({ AstandYfirbord: 'LOKAD', AstandLysingEn: 'Closed' }) }, { roads: one({ FrkvLysing: 'Lokun vegna veðurs' }) }, { roads: one({ AstandVidbotaruppl: 'ALLUR_AKSTUR_BANN' }) },
    { roads: [...real.roads, { ...real.roads.find((r) => r.IdButur === 912090037), AstandYfirbord: 'LOKAD' }] }, { notices: feed({ Astand: 'ALLUR_AKSTUR_BANN', LysingEn: 'Closed' }) }, { notices: feed({ Astand: 'X', Lysing: 'Vegurinn er lokaður' }) }];
  for (const [i, c] of cases.entries()) { const a = drive('Vík', 'Höfn', c); assert.match(a.head, /^Closed or impassable: Skeiðarársandur sands\./, `case ${i}`); assert.equal(a.level, 'closed'); assert.equal(a.facts[0][1], '1 closed'); }
  assert.equal(drive('Vík', 'Höfn', { notices: feed({ Astand: 'ALLUR_AKSTUR_BANN', GildirTil: '2026-12-28T10:00:00Z' }) }).level, 'closed', 'the live feed still lists it');
  const old = drive('Vík', 'Höfn', { roads: every(real.roads, { AstandYfirbord: 'LOKAD', AstandLysingEn: 'Closed', DagsSkrad: '2026-12-24T10:00:00Z' }) });
  assert.equal(old.facts[0][1], '11 closed'); assert.match(old.fine.join(' '), /the oldest 4 days/);
});
test('very strong wind is said from any direction', () => {
  const a = drive('Vík', 'Höfn', { weather: wind('S', 40) });
  assert.equal(a.level, 'closed'); assert.match(a.head, /Very strong wind at/); assert.doesNotMatch(words(a), /no gusts of/);
  assert.match(drive('Vík', 'Höfn', { weather: wind('NNW', 14.7) }).head, /Strong gusts at .*Hali|and \d more/, 'shown as 15, so judged as 15');
  assert.match(drive('Selfoss', 'Vík', { weather: wind('E  ', 16) }).head, /Strong gusts at Heimaland, Hvammur, Steinar and 3 more\./);
});
test('worst first: a common good state never stands over a rare bad one', () => {
  const good = every(real.roads, fine), swap = (o) => good.map((r) => (r.IdButur === 912090037 ? { ...r, ...o } : r)), calm = { roads: good, weather: wind('S', 3), notices: [] };
  assert.equal(drive('Vík', 'Höfn', calm).level, 'none', 'the best day has no good colour'); assert.match(drive('Vík', 'Höfn', calm).head, /^The road agency says "Easily passable", oldest report 10 hours old\. Check the official map before you go\.$/);
  const beside = wind('S', 3).map((w) => (w.Nafn === 'Skaftafellsá' ? { ...w, Vindhvida: 45 } : w)), blow = drive('Skaftafell', 'Höfn', { ...calm, weather: beside });
  assert.equal(blow.level, 'closed', 'the meter of a gust spot counts though the feed ties it to the section before'); assert.equal(blow.facts[1][1], '45 m/s'); assert.match(blow.head, /^Very strong wind at Skaftafellsá/);
  for (const [w, r] of [['Slippery/Blizzard', /^Slippery\/Blizzard: Skei/], ['Easily passable/Storm', /^Easily passable\/Storm: Skei/], ['Heavy snow', /^Heavy snow: Skei/]]) assert.match(drive('Vík', 'Höfn', { ...calm, roads: swap({ AstandLysingEn: w, AstandYfirbord: 'X' }) }).head, r);
  assert.equal(drive('Vík', 'Höfn', { ...calm, alerts: [{ title: 'A', color: 'Orange', from: null, to: null, on: [0] }] }).level, 'closed', 'orange is severe');
  assert.match(drive('Vík', 'Höfn', { ...calm, weather: real.weather.filter((w) => w.Nafn === 'Eldhraun') }).facts[1][2], /Only 1 of 11 sections measured/);
  const sheet = drive('Vík', 'Höfn', { ...calm, roads: swap({ AstandYfirbord: 'FLUGHALT', AstandLysingEn: 'Extremely slippery' }) });
  assert.match(sheet.head, /^Extremely slippery: Skeiðarársandur sands\. Ice, snow or a warning on 1 of 11/); assert.match(sheet.watch[0][1], /^Extremely slippery/);
  assert.match(drive('Vík', 'Höfn', { ...calm, weather: wind('S', 40) }).head, /^Very strong wind/);
  assert.match(drive('Vík', 'Höfn', { ...calm, roads: swap({ AstandYfirbord: 'FLUGHALT', AstandLysingEn: null, AstandLysing: 'Flughált' }) }).head, /^Extremely slippery/);
  const four = drive('Vík', 'Höfn', { ...calm, weather: wind('S', 40), roads: swap({ AstandYfirbord: 'LOKAD' }), alerts: ['A', 'B', 'C', 'D'].map((title) => ({ title, color: 'Orange', from: null, to: null, on: [0] })) });
  assert.match(four.head, /Closed.*Orange warning: D.*Very strong wind/, 'nothing pushes the wind out');
  const red = drive('Vík', 'Höfn', { ...calm, alerts: [{ title: 'Hurricane', color: 'Red', text: 'x', from: null, to: null, on: [0] }] });
  assert.equal(red.level, 'closed'); assert.match(red.head, /^Red warning: Hurricane\./); assert.doesNotMatch(words(red), /NaN|undefined/);
  const note = (LysingEn) => drive('Vík', 'Höfn', { ...calm, notices: [{ IdButur: 912090037, Astand: 'NEW', LysingEn, DagsKeyrtUt: '2026-12-28T19:10:00Z' }] });
  assert.equal(note('Road blocked by avalanche').level, 'closed'); assert.equal(note('Something new').level, 'care', 'an unknown notice takes the good colour away');
  assert.equal(drive('Vík', 'Höfn', { ...calm, weather: wind(null, 17) }).level, 'care'); assert.match(drive('Vík', 'Höfn', { ...calm, weather: wind('S', 17) }).head, /^Gusts of 17 m\/s at/); assert.match(drive('Vík', 'Höfn', { ...calm, weather: wind(null, 17) }).head, /^Strong gusts at/, 'no direction given: every spot counts');
  for (const LysingEn of ['Road washed out', 'No traffic allowed']) assert.equal(note(LysingEn).level, 'closed');
  const flood = drive('Vík', 'Höfn', { ...calm, notices: [{ IdButur: 912090037, Astand: 'ADRAR', LysingEn: 'Other information', AthsEn: 'Water is flowing over the road', DagsKeyrtUt: '2026-12-28T19:10:00Z' }] });
  assert.match(flood.head, /^Hazard notice: Skeiðarársandur sands\./); assert.deepEqual(flood.watch[0].slice(0, 2), ['bad', 'Notice: Other information: Water is flowing over the road']);
  // reassuring words, tile and colours only when every source answered (four reviews, 2026-12-28)
  const deaf = drive('Vík', 'Höfn', { ...calm, notices: null }); assert.equal(deaf.facts[0][1], 'Unknown'); assert.equal(deaf.head, 'Closure notices not loading.');
  assert.ok(ring(wind('S', 3), good, null, now).every((x) => x.level === 'none'), 'no green section or map line without the closure notices');
  for (const o of [{ weather: null }, { notices: null }, { alerts: null }, { roads: good.slice(5) }]) assert.match(words(drive('Akureyri', 'Akureyri', { ...calm, ...o })), /Unknown|No report in the last day from/);
  for (const o of [calm, { ...calm, alerts: null }, { ...calm, notices: null }]) assert.doesNotMatch(words(drive('Vík', 'Höfn', o)), /No ice|no closure|clear|safe/i, 'no good news in our own words');
  for (const o of [{ weather: null }, { notices: null }, { alerts: null }]) { const a = drive('Vík', 'Höfn', { ...calm, ...o }); assert.equal(a.level, 'none', words(Object.keys(o))); assert.match(a.fine.join(' '), /Not loading right now/); }
  assert.equal(report({ ...real.roads[0], AstandYfirbord: 'HALKA', AstandLysingEn: 'Spots of ice/snowshowers', DagsSkrad: '2026-12-28T10:00:00Z', DagsKeyrtUt: '2026-12-28T19:10:00Z' }, now).words, 'Slippery/snowshowers', 'the Icelandic code wins over milder English');
  assert.equal(flip('Vaðlaheiði tunnel to Akureyri'), 'Akureyri to Vaðlaheiði tunnel'); assert.equal(flip('Vík'), 'Vík');
  assert.match(drive('Vík', 'Reykjavík', { at: Date.UTC(2026, 5, 21, 0, 0) }).facts[2][1], /^0 h \d min left$/, 'the sun of 20 June sets after midnight');
});
test('what did not answer is said, never counted as good', () => {
  const none = drive('Vík', 'Höfn', { weather: null, roads: null, notices: null, alerts: null });
  assert.equal(none.head, 'No road reports are reaching us.'); assert.equal(none.facts.filter((f) => f[1] === 'Unknown').length, 4); assert.equal(none.level, 'none');
  assert.match(none.fine.join(' '), /Not loading right now: wind, official warnings, closure notices/);
  const gap = drive('Vík', 'Höfn', { roads: real.roads.filter((r) => r.IdButur !== 912090037) });
  assert.equal(gap.facts[0][1], '1 silent'); assert.match(gap.head, /No report in the last day from 1\./);
  for (const weather of [every(real.weather, { Dags: '27.12.2026 19:00:00' }), every(real.weather, { Dags: '29.12.2026 19:00:00' }), every(real.weather, { Vindhvida: -999 }), [null]]) assert.equal(drive('Vík', 'Höfn', { weather }).facts[1][1], 'Unknown');
  for (const roads of [every(real.roads, { DagsKeyrtUt: '2026-12-28T10:00:00Z' }), every(real.roads, { ...fine, DagsSkrad: '2026-12-27T10:00:00Z' }), every(real.roads, { DagsSkrad: null }), [null]]) assert.equal(drive('Vík', 'Höfn', { roads }).facts[0][1], 'Unknown');
});
test('only a plain "Easily passable" with nothing attached gets the good colour', () => {
  const row = { ...real.roads[0], ...fine, DagsSkrad: '2026-12-28T10:00:00Z', DagsKeyrtUt: '2026-12-28T19:10:00Z' };
  assert.equal(report(row, now).level, 'ok');
  for (const o of [{ AstandVidbotaruppl: 'THOKA' }, { FrkvAudkenni: 'X' }, { AstandYfirbord: 'NEW' }, { AstandLysingEn: 'Flooded' }, { AsthungiLysingEn: 'Weight limit' }]) { const r = report({ ...row, ...o }, now); assert.equal(r.level, 'care', words(o)); if (!o.AstandVidbotaruppl && !o.AstandYfirbord) assert.doesNotMatch(r.text, /^Easily passable/); }
  assert.equal(report({ ...row, AstandYfirbord: 'OTHEKKT' }, now).level, 'none');
});
test('two directions: a good one never speaks for the other', () => {
  const pass = (o) => ring(real.weather, real.roads.map((r) => (r.IdButur === 902020037 ? { ...r, ...o } : r.IdButur === 252090037 ? { ...r, ...fine, DagsSkrad: '2026-12-28T18:00:00Z' } : r)), [], now)[2];
  assert.equal(pass({ AstandYfirbord: 'FLUGHALT', AstandLysingEn: 'Extremely slippery' }).level, 'care');
  assert.equal(pass({ AstandYfirbord: 'OTHEKKT', AstandLysingEn: null }).level, 'none'); assert.equal(pass({ AstandYfirbord: 'LOKAD' }).level, 'closed');
});
test('weather warnings: on the drives they cover, dropped when over, never dropped for a missing outline', () => {
  const w = { msgtype: 'Alert', category: ['Met'], event_en: 'Weather Warning: Snow Storm', description_en: 'Blowing snow.', onset: '2026-12-28T23:00:00-00:00', expires: '2026-12-29T17:00:00-00:00', parameter: { Color: ['Yellow'] } };
  const names = (o) => warnings([{ ...w, ...o }], LINES, now)[0]?.on.map((i) => SECTIONS[i].name);
  assert.ok(names({ polygon: ['63.2,-19.3 63.7,-19.3 63.7,-18.7 63.2,-18.7 63.2,-19.3'] }).includes('Reynisfjall, hill above Vík'));
  assert.deepEqual(names({ polygon: ['65.81,-24.11 66.06,-23.86 66.3,-23.27 66.56,-23.1 65.7,-22 65.81,-24.11'] }), [], 'the Westfjords are not on road 1');
  assert.equal(names({ polygon: null }).length, SECTIONS.length); assert.equal(warnings([w, { ...w, expires: '2026-12-28T12:00:00Z' }], LINES, now).length, 1);
  assert.equal(warnings(null, LINES, now), null);
  assert.ok(names({ polygon: ['65.63,-16.42 65.63,-16.30 65.67,-16.30 65.67,-16.42'] }).length >= 1, 'a small area between two bends'); const later = { ...w, event_en: 'Weather Warning: Later', onset: '2026-12-30T19:00:00-00:00', expires: '2026-12-31T19:00:00-00:00' }, active = { ...w, onset: '2026-12-28T17:00:00-00:00' };
  const two = drive('Vík', 'Höfn', { roads: every(real.roads, fine), weather: wind('S', 3), notices: [], alerts: warnings([later, active], LINES, now) });
  assert.equal(two.facts[3][2], 'since Mon 28 Dec 17:00', 'the one in force dates the tile, whatever the order'); assert.match(two.head, /^Yellow warning: Snow Storm, Yellow warning: Later\./); assert.match(two.head, /Later\./);
  assert.equal(warnings([{ ...w, parameter: null, severity: 'Extreme' }], LINES, now)[0].color, 'Red'); assert.deepEqual(warnings([{ ...w, msgtype: 'Cancel' }], LINES, now), []); assert.equal(warnings([{ ...w, category: ['Geo'], event_en: 'Eruption' }], LINES, now).length, 1);
  assert.equal(warnings([{ changed: 'format' }], LINES, now), null); assert.deepEqual(warnings([], LINES, now), []); assert.equal(warnings([{ ...w, expires: '2026-12-28T12:00:00Z' }], LINES, now), null, 'only ended warnings: a stuck feed'); assert.equal(names({ polygon: ['-19.3,63.2 -19.3,63.7 -18.7,63.7'] }).length, SECTIONS.length, 'swapped coordinates are no outline');
  const a = drive('Vík', 'Höfn', { alerts: warnings([w], LINES, now) });
  assert.equal(a.facts[3][1], '1 on this drive'); assert.match(a.watch[1][1], /^Yellow warning: Snow Storm, Mon 28 Dec 23:00 to Tue 29 Dec 17:00$/);
});
test('age: the page says when it was read, and takes old readings down', () => {
  assert.equal(age(now, now).text, 'Read at 19:15 Iceland time, Mon 28 Dec'); assert.match(age(now + 25 * 6e4, now).text, /25 min ago$/); assert.match(age(now + 36e6, now).text, /10 hours ago$/);
  assert.deepEqual([14, 15, 59, 60].map((m) => [age(now + m * 6e4, now).late, age(now + m * 6e4, now).dead]), [[false, false], [true, false], [true, false], [true, true]]);
  const shut = [{ IdButur: 912090037, Astand: 'ALLUR_AKSTUR_BANN', LysingEn: 'Closed', DagsKeyrtUt: '2026-12-28T14:10:00Z' }], calm = { roads: every(real.roads, fine), weather: wind('S', 3) };
  const a = drive('Vík', 'Höfn', { ...calm, notices: shut }); assert.equal(a.level, 'none', 'a notices feed stuck for 5 hours has not answered'); assert.match(a.fine.join(' '), /Not loading right now: closure notices/);
  assert.doesNotMatch(words(drive('Vík', 'Höfn', { ...calm, notices: [] })), /Not loading/, 'an empty list is an answer'); assert.match(drive('Vík', 'Höfn').fine.join(' '), /of 11 sections have no wind reading/);
  assert.equal(drive('Vík', 'Höfn', { weather: every(real.weather, { Dags: '28.12.2026 17:50:00' }) }).facts[1][1], 'Unknown', 'wind from 85 minutes ago is not now');
});
test('the list and the map show what the feeds say', () => {
  const s = ring(real.weather, one({ AstandYfirbord: 'LOKAD', AstandLysingEn: 'Closed' }), real.notices, now), html = rows(s), i = s.findIndex((x) => x.name === 'Skeiðarársandur sands');
  assert.ok(html.includes(`data-i="${i}" data-level="closed"`)); assert.ok(map(s).includes(`data-i="${i}" data-level="closed"`)); assert.match(html, /<em>10 hours old<\/em>/); assert.match(html, /Notice: Road repairs/); assert.match(html, /Animals on the road/);
  assert.deepEqual(s.map((x) => x.level).filter((l) => l === 'ok').length, (html.match(/class="sec" data-i="\d+" data-level="ok"/g) ?? []).length);
  assert.deepEqual(SECTIONS[2].ids, [252090037, 902020037], 'Hellisheiði has two directions'); assert.ok(s.find((x) => x.name === 'Hafnarfjall').wx.some((w) => w.name === 'Hafnarfjall'), 'the station we matched ourselves'); assert.ok(ring(every(real.weather, { IdButur1: null, IdButur2: null }), real.roads, [], now).filter((x) => x.wx.length).length >= 20, 'and the rest of our table');
});
test('a feed an hour behind has stopped, and reports over a day old are gone', () => {
  const at = (min) => new Date(now - min * 6e4).toISOString(), calm = { roads: every(real.roads, { ...fine, DagsSkrad: at(60) }), notices: [], weather: wind('S', 3) };
  for (const [min, fact] of [[50, 'None listed'], [70, 'Unknown']]) assert.equal(drive('Vík', 'Höfn', { ...calm, roads: every(calm.roads, { DagsKeyrtUt: at(min) }) }).facts[0][1], fact, `roads ${min}`);
  for (const [min, level] of [[50, 'closed'], [70, 'none']]) assert.equal(drive('Vík', 'Höfn', { ...calm, notices: [{ IdButur: 912090037, LysingEn: 'Closed', DagsKeyrtUt: at(min) }] }).level, level, `notices ${min}`);
  for (const [h, fact] of [[23, 'None listed'], [25, 'Unknown']]) assert.equal(drive('Vík', 'Höfn', { ...calm, roads: every(calm.roads, { DagsSkrad: at(h * 60) }) }).facts[0][1], fact, `report ${h} h`);
  const icy = (h) => drive('Vík', 'Höfn', { ...calm, roads: every(calm.roads, { AstandYfirbord: 'FLUGHALT', AstandLysingEn: 'Extremely slippery', DagsSkrad: at(h * 60) }) });
  assert.match(icy(25).head, /^Extremely slippery/, 'bad news outlives a day'); assert.equal(icy(25).facts[0][1], 'Unknown', 'but it is no report of today'); assert.match(drive('Vík', 'Höfn', { ...calm, roads: calm.roads.map((r) => (r.IdButur === 912090037 ? { ...r, AstandYfirbord: 'HALKA', AstandLysingEn: 'Slippery', DagsSkrad: at(3600) } : r)) }).head, /No report in the last day from 1\./); assert.match(icy(60).fine.join(' '), /the oldest 2 days/); assert.equal(icy(80).facts[0][1], 'Unknown');
  assert.match(drive('Vík', 'Höfn', { ...calm, roads: every(calm.roads, { FrkvLysingEn: 'No travel weather' }) }).head, /^Hazard notice/); assert.match(drive('Vík', 'Höfn', { ...calm, roads: every(calm.roads, { AsthungiLysingEn: 'Axle load limited, flooding on road' }) }).head, /^Hazard notice/); assert.match(drive('Vík', 'Höfn', { ...calm, weather: wind('S', 20) }).head, /^Very strong wind/); assert.doesNotMatch(drive('Vík', 'Höfn', { ...calm, weather: wind('S', 19) }).head, /Very strong/);
  assert.equal(drive('Vík', 'Höfn', { ...calm, weather: every(real.weather, { Vindhvida: 0, Vindhradi: 28 }) }).facts[1][1], '28 m/s', 'the mean wind counts when the gust is empty');
  const lost = wind('S', 3).map((w) => (w.Nafn === 'Skaftafellsá' ? { ...w, Vindhvida: 45, VindattAscEng: null } : w)); assert.match(drive('Skaftafell', 'Höfn', { ...calm, weather: lost }).head, /^Very strong wind/);
  assert.equal(report({ ...real.roads[0], AstandYfirbord: 'HALKA', AstandLysingEn: 'Extremely slippery', DagsSkrad: at(9), DagsKeyrtUt: at(1) }, now).words, 'Extremely slippery');
});
const xml = (value, { issued = '2026-12-28 15:00:00', hours = 63, ids = AHEAD } = {}) => ids.map((p) => `<station id="${p.id}"  valid="1"><name>x</name><atime>${issued}</atime><err></err>${Array.from({ length: hours }, (_, i) => { const [f, d] = value(p, i); return `<forecast><ftime>${new Date(Date.UTC(2026, 11, 28, 18 + 3 * i)).toISOString().slice(0, 19).replace('T', ' ')}</ftime><F>${f}</F><D>${d}</D></forecast>`; }).join('')}</station>`).join('');
test('forecast: the strongest wind of the next 48 hours on this drive, gust spots by direction, never good news', () => {
  const blow = forecast(xml((p, i) => (p.name === 'Hvalnes' && i === 9 ? [16, 'N'] : p.name === 'Hvalnes' && i === 30 ? [40, 'N'] : p.name === 'Kvísker' && i === 4 ? [12, 'E'] : [4, 'S'])), now);
  const a = drive('Höfn', 'Djúpivogur', { ahead: blow }), b = drive('Vík', 'Höfn', { ahead: blow });
  assert.deepEqual(a.facts[4].slice(1), ['16 m/s N, Tue 29 Dec 21:00', '36 mph average at Hvalnes. Gusts run higher. Issued Mon 28 Dec 15:00.'], 'day 4 is outside the window'); for (const spot of AHEAD.find((p) => p.name === 'Hvalnes').spots.filter((x) => x.dirs.includes('N'))) assert.ok(a.watch.some((w) => w[1] === `Forecast wind from the bad direction: ${spot.name}`), spot.name);
  assert.equal(b.facts[4][1], '12 m/s E, Tue 29 Dec 06:00', 'another drive, another place'); assert.ok(!words(b.watch).includes('Forecast wind'), 'east is not a bad direction at Kvísker');
  assert.match(a.head, /Forecast: 16 m\/s average wind at Hvalnes, Tue 29 Dec 21:00\./); assert.equal(drive('Vík', 'Höfn', { roads: every(real.roads, fine), weather: wind('S', 3), notices: [], ahead: blow }).level, 'none'); assert.equal(drive('Höfn', 'Djúpivogur', { roads: every(real.roads, fine), weather: wind('S', 3), notices: [], ahead: blow }).level, 'care');
  const still = drive('Vík', 'Höfn', { ahead: forecast(xml(() => [2, 'S']), now) }); assert.doesNotMatch(words([still.facts[4], still.head]), /calm|quiet|light|low/i);
  assert.equal(forecast(xml((p, i) => [i === 0 ? 30 : 5, 'S']), now + 1.75 * 36e5)[0].top[1], 5, 'an hour gone by is not ahead');
  for (const bad of [null, '', '<html>down</html>', xml(() => [5, 'S'], { issued: '2026-12-27 15:00:00' }), xml(() => [5, 'S'], { hours: 5 }), xml(() => ['', 'S']), xml(() => [-9, 'S'])]) assert.equal(forecast(bad, now), null);
  { const all = AHEAD.filter((p) => [3, 4, 5, 6].includes(p.leg)).length, a5 = drive('Vík', 'Höfn', { ahead: forecast(xml(() => [5, 'S'], { ids: AHEAD.filter((p) => p.name !== 'Kvísker') }), now) }).facts[4][2]; assert.match(a5, new RegExp(`Only ${all - 1} of ${all} places have a full forecast`)); }
  const torn = drive('Höfn', 'Djúpivogur', { ahead: forecast(xml((p, i) => [p.name === 'Hvalnes' ? (i === 6 ? '' : i === 9 ? 33 : 5) : 5, 'N']), now) }); assert.match(torn.head, /33 m\/s average wind at Hvalnes/, 'a hole never hides a storm we know of'); assert.match(torn.facts[4][2], /full forecast/);
  const only = drive('Reykjavík', 'Borgarnes', { ahead: forecast(xml((p) => [p.name === 'Blikdalsá' ? 12 : 4, 'E']), now) }); assert.match(only.head, /Forecast: 12 m\/s average wind from the bad direction at Blikdalsá/, 'its own meter speaks, and the headline says why it is amber');
  const hole = (f) => forecast(xml((p, i) => [p.name === 'Kvísker' && i === 6 ? '' : f, 'S']), now).find((p) => p.name === 'Kvísker'); assert.deepEqual([hole(5).top, hole(5).whole], [null, false], 'one missing step could hide the worst hour'); assert.deepEqual([hole(14.6).top[1], hole(14.6).whole], [15, false], 'strong hours we know of stay, marked not whole');
  assert.match(drive('Vík', 'Höfn', { ahead: forecast(xml(() => [14.6, 'S']), now) }).head, /Forecast: 15 m/, 'the limit judges the number the reader sees');
  const north = forecast(xml(() => [12, 'N']), now), flagged = (a, b) => drive(a, b, { ahead: north }).watch.filter((w) => w[1].startsWith('Forecast wind')).map((w) => w[1].split(': ')[1]);
  assert.ok(flagged('Djúpivogur', 'Egilsstaðir').includes('Urðarteigur'), 'its forecast point is on the leg before'); assert.ok(!flagged('Höfn', 'Djúpivogur').includes('Urðarteigur'), 'this drive never reaches it');
  assert.equal(new Set(AHEAD.flatMap((p) => p.spots.map((s) => s.name))).size, 32);
  assert.deepEqual([...new Set(AHEAD.map((p) => p.leg))].length, KM.length, 'every leg has a point'); assert.ok(AHEAD.find((p) => p.name === 'Hvalnes').spots.length);
});
test('sun times and the light left, against the almanac', () => {
  assert.deepEqual(sun(AT[0], now), ['11:23', '15:36']); // Reykjavík, 28 Dec
  const light = (h, m) => drive('Vík', 'Höfn', { at: Date.UTC(2026, 11, 28, h, m), roads: null, weather: null }).facts[2][1];
  assert.equal(light(8, 0), 'Sun up 10:58'); assert.match(light(13, 0), /^2 h \d+ min left$/); assert.equal(light(16, 0), 'Sun has set');
});
test('every section, spot and picture is tied to the feed, and feed words cannot become markup', () => {
  const ids = new Set(real.roads.map((r) => r.IdButur)), all = SECTIONS.flatMap((s) => s.ids);
  assert.ok(all.every((i) => ids.has(i))); assert.equal(new Set(all).size, all.length); assert.ok(SPOTS.every((p) => all.includes(p.id))); assert.ok(Object.keys(CAMS).every((i) => all.includes(+i)));
  assert.equal(LINES.length, SECTIONS.length); assert.ok(LINES.every((l) => l.length > 1 && l.flat().every(Number.isFinite)));
  const x = '<img src=x onerror=alert(1)>', bad = ring(every(real.weather, { Nafn: x }), every(real.roads, { AstandLysingEn: x, AstandYfirbord: x }), every(real.notices, { LysingEn: x, AthsEn: x }), now);
  const html = rows(bad) + map(bad) + [card, watch].map((f) => f(answer(bad.map(slim), [{ title: x, color: x, text: x, from: now, to: now, on: [0] }], { at: AT[0], name: x }, now, [{ leg: 0, name: x, near: [x], issued: now, whole: true, top: [now, 9, 'N'], bad: [[now, 9, 'N', bad[0].spots[0]?.name ?? x]] }]))).join('');
  assert.ok(!html.includes('<img src=x')); assert.ok(html.includes('&#60;img'));
});
test('the function fills the built page, passes on listed pictures only, and keeps the honest fallback when feeds are down', async () => {
  // .js outside a package with "type": read as a module from its text, with the shared files' real addresses
  const code = readFileSync('../functions/iceland-ring-road/[[path]].js', 'utf8').replace(/'\.\.\/\.\.\/site\/src\/lib\/([a-z-]+\.mjs)'/g, (m, f) => JSON.stringify(new URL(`../src/lib/${f}`, import.meta.url).href));
  const { onRequest } = await import('data:text/javascript,' + encodeURIComponent(code)), saved = globalThis.fetch, asked = [], html = readFileSync('dist/iceland-ring-road/index.html', 'utf8');
  let filled = {}, live;
  // HTMLRewriter exists only at Cloudflare: this stand-in records which slots are filled
  globalThis.HTMLRewriter = class { on(sel, h) { h.element({ setInnerContent: (v) => { filled[sel] = v; }, setAttribute: (k, v) => { live = v; } }); return this; } transform(r) { return r; } };
  try {
    const go = (p, headers) => onRequest({ request: new Request('https://godsatlas.com/iceland-ring-road/' + p, { headers }), next: () => new Response('next'), env: { ASSETS: { fetch: async (r) => new Response(html, { status: r.headers.get('If-None-Match') ? 500 : 200, headers: { ETag: 'x' } }) } } });
    globalThis.fetch = async (u) => { asked.push(String(u)); return new Response('x', { headers: { 'content-type': 'image/jpeg' } }); };
    assert.equal((await go('cam/hellisheidi_1.jpg')).headers.get('content-type'), 'image/jpeg');
    for (const p of ['cam/other_1.jpg', 'cam/..%2fx.jpg', 'x/cam/hellisheidi_1.jpg', 'cam/hellisheidi_1.jpg/x']) assert.equal(await (await go(p)).text(), 'next', p);
    assert.deepEqual(asked, ['https://www.vegagerdin.is/vgdata/vefmyndavelar/hellisheidi_1.jpg']);
    const t = new Date().toISOString(), dags = `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)} ${t.slice(11, 19)}`;
    globalThis.fetch = async (u) => (/xmlweather/.test(u) ? new Response(xml(() => [5, 'S'])) : Response.json(/faerd2017/.test(u) ? every(real.roads, { DagsSkrad: t, DagsKeyrtUt: t }) : /punktar/.test(u) ? every(real.notices, { DagsKeyrtUt: t, GildirTil: null, LysingEn: '</script>x' }) : /vedur2014/.test(u) ? every(real.weather, { Dags: dags }) : []));
    const res = await go('', { 'If-None-Match': 'x' });
    assert.deepEqual([res.status, res.headers.get('ETag'), live], [200, null, 'yes']);
    assert.deepEqual(Object.keys(filled).sort(), ['#asof', '#card', '#data', '#legs', '#map', '#watch']);
    for (const id of Object.keys(filled)) assert.ok(html.includes(`id="${id.slice(1)}"`), id);
    assert.ok(!filled['#data'].includes('<')); assert.ok(JSON.parse(filled['#data']).sections.some((s) => s.notes.some((n) => n[0].startsWith('</script>x'))), 'the notices feed is used'); assert.equal(res.headers.get('Cache-Control'), 'no-store'); assert.ok('ahead' in JSON.parse(filled['#data'])); assert.equal(JSON.parse(filled['#data']).sections.length, SECTIONS.length); assert.match(filled['#card'], /sections/);
    for (const down of [async () => { throw new Error('down'); }, async () => Response.json({ changed: 'shape' }), async () => Response.json([{ IdButur: 1 }, 5, null])]) { filled = {}; globalThis.fetch = down; await go(''); assert.deepEqual([filled, live], [{}, 'no']); }
    filled = {}; globalThis.fetch = async (u) => { if (!/vedur\.is/.test(u)) throw new Error('down'); return Response.json([{ msgtype: 'Alert', category: ['Met'], event_en: 'Weather Warning: Hurricane', expires: new Date(Date.now() + 36e5).toISOString(), parameter: { Color: ['Red'] } }]); };
    await go(''); assert.equal(live, 'yes'); assert.match(filled['#card'], /No road reports are reaching us\. Red warning: Hurricane/);
  } finally { globalThis.fetch = saved; delete globalThis.HTMLRewriter; }
  assert.match(html, /No current readings: the Icelandic road agency(&#39;|')s data is not reaching us/); assert.match(html, /This is not a green light/);
  const script = readFileSync('dist' + /src="(\/_astro\/[^"]+\.js)"/.exec(html)[1], 'utf8'); assert.match(script, /too old to use/); assert.match(script, /\.dead/); assert.match(html, /board\[data-old\]/, 'the page takes old readings down');
});
