// Batch 15 (01-01): fourteen leftovers a visitor would complain about. Each rule runs on the engine's own text, as built on 01-01, or on the engine's own function.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as ours from '../../ops/deploy/rebrand-dist.mjs';
import { FIRES_FILE, firesAtOnce } from '../../ops/deploy/visitor-limit.mjs';
const { rebrand } = ours, root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replaceAll('\r\n', '\n'), gev = (p) => read('gev/src/' + p);

// the engine's server file from memory, its imports made absolute
const load = (code) => import('data:text/javascript,' + encodeURIComponent(code.replace(/from '(\.[^']+)'/g, (_, p) => `from '${new URL(p, new URL('gev/' + FIRES_FILE, root))}'`)).replaceAll("'", '%27'));

test('fires: a list of 30 to 40 minutes goes out at once with its true age, an older one never before NASA was asked, and a source that is down stays visible', async (t) => {
  const source = read('gev/' + FIRES_FILE), MIN = 60_000, t0 = Date.UTC(2026, 0, 2, 12), home = process.cwd(), dir = mkdtempSync(join(tmpdir(), 'fires-')), key = process.env.FIRMS_MAP_KEY;
  let now = t0; t.mock.method(Date, 'now', () => now); t.mock.method(console, 'warn', () => {}); process.env.FIRMS_MAP_KEY = 'fixture';
  let answer, asked = 0; const csv = () => new Response('latitude,longitude,acq_date,acq_time,confidence,frp\n1,2,2026-01-02,1159,n,4');
  t.mock.method(globalThis, 'fetch', () => { asked++; return answer(); });
  // one server with a list of t0; then a request at a given age, NASA silent, down or well
  const visit = async (code, age, nasa) => {
    mkdirSync(join(dir, String(++visit.n))); process.chdir(join(dir, String(visit.n))); let route;
    (await load(code)).firmsProxy().configureServer({ middlewares: { use: (_, h) => { route = h; } } });
    const ask = () => new Promise((done) => { let status; const res = { headersSent: false, writeHead: (s) => { status = s; }, end: (b) => done({ status, ...JSON.parse(String(b)) }) }; route({ url: '/', headers: {} }, res); });
    now = t0; answer = async () => csv(); await ask(); asked = 0;
    now = t0 + age; let letGo; answer = nasa === 'down' ? async () => { throw new TypeError('fetch failed'); } : () => new Promise((r) => { letGo = () => r(csv()); });
    const first = ask(), early = await Promise.race([first, new Promise((r) => setTimeout(r, 150, 'waits'))]);
    return { early, ask, finish: async () => { for (let i = 0; i < 40; i++) { letGo?.(); await new Promise((r) => setTimeout(r, 5)); } return first; } };
  }; visit.n = 0;
  try {
    const engine = await visit(source, 35 * MIN); assert.equal(engine.early, 'waits', 'the engine'); await engine.finish();
    const mine = firesAtOnce(source), soon = await visit(mine, 35 * MIN);
    assert.deepEqual([soon.early.stale, soon.early.fetchedAt, soon.early.count], [true, t0, 3], 'at once, marked old, dated when NASA was read');
    await soon.finish(); assert.equal(asked, 3, 'the three satellites were asked meanwhile, once');
    const next = await soon.ask(); assert.deepEqual([next.stale, next.fetchedAt], [false, t0 + 35 * MIN], 'the next look has the new list');
    assert.equal((await visit(mine, 29 * MIN)).early.stale, false, 'under 30 minutes: as the engine');
    assert.equal((await visit(mine, 40 * MIN - 1)).early.stale, true);
    const old = await visit(mine, 40 * MIN); assert.equal(old.early, 'waits', '40 minutes is the most'); assert.equal((await old.finish()).stale, false);
    for (const age of [35, 300]) { const down = (await visit(mine, age * MIN, 'down')).early; assert.deepEqual([down.status, down.stale, down.fetchedAt], [200, true, t0], `NASA down, ${age} minutes: old and dated, as the engine`); }
  } finally { process.chdir(home); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); if (key === undefined) delete process.env.FIRMS_MAP_KEY; else process.env.FIRMS_MAP_KEY = key; }
  // 40 = 30 on the server and 10 on the screen: how long the engine itself says LIVE
  assert.match(source, /const TTL_MS = 30 \* 60_000;/); assert.match(gev('layers/firms/policy.js'), /REFRESH_INTERVAL_MS = 600_000;/);
  assert.match(gev('layers/firms/ingestion.js'), /layerState\._lastUpdate = Number\.isFinite\(payload\?\.fetchedAt\)/, 'the row counts from that date');
  assert.throws(() => firesAtOnce(firesAtOnce(source)), /not as we know it/);
  for (const [a, b] of [['30 * 60_000', '60 * 60_000'], ['await pending', 'await inflight'], ['sendPayload(entry, true)', 'sendPayload(entry)']]) assert.throws(() => firesAtOnce(source.replace(a, b)), /not as we know it/, a);
  assert.match(read('ops/deploy/visitor-limit.mjs'), /\[FIRES_FILE, firesAtOnce\]\]\) \{/, 'the image build does it');
});

test('the list of suggestions leaves the map 1.5 seconds after Enter and is back when the run ends', () => {
  assert.equal(ours.SEARCH_LIST_ASIDE, '#gev-omnibar:has(input[aria-busy=true]) .omnibar-results{visibility:hidden;transition:visibility 0s 1.5s}');
  const vue = gev('ui/views/panels/Omnibar.vue');
  assert.match(vue, /id="gev-omnibar-input"[\s\S]{0,900}?:aria-busy="String\(busy\)"/); assert.match(vue, /<p id="omnibar-error"/); assert.match(vue, /class="omnibar-results"/);
  assert.match(vue, /\} finally \{\n\s+if \(current === generation\) \{\n\s+busy\.value = false;/, 'also after an error');
  assert.match(vue, /function onInput[\s\S]{0,400}?busy\.value = false;/, 'and as soon as one types again');
});

// the engine's own pieces as built: the record of a vehicle, its route label, the title of its bubble
const LABEL = 'function cI(e,t){if(!t||typeof(e==null?void 0:e.routeLabel)!=`function`)return t;let n=e.routeLabel(t);return typeof n==`string`&&n?n:t}';
const RECORD = 'return{id:c.label||c.id||s.key,label:c.label||null,routeId:c.routeId||null,mode:s.mode||null,routeType:s.routeType??null,lat:c.lat,lon:c.lon,speedMps:i(c.speedMps),courseDeg:i(s.courseDeg??c.bearing),status:c.status||null,occupancy:c.occupancy||null,key:s.key,route:c.routeId&&l?cI(l,c.routeId):c.routeId||null,operator:(l==null?void 0:l.name)||null,place:(l==null?void 0:l.region)||null}';
const BUBBLE = 'let c=`${Fan[n]||Fan.unknown} ${t.routeId?o(`Route {route}`,{route:cI(e,t.routeId)}):o(`Vehicle {vehicle}`,{vehicle:t.label||t.id})}`,l=[`${Ssn(n,e,o)} · ${e.name} · ${e.region}`];return c.slice(2)';

test('one rule for the name of a vehicle in every city: its line where we know it, else a number one can read on it, else what it is; card and bubble agree', async () => {
  const { getTransitFeed, TRANSIT_ENABLED_FEEDS } = await import('../../gev/src/data/transitFeeds.js'), { listTitle, recordKey, searchEntities } = await import('../../gev/src/data/entityContext.js'), { transitModeWord } = await import('../../gev/src/layers/transit/policy.js');
  const t = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
  const record = (way, feed, id, label, routeId, mode) => new Function('c', 's', 'l', 'i', `${way(LABEL)};${way(RECORD)}`)({ id, label, routeId, lat: 1, lon: 1 }, { key: `${feed.id}:${id}`, mode }, feed, () => null);
  const bubble = (way, feed, id, label, routeId, mode) => new Function('e', 't', 'n', 'o', 'Fan', 'Ssn', `${way(LABEL)};${way(BUBBLE)}`)(feed, { id, label, routeId }, mode, t, { unknown: 'X' }, transitModeWord);
  const both = (way, feedId, ...v) => { const feed = getTransitFeed(feedId) ?? { id: feedId, name: 'x', region: 'Some town' }; return [listTitle('transit', record(way, feed, ...v)).title, bubble(way, feed, ...v)]; };
  const as = (s) => s;
  assert.deepEqual(both(as, 'mbta', 'B-548D792B', '0733', 'Blue', 'subway'), ['0733', 'Route Blue'], 'the engine');
  assert.deepEqual(both(as, 'entur-norway', 'OST:Vehicle:254_NO1601', null, null, 'bus'), ['Norway', 'Vehicle OST:Vehicle:254_NO1601'], 'the engine');
  for (const [feed, id, label, route, mode, card, map] of [
    // right today, and stays: Boston, Helsinki, Bergen
    ['mbta', 'B-548D792B', '0733', 'Blue', 'subway', 'Blue', 'Route Blue'], ['mbta', 'y1250', '1250', '39', 'bus', '39', 'Route 39'], ['mbta', 'G-1', '3868-3703', 'Green-B', 'tram', 'Green-B', 'Route Green-B'], ['mbta', 'G-1', '3868-3703', null, 'tram', '3868-3703', 'Vehicle 3868-3703'],
    ['hsl-helsinki', '40/104', null, '1004', 'tram', '4', 'Route 4'], ['hsl-helsinki', '18/423', null, null, 'bus', '18/423', 'Vehicle 18/423'], ['hsl-helsinki', '22/1200', null, null, 'bus', '22/1200', 'Vehicle 22/1200'], ['entur-norway', 'SKY:Vehicle:1201', null, 'SKY:Line:4', 'bus', '4', 'Route 4'],
    // no line, no readable number
    ['entur-norway', 'VYX:VehicleRef:5361562', null, null, 'bus', 'Bus', 'Bus'], ['entur-norway', 'OST:Vehicle:254_NO1601', null, null, 'bus', 'Bus', 'Bus'], ['entur-norway', '3610200356', null, 'BRA:Line:4_6200', 'bus', 'Bus', 'Bus'], ['entur-norway', 'AKT:Vehicle:1201', null, null, 'bus', '1201', 'Vehicle 1201'],
    ['smtr-rio-onibus', 'A48001', null, null, 'bus', 'A48001', 'Vehicle A48001'],
    ['hsl-helsinki', 'x:y', null, null, 'cable_tram', 'Cable tram', 'Cable car'], ['zditm-szczecin', '3610200356', null, null, 'unknown', 'Vehicle', 'Transit vehicle'], ['zditm-szczecin', '3610200356', null, null, null, 'Vehicle', 'Transit vehicle'],
    ['ztm-warszawa', '3610200356', '7', null, 'tram', '7', 'Vehicle 7'], ['ztm-warszawa', '8', '3610200356', null, 'tram', '8', 'Vehicle 8'],
    // never a number we do not know to be the line
    ['ovapi-nl', '2027-01-01:CXX:U065:7063', '9654', '167197', 'bus', '9654', 'Vehicle 9654'], ['king-county-metro', '402', null, '100340', 'tram', '402', 'Vehicle 402'], ['ctp-cluj', '246', '246', '15', 'bus', '246', 'Route 15'], ['mbta', 'y1', '1251', '749', 'bus', '1251', 'Route 749'], ['yrt-york', '1', '1252', '9101', 'bus', '1252', 'Route 9101'], ['hsl-helsinki', '40/447', null, '100HF', 'bus', '40/447', 'Route 100HF'],
  ]) assert.deepEqual(both(rebrand, feed, id, label, route, mode), [card, map], `${feed} ${id} ${route}`);
  // the code is the line there, and its feed says so or translates it
  for (const [feed, route, line] of [['ttc-toronto', '501', '501'], ['yrt-york', '105', '105'], ['yrt-york', '601', 'Viva Blue'], ['ets-edmonton', '120', '120'], ['ets-edmonton', '005', '5'], ['mpm-toulon', '70', '70'], ['tbm-bordeaux', '24', '24'], ['tbm-bordeaux', '59', 'A'], ['septa-philadelphia', 'T1', 'T1'], ['gtt-torino', '10NU', '10N'], ['hsr-hamilton', '5783', '5']]) assert.equal(both(rebrand, feed, '1', '1234', route, 'bus')[0], line, feed);
  for (const id of /\^\(([^)]*)\)\$\/\.test\(feed\?\.id\)/.exec(String(ours.knownLine))[1].split('|')) assert.ok(TRANSIT_ENABLED_FEEDS.some((f) => f.id === id), id);
  // only what is shown changes: what a pick and a follow use is as before, and "bus" in the search is still the layer
  const was = record(as, getTransitFeed('entur-norway'), '3610200356', null, null, 'bus'), is = record(rebrand, getTransitFeed('entur-norway'), '3610200356', null, null, 'bus');
  assert.deepEqual([is.id, is.key, recordKey('transit', is)], [was.id, was.key, recordKey('transit', was)]);
  const layer = { id: 'transit', name: 'Transit', enabled: true, module: { getAnalystRecords: () => [is] } }, manager = { layers: new Map([['transit', layer]]), getAll: () => [layer] };
  assert.equal(searchEntities(manager, 'bus').length, 0); assert.equal(searchEntities(manager, '36102').length, 1, 'the search was really asked');
});

test('a tapped animal keeps the height one has; one whose place is blurred is still shown from 60 km', () => {
  const built = '(i=t.focus).requestWorldFocus.call(i,{kind:o.obscured?`sighting-area`:`sighting`,id:o.stableId,label:1})', sent = (code, obscured) => { let got; new Function('t', 'o', 'i', code)({ focus: { requestWorldFocus: (target) => { got = target; } } }, { obscured, stableId: 'a' }); return [got.kind, got.keepView]; };
  assert.deepEqual(sent(built, false), ['sighting', undefined], 'the engine');
  assert.deepEqual([sent(rebrand(built), false), sent(rebrand(built), true)], [['sighting', true], ['sighting-area', false]]);
  assert.match(gev('worldFocus.js'), /target\.keepView &&\n\s+flyKeepingView\(/);
});

test('the words on a plane\'s card stand on a plate no wider than the word, through which the plane shows', () => {
  const [, plate] = /^\.aircraft-hero__value\{justify-self:start;max-width:100%;padding:0 4px;background:#000([0-9a-f]);border-radius:3px\}$/.exec(ours.HERO_WORDS), a = parseInt(plate, 16) / 15;
  assert.ok(a <= 0.5, 'hides the plane');
  const lum = (v) => ((v / 255 + 0.055) / 1.055) ** 2.4; assert.ok(1.05 / (lum(200 * (1 - a)) + 0.05) >= 4.5, 'white on a plane drawn in light grey (200)');
  assert.match(gev('ui/styles/entity-card.css'), /\.aircraft-hero__callout \{[^}]*display: grid;/, 'justify-self needs it');
});

test('Privacy and Contact stand beside Close, one above the other: above the credit line of a short phone and left of a followed plane', () => {
  const [, top, side, gap] = /body\.mobile-shell #ga-links\{inset:(\d+)px auto auto;inset-inline:(\d+)px auto;flex-direction:column;align-items:flex-start;gap:(\d+)px;/.exec(ours.PRIVACY_CSS).map(Number);
  assert.ok(top + 88 + gap <= 171, 'the credit line of a phone 667 high (measured 01-01)'); assert.ok(top >= 57, 'under the logo'); assert.ok(side >= 56, 'beside Close, which ends at 56');
  assert.ok(side + 105 <= 375 / 2 - 15, 'Confidentialité is 105 px wide, a plane 30');
  assert.match(ours.PRIVACY_CSS, /@media \(max-height:500px\)\{body\.mobile-shell #ga-links\{top:4px;left:auto;right:112px;flex-direction:row\}\}/);
});

// the engine's own withEntities, as built
const WITH = 'let CB=/^[a-z]{2,3}\\d{1,4}$/i,Ry=(s)=>s.toLowerCase(),rIe=(s)=>s===`Ramstein Air Base`;const n=(e)=>e.title;function u(e,t,r){if(!r||t.length<2||t.startsWith(`>`))return e;let i=CB.test(t.replace(/\\s+/g,``)),a=r(t.replace(/\\s+/g,i?``:` `),{limit:i?5:3}).map(e=>{var r;let i=n(e),a=((r=e.identity)==null?void 0:r.layerId)===`military-installations`,o=i.toLowerCase()===t.toLowerCase()||a&&Ry(i)===Ry(t);return{key:`entity:${e.key}`,kind:`entity`,icon:e.icon,identity:e.identity,exact:o,label:i,hint:e.layerName}}).map(e=>i&&!e.exact?{...e,loose:!0}:e);if(!a.length)return e;let o=e.findIndex(e=>e.kind===`place`),s=a.filter(e=>e.exact),c=s.filter(e=>{var t;return((t=e.identity)==null?void 0:t.layerId)===`military-installations`&&rIe(e.label)}),l=i?a:o===-1?s:c,u=[...i||o===-1?[]:s.filter(e=>!l.includes(e)),...a.filter(e=>!l.includes(e)&&!s.includes(e))],d=e.findIndex(e=>e.kind===`ask`),f=o===-1?d===-1?e.length:d:o+1;return[...l,...e.slice(0,f),...u,...e.slice(f)]}return u';
test('tiangong leads to the station, not to a village; with Satellites off a row switches them on and follows it; ISS as before', () => {
  const sky = ['ISS (ZARYA)', 'CSS (TIANHE)', 'CSS (WENTIAN)'].map((title) => ({ key: title, title, identity: { layerId: 'satellites' } }));
  const lead = (code, line, loaded = sky) => new Function(code)()([{ kind: 'place', place: line, label: 'place' }], line, (q) => loaded.filter((s) => s.title.toLowerCase().includes(q.toLowerCase())))[0];
  assert.equal(lead(WITH, 'tiangong').label, 'place', 'the engine');
  for (const line of ['tiangong', 'Tiangong', 'the tiangong space station', 'chinese space station']) assert.equal(lead(rebrand(WITH), line).label, 'CSS (TIANHE)', line);
  for (const line of ['ISS', 'space station', 'International Space Station']) assert.equal(lead(rebrand(WITH), line).label, 'ISS (ZARYA)', line);
  for (const line of ['tiangong village', 'chinese', 'station', 'old tiangong']) assert.equal(lead(rebrand(WITH), line).label, 'place', line);
  for (const [line, short, name] of [['tiangong', 'CSS', 'CSS (TIANHE)'], ['ISS', 'ISS', 'ISS (ZARYA)']]) { const row = lead(rebrand(WITH), line, []); assert.deepEqual([row.label, row.steps.map((s) => s.query ?? s.layer.id)], [short, ['satellites', name]]); }
});

test('sideways the search box is narrow and at the side of the credit line, in Arabic at the other, and its hint fits', () => {
  const css = ours.SIDEWAYS_FIXES, width = Number(/body\.mobile-shell\{[^}]*--omnibar-dock-width:(\d+)px!important\}/.exec(css)[1]);
  const [, left] = /body\.mobile-shell :is\(#command-dock,#gev-omnibar\)\{left:calc\((\d+)px \+ env\(safe-area-inset-left,0px\)\)!important\}/.exec(css), [, right] = /html\[dir=rtl\] body\.mobile-shell :is\(#command-dock,#gev-omnibar\)\{left:calc\(100% - (\d+)px - env\(safe-area-inset-right,0px\)\)!important\}/.exec(css);
  assert.deepEqual([left - width / 2, right - width / 2], [12, 12], 'the engine centres both on left: they start 12 px from the edge'); assert.ok(12 + width < 667 / 2, 'free of the middle of the smallest phone');
  assert.ok(css.indexOf('#command-dock') < css.indexOf('@media (max-width:767.98px)') && css.startsWith('@media (max-height:500px) and (pointer:coarse){'), 'sideways only');
  assert.match(gev('ui/styles/omnibar-dock.css'), /left: 50%;[^}]*?transform: translateX\(-50%\);/); assert.match(gev('ui/styles/omnibar-dock.css'), /#command-dock \{[^}]*width: var\(--omnibar-dock-width\);/);
  assert.match(rebrand('placeholder:K(U)(`Search places, layers, flights…`)'), /matchMedia\("\(max-width:480px\),\(max-height:500px\) and \(pointer:coarse\)"\)/);
});

test('a tapped wreck has the engine\'s card and no pin of ours; the pin is there when that card is gone', async () => {
  const up = new Map(); let tick, shown = [], n = 0; const card = { layerId: 'shipwrecks', title: 'HMS Glatton', lat: 51.1, lon: 1.3 };
  const document = { addEventListener() {}, querySelector: () => null, createElement: () => ({ dataset: {}, addEventListener() {} }), body: { appendChild() {}, classList: { contains: () => true } } };
  const window = { __godsEyeView: { dataManager: { isEnabled: () => true }, viewer: {} }, __gevAnnotations: { annotate: async (s) => { up.set(++n, s.label); return { ids: [n] }; }, remove: (id) => up.delete(id) } };
  const own = { gaOpenCard: () => card, gaCards: () => shown };
  new Function('document', 'window', 'globalThis', 'Cesium', 'setInterval', ours.PHONE_HELP_JS)(document, window, own, {}, (act) => { tick = act; });
  const pins = async (...ids) => { shown = ids.map((entryId) => ({ entryId })); for (let i = 0; i < 3; i++) { tick(); await new Promise(setImmediate); } return [...up.values()]; };
  assert.deepEqual(await pins('selected-report:1'), ['HMS Glatton'], 'picked from a list'); assert.deepEqual(await pins('selected-report:1', 'shipwreck-card:emodnet:1'), []); assert.deepEqual(await pins(), ['HMS Glatton']);
  delete own.gaCards; tick(); // before the map has drawn any card
  assert.match(gev('layers/shipwrecks/index.js'), /`shipwreck-card:\$\{/);
});

test('a military plane that sends eight @ goes by its registration', async () => {
  const { normalizeReadsbAircraft } = await import('../../gev/src/sources/live/aircraft.js'), row = { hex: 'ae1234', lat: 1, lon: 2, r: '05-5140' };
  assert.equal(normalizeReadsbAircraft({ ...row, flight: '@@@@@@@@' }, 1e12).callsign, '@@@@@@@@', 'the engine');
  const sign = (flight) => new Function('LN', 'e', `return({${rebrand('callsign:LN(e.flight)')}}).callsign`)((v) => normalizeReadsbAircraft({ ...row, flight: v }, 1e12).callsign, { flight });
  for (const [sent, name] of [['@@@@@@@@', null], ['RCH405  ', 'RCH405'], [undefined, null], ['', null]]) assert.equal(sign(sent) || null, name, String(sent));
  assert.match(gev('layers/military/queries.js'), /callsign[\s\S]{0,80}registration/);
});

test('sideways: no read-out over a story\'s chapter card, and no Scope switch that does nothing', () => {
  assert.ok(ours.STORIES_PHONE.includes('@media (max-height:500px){body.mobile-shell #ovClock{visibility:hidden}}'));
  assert.match(gev('ui/views/stories/StoryScreen.vue'), /id="ovClock"/);
  assert.match(ours.SIDEWAYS_FIXES, /#pp-toggles \.pp-toggle-group:has\(#scope-toggle\)\{display:none!important\}/);
  const [, group] = /<div class="pp-toggle-group">\n(\s+<PanelToggleRow toggle-id="scope-toggle"[\s\S]*?)\n  <\/div>\n/.exec(gev('ui/views/panels/DisplayPanel.vue'));
  assert.deepEqual([...group.matchAll(/(?:toggle-id|slider" id)="([\w-]+)"/g)].map((m) => m[1]), ['scope-toggle', 'scope-feather-slider', 'scope-opacity-slider'], 'the box holds nothing else');
});

test('the green button does not take somebody back to the station he sits in', async () => {
  const first = async (...classes) => { let later;
    const on = new Set(classes), made = {}, location = { hash: '' }, el = () => ({ dataset: {}, style: {}, setAttribute() {}, append() {}, addEventListener(k, f) { this[k] = f; }, set id(v) { made[v] = this; } });
    const document = { body: { classList: { contains: (c) => on.has(c) }, append() {} }, createElement: el, getElementById: () => ({ click: () => on.clear() }), querySelector: () => null, querySelectorAll: () => [] };
    new Function('Cesium', 'document', 'location', 'history', 'MutationObserver', 'addEventListener', ours.TOUR_JS)({}, document, location, { replaceState() {} }, class { observe() {} }, () => {});
    made['ga-tour'].click(); await new Promise((r) => setTimeout(r, 750)); const said = made['ga-tour-say'].textContent;
    on.add('cockpit-orbit'); made['ga-tour'].click(); later = made['ga-tour-say'].textContent; return [said, later];
  };
  assert.deepEqual(await first('cockpit-mode', 'cockpit-orbit'), ['Fires seen from space today', 'Finding a flight...'], 'and a station boarded on the way does not start the round again');
  for (const where of [[], ['cockpit-mode']]) assert.equal((await first(...where))[0], 'Taking you to the Space Station...', where.join() || 'on the map');
  assert.match(gev('ui/cockpitTrackingController.js'), /if \(satellite\) document\.body\.classList\.add\('cockpit-orbit'\);/);
});
