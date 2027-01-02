// Batch 18 (01-01): the blind tester's third round. Each rule runs on the engine's own text as built on 01-01 or on its own functions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as ours from '../../ops/deploy/rebrand-dist.mjs';
import { presentLibraryProperties } from '../../gev/src/library/formats.js';
import { coverageExtent } from '../../gev/src/library/extent.js';
import { resolveLocale } from '../../gev/src/i18n/locale.js';
const { rebrand } = ours, root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replaceAll('\r\n', '\n'), gev = (p) => read('gev/src/' + p), entry = (id) => JSON.parse(gev(`library/entries/${id}.json`));
const say = (id, row) => { const r = presentLibraryProperties(row, entry(id).display); new Function('r', 'a', rebrand('return r.__gevDetails=a,r'))(r, r.__gevDetails); return r; };

// 75
test('nginx packs text at level 5, not at its own 1', () => assert.match(read('ops/proxy/nginx.allowlist.conf').replace(/^\s*#.*$/gm, ''), /\n\s*gzip on; gzip_comp_level 5;/));
test('the loading sentence is there at once for who gets English, and for nobody else: the engine\'s own choice of language, asked beside ours', () => {
  const shown = ({ search = '', saved = null, language = 'en-US', blocked = false }) => {
    let pending = true; const page = { hasAttribute: () => false, removeAttribute: (a) => { if (a === 'data-locale-pending') pending = false; } }, storage = { getItem: (key) => { assert.equal(key, 'gev:locale:v1'); if (blocked) throw new Error('no storage'); return saved; } };
    new Function('window', 'document', 'OffscreenCanvas', 'AbortSignal', 'addEventListener', 'setTimeout', 'location', 'localStorage', 'navigator', ours.START_JS)({}, { documentElement: page }, class {}, AbortSignal, () => {}, () => {}, { search }, storage, { language });
    return [!pending, resolveLocale({ location: { search }, storage, languages: [language] })];
  };
  for (const who of [{}, { language: 'en' }, { language: 'de-DE', saved: 'en' }, { language: 'ja', search: '?lang=en' }, { saved: 'de', search: '?a=1&lang=en-GB' }]) assert.deepEqual(shown(who), [true, 'en'], JSON.stringify(who));
  for (const who of [{ language: 'de-DE' }, { saved: 'de' }, { search: '?lang=fr' }, { saved: 'en', search: '?lang=ar' }, { language: 'zh-TW' }]) { const [now, locale] = shown(who); assert.equal(now, false, JSON.stringify(who)); assert.notEqual(locale, 'en'); }
  assert.equal(shown({ blocked: true })[0], false, 'not sure: as before');
  assert.match(gev('ui/styles/controls.css'), /html\[data-locale-pending\] \[data-i18n\] \{\n\s+visibility: hidden;/); assert.match(read('gev/index.html'), /<html lang="en" data-locale-pending[^]*class="loader-status" data-i18n>/);
});

// 73
test('the lower half of the Context card stays in its panel, whatever the layer is called', () => {
  assert.ok(ours.SMALL_SLIPS.includes('.spot-conditions{grid-template-columns:minmax(0,1fr)}'));
  const own = /\n\.spot-conditions \{([^}]*)\}/.exec(gev('ui/styles/spot-conditions.css'))[1]; assert.match(own, /display: grid/); assert.doesNotMatch(own, /grid-template/, 'the engine gives it a width itself now: take ours out');
  assert.match(gev('ui/styles/entity-card.css'), /\.view-context__blocks \{[^}]*grid-template-columns: minmax\(0, 1fr\)/, 'its own cure next door');
});

// 70
test('a port alert says its date, on the map and under More details; other alerts stay as they are', () => {
  const row = { htmlname: 'Tropical Cyclone YASA-20', alertlevel: 'RED', country: 'Fiji', fromdate: 1607774400000, n_affectedports: 4 };
  assert.deepEqual(presentLibraryProperties(row, entry('imf-portwatch-disruptions').display).__gevDetails, ['alertlevel: RED', 'n_affectedports: 4'], 'the engine');
  const now = say('imf-portwatch-disruptions', row); assert.deepEqual(now.__gevDetails, ['Alert of 2020-12-12: red', 'Ports affected: 4']); assert.equal(now.fromdate, '2020-12-12'); assert.equal(row.fromdate, 1607774400000, 'the list is ordered by the number');
  assert.deepEqual(say('imf-portwatch-disruptions', { ...row, fromdate: null }).__gevDetails, ['Alert level: RED', 'Ports affected: 4']);
});

// 69
test('a gauge without a number says so, and why when it is ice; all four water sets ask for the last two days only', () => {
  const row = { parameter_code: '00060', value: null, unit_of_measure: 'ft^3/s', time: '2027-01-02T02:00:00+00:00', qualifier: ['ICE', 'RATINGDEV'] };
  assert.deepEqual(presentLibraryProperties(row, entry('usgs-stream-discharge').display).__gevDetails, ['unit_of_measure: ft^3/s', 'time: 2027-01-02T02:00:00+00:00'], 'the engine');
  assert.deepEqual(say('usgs-stream-discharge', row).__gevDetails, ['No reading now: ice']); assert.deepEqual(say('usgs-stream-discharge', { ...row, qualifier: ['EQUIP'] }).__gevDetails, ['No reading now']); assert.deepEqual(say('usgs-stream-discharge', { ...row, qualifier: null }).__gevDetails, ['No reading now']);
  assert.deepEqual(say('usgs-stream-discharge', { ...row, value: '0' }).__gevDetails, ['Water flow: 0 ft³/s'], 'a dry river is a reading');
  for (const id of ['usgs-stream-discharge', 'usgs-stream-gage-height', 'usgs-lake-reservoir-levels', 'usgs-spring-gauges']) {
    const { query } = entry(id).source, built = '{' + Object.entries(query).map(([k, v]) => `${k}:\`${v}\``).join(',') + '}'; assert.equal(query.time, undefined);
    assert.deepEqual(new Function(`return ${rebrand(built)}`)(), { ...query, time: 'P2D' }, id);
  }
});

// 77
test('ZOOM on Germany\'s map opens on Germany, on Norway\'s maps on its coast; a Norwegian set of another maker as before', () => {
  const middle = (id) => { const a = ours.zoomArea(coverageExtent(entry(id)), entry(id)); return [(a.west + a.east) / 2, (a.south + a.north) / 2].map((n) => +n.toFixed(1)); };
  assert.deepEqual(middle('bkg-topplus-open'), [10.5, 51.1]);
  const { bbox } = entry('kartverket-topo').coverage; assert.ok((bbox[0] + bbox[2]) / 2 > 15, 'the engine: Sweden');
  for (const id of ['topo', 'hillshade', 'depth', 'nautical-charts', 'admin-units']) assert.deepEqual(middle('kartverket-' + id), [5.3, 60.4], id);
  const box = { west: 5, south: 58, east: 11, north: 70 }; assert.deepEqual(ours.zoomArea(box, entry('met-norway-alerts')), { west: 4, south: 56, east: 12, north: 72 });
});

// 72
test('a tap on a shape, and FLY TO on its card, go as far up as the shape is large; points and small shapes as the engine does', () => {
  const FLY = 'let r=n.carrier.record?{lon:n.carrier.record.lon,lat:n.carrier.record.lat}:n.flyTo;if(!r)return;let i=Wt(e),a=t.suspendCamera(`local-geojson-flight`);i.flyTo({lon:r.lon,lat:r.lat,height:5e3},{durationS:1.5})';
  const tap = (code, sphere, record = { lon: 1, lat: 2 }) => { let to; new Function('e', 't', 'n', 'Wt', code)({}, { suspendCamera() {} }, { carrier: { record }, flyTo: { lon: 1, lat: 2 }, sphere }, () => ({ flyTo: (p) => { to = p; } })); return to.height; }, now = rebrand(FLY);
  assert.equal(tap(FLY, { radius: 3e5 }), 5e3, 'the engine');
  assert.deepEqual([undefined, { radius: 400 }, { radius: 1250 }, { radius: 3e5 }, { radius: 4e6 }].map((s) => tap(now, s)), [5e3, 5e3, 5e3, 12e5, 8e6]); assert.equal(tap(now, undefined, null), 5e3, 'a line');
  // a phone sees 30 degrees across: from four radii the whole circle fits
  assert.ok(Math.tan(Math.atan(Math.tan(Math.PI / 6) * 390 / 844)) * 4 > 1); assert.match(gev('data/localGeojsonCore.js'), /part\.sphere = sphere;/);
  const FRAME = 's=fDr[e.kind]??pDr,c=(a==null?void 0:a.rangeM)??(r==null?Math.max(s,mDr):s)', range = (code, e) => new Function('fDr', 'pDr', 'mDr', 'e', 'a', 'r', `let ${code};return Math.round(c)`)({ 'fire perimeter': 4e4 }, 8e3, 7e3, e, null, 0), card = rebrand(FRAME);
  const spain = { west: -5, east: 0, south: 40, north: 43 }; assert.equal(range(FRAME, { kind: 'feature', outline: spain }), 8e3, 'the engine');
  const box = Math.hypot(3, 5 * Math.cos(41.5 * Math.PI / 180)) * 111e3; assert.equal(range(card, { kind: 'feature', outline: spain }), Math.round(2 * box), 'twice from corner to corner = four radii, as the tap');
  assert.equal(range(card, { kind: 'feature', outline: null }), 8e3); assert.equal(range(card, { kind: 'feature', outline: { west: 1, east: 1.01, south: 1, north: 1.01 } }), 8e3); assert.equal(range(card, { kind: 'fire perimeter', outline: spain }), 4e4, 'a kind with a distance of its own keeps it');
  assert.ok(range(card, { kind: 'feature', outline: { west: 179, east: -179, south: -1, north: 1 } }) < 7e5, 'over the date line the short way'); assert.match(gev('data/entityContext.js'), /outline: cardOutline\(dataManager, layerId, record\),/);
});

// 74
test('the cockpit\'s numbers can be read over pure white ground', () => {
  const css = gev('ui/styles/cockpit.css'), tokens = gev('ui/styles/tokens.css'), colour = (name) => new RegExp(`--color-${name}-rgb: (\\d+) (\\d+) (\\d+);`).exec(tokens).slice(1).map(Number), plate = colour('surface-recessed'), text = colour('text-tint');
  const over = (top, alpha, under) => top.map((c, i) => c * alpha + under[i] * (1 - alpha)), light = (rgb) => { const [r, g, b] = rgb.map((c) => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (plateAlpha, textAlpha, ink = text) => { const ground = over(plate, plateAlpha, [255, 255, 255]); return (light(over(ink, textAlpha, ground)) + 0.05) / (light(ground) + 0.05); };
  const alphas = [...ours.RIDE_PLATES.matchAll(/recessed-rgb\)\/(\.\d+)/g)].map((m) => +m[1]), letters = +/tape span\{color:rgb\(var\(--color-text-tint-rgb\)\/(\.\d+)/.exec(ours.RIDE_PLATES)[1]; assert.deepEqual([...new Set(alphas)], [0.75]);
  const own = (name) => +new RegExp(`\\n\\.${name} \\{[^}]*tint-rgb\\) / ([\\d.]+)`).exec(css)[1];
  for (const alpha of [1, own('cockpit-readout-unit'), own('cockpit-position-readout'), letters]) assert.ok(contrast(0.75, alpha) >= 4.5, `${alpha}: ${contrast(0.75, alpha).toFixed(1)}`); assert.ok(contrast(0.75, 1, colour('accent-bright')) >= 4.5, 'the words above the numbers');
  assert.ok(contrast(0.34, 1) < 4.5 && contrast(0.16, own('cockpit-compass-tape span')) < 4.5, 'the engine');
  for (const part of ['cockpit-readout', 'cockpit-heading-value', 'cockpit-position-readout']) assert.ok(ours.RIDE_PLATES.includes(`.${part}`) && css.includes(`\n.${part} {`), part);
  assert.match(ours.RIDE_PLATES, /\.cockpit-compass-tape:before\{[^}]*translateZ\(-20px\)/, 'on a wide screen the plate cut the tilted letters in half'); assert.match(read('ops/deploy/rebrand-dist.mjs'), /\$\{RIDE_PLATES\}\$\{RIDE_CORNER\}/, 'it is in the page');
});

// batch 19
test('sideways a plane\'s cockpit has each number once: the two curved scales, the clock and the decoration go, the big speed and height stay', () => {
  const css = ours.PHONE_BRIDGE, rule = 'body.cockpit-mode :is(.cockpit-altitude-rim,.cockpit-visor-status,.cockpit-position-readout){display:none!important}';
  assert.equal(css.split(rule).length, 2); assert.ok(css.slice(0, css.indexOf(rule)).endsWith('@media (max-height:500px) and (pointer:coarse){'), 'not upright, not on a laptop');
  const view = gev('ui/views/CockpitView.vue');
  for (const part of ['id="cockpit-speed-rim" class="cockpit-altitude-rim cockpit-speed-rim"', 'id="cockpit-altitude-rim" class="cockpit-altitude-rim"', 'class="cockpit-visor-status ', 'class="cockpit-position-readout"']) assert.ok(view.includes(part), part);
  assert.match(view, /class="cockpit-readout cockpit-speed"/); assert.match(view, /class="cockpit-readout cockpit-altitude"/);
});
test('a swipe that begins on the 3D picture of a card scrolls the card; a 360 photo and the map keep their own touches', () => {
  const rule = 'body.mobile-shell .aircraft-hero :is(.cesium-widget,canvas){touch-action:pan-y!important}'; assert.ok(ours.SMALL_SLIPS.includes(rule));
  assert.match(gev('ui/views/panels/AircraftModelHero.vue'), /<div ref="host" class="aircraft-hero__scene" aria-hidden="true">/, 'a picture only: nobody can turn it');
  const other = gev('ui/views/panels/StreetLevelPhotoViewer.vue'); assert.match(other, /class="sl-photo-pano"/); assert.doesNotMatch(other, /aircraft-hero/, 'a 360 photo is looked round in by dragging: it keeps its touches'); assert.match(gev('ui/styles/street-level.css'), /touch-action: none;/);
  assert.doesNotMatch(ours.SMALL_SLIPS.replace(rule, ''), /touch-action/);
});
test('a pull down on a 360 photo looks up and does not close the card; anywhere else it still closes', () => {
  const source = gev('ui/mobileShell.js'), list = /target\?\.closest\?\.\(\n\s+('button, a, input, [^\n]+'),\n/.exec(source)[1], built = `t.closest(${list})`, now = rebrand(built);
  const skips = (code, name) => { let asked; new Function('t', code)({ closest: (s) => { asked = s; } }); return asked.split(', ').includes(name); };
  assert.deepEqual([skips(built, '.sl-photo-pano'), skips(now, '.sl-photo-pano'), skips(now, '[role="slider"]'), skips(now, 'button')], [false, true, true, true]);
  assert.equal(now.split(', ').length, built.split(', ').length + 1);
});
