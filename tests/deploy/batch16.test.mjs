// Batch 16 (01-01): the worst finds of the blind tester's second round. Each rule runs on the engine's own text as built on 01-01, on the engine's own functions, or on Cesium's real camera controller.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as ours from '../../ops/deploy/rebrand-dist.mjs';
import { ONCE } from '../../ops/deploy/check-built-map.mjs';
const { rebrand } = ours, root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replaceAll('\r\n', '\n'), gev = (p) => read('gev/src/' + p), entry = (id) => JSON.parse(gev(`library/entries/${id}.json`));
const U = (text, values = {}) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);

// 31
const Cesium = await import('../../gev/node_modules/@cesium/engine/index.js'), { headlessCamera, dispatchPointer } = await import('../../gev/src/render/cesium/cameraGoldens.js');
const commandOf = (code) => (scene) => { const fired = []; const b = new Function('e', 'y', 'r', 'ro', `let a=0${code};return b`)(scene, { fire: (c) => fired.push(c.kind), on() {} }, {}, () => ({})); return { command: b, fired }; };
const COMMAND = ',b=e=>y.fire({kind:e}),x=ro({scene:e,widget:r,onCommand:e=>y.on(e)})';
function map(code) {
  const { scene, camera } = headlessCamera({ input: true }), WGS = Cesium.Ellipsoid.WGS84, at = { x: 700, y: 300 }, none = { shift: false, ctrl: false, alt: false, meta: false };
  scene.globe = { show: true, ellipsoid: WGS, depthTestAgainstTerrain: false, getHeight: () => 0, pickWorldCoordinates(ray, s, cull, res) { const hit = Cesium.IntersectionTests.rayEllipsoid(ray, WGS); return hit ? Cesium.Ray.getPoint(ray, hit.start, res) : undefined; } };
  Object.assign(scene, { globeHeight: 0, pickPositionSupported: false, cameraUnderground: false });
  const controller = scene.screenSpaceCameraController, { command, fired } = commandOf(code)(scene); controller.inertiaZoom = controller.inertiaSpin = 1;
  const send = (type, position, modifiers = none) => { dispatchPointer(scene, { type, position, modifiers, button: 0, ...(type === 'wheel' ? { wheel: { deltaY: -100, deltaMode: 0 } } : {}) }); controller.update(); };
  const touch = (type, x) => { scene.canvas.dispatch(type, { changedTouches: [-x, x].map((d, i) => ({ identifier: i, clientX: at.x + d, clientY: at.y })), preventDefault() {} }); controller.update(); };
  const drag = (ctrl) => { const held = { ...none, ctrl }; send('down', at, held); for (let i = 1; i < 6; i++) send('move', { x: at.x + 6 * i, y: at.y + 4 * i }, held); send('up', { x: at.x + 30, y: at.y + 20 }, held); send('move', at); };
  send('move', at);
  return { fired, where: () => { const c = camera.positionCartographic; return [Cesium.Math.toDegrees(c.latitude), Cesium.Math.toDegrees(c.longitude), c.height, camera.heading, camera.pitch]; },
    fly(lat, lon, height) { command('flyTo'); camera.setView({ destination: Cesium.Cartesian3.fromDegrees(lon, lat, height) }); },
    wheel: () => send('wheel', at), drag: () => drag(false), tilt: () => drag(true), pinch: () => { touch('touchstart', 40); for (const x of [50, 60, 70, 80]) touch('touchmove', x); touch('touchend', 80); } };
}
const OSLO = [59.91, 10.75, 30000];
const after = (code, gesture, before, place = OSLO) => { const m = map(code); if (before) { m.fly(...before); m[gesture](); m[gesture](); } m.fly(...place); m[gesture](); return m.where(); };
const far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]) / (i === 2 ? 1000 : 1)));
const near = [59.91, 10.75, 10000], high = [59.91, 10.75, 2e6];
for (const [what, gesture, before, place] of [['a wheel turn', 'wheel', [8, 1, 30000], OSLO], ['a pinch', 'pinch', [8, 1, 30000], OSLO], ['a tilt', 'tilt', [8, 1, 10000], near], ['a drag, dead before,', 'drag', [8, 1, 10000], near], ['a drag after one that began in the sky, three times too fast before,', 'drag', [8, 1, 8e7], high]]) test(`after a flight ${what} acts on the new place, as on a map that was never elsewhere`, () => {
  const fixed = rebrand(COMMAND), fresh = after(COMMAND, gesture, null, place);
  assert.ok(far(fresh.slice(0, 3), place) > 1e-3, 'the gesture does something at all');
  assert.ok(far(after(COMMAND, gesture, before, place), fresh) > 1e-3, 'the engine');
  assert.ok(far(after(fixed, gesture, before, place), fresh) < 1e-9);
});
test('a notch from London to Lima zooms at all, and the engine still hears of every command, by its kind', () => {
  const LIMA = [-12.05, -77.04, 30000], LONDON = [51.5, -0.12, 30000];
  assert.ok(Math.abs(after(COMMAND, 'wheel', LONDON, LIMA)[2] - 30000) < 1, 'the engine: dead');
  assert.ok(after(rebrand(COMMAND), 'wheel', LONDON, LIMA)[2] < 29000);
  const m = map(rebrand(COMMAND)); m.fly(...OSLO); assert.deepEqual(m.fired, ['flyTo']);
  const { command } = commandOf(rebrand(COMMAND))({}); command('release'); // a scene without a controller
  const port = gev('render/cesium/camera.js'); for (const move of ['setView', 'flyTo', 'flyToBounds', 'lookAt', 'follow']) assert.ok(port.includes(`command('${move}');`), move);
});

// 32
const CITIES = [['Giza', 30.01, 31.3, 9e6], ['Cairo', 30.0444, 31.2357, 98e5], ['Moscow', 55.7558, 37.6172, 13e6], ['London', 51.5072, -0.1275, 9e6], ['Toledo', 39.86, -4.03, 85e3]];
const PLACE = 'function i1(e){let[n,r]=e.geometry.coordinates;let i=e.properties||{},a=String(i.name||``),o=a7e(i);return{lat:r,lng:n,name:a,label:s7e(i)||a,types:o,viewport:i.extent}}', REGION = ['administrative_area_level_1'];
const place = (code, name, lat, lng, extent, types = ['locality'], cities = CITIES) => { globalThis.gaCities = cities; try { const p = new Function('a7e', 's7e', code + 'return i1')(() => types, () => name)({ geometry: { coordinates: [lng, lat] }, properties: { name, extent } }); return [p.lat, p.lng, p.types[0]]; } finally { delete globalThis.gaCities; } };
test('a city stands where the city is, not in the middle of its province', () => {
  const now = rebrand(PLACE), cairo = ['Cairo', 30.0332516, 31.5621651, [31.214555, 30.3209168, 31.9090054, 29.7483062]], asked = cairo.slice(1, 3), city = [30.0444, 31.2357, 'locality']; // as the service answered on 01-01
  assert.deepEqual(place(PLACE, ...cairo, REGION), [...asked, REGION[0]], 'the engine');
  assert.deepEqual(place(now, ...cairo, REGION), city, 'and framed as a city'); assert.deepEqual(place(now, ...cairo), city);
  assert.deepEqual(place(now, 'CAIRÓ', ...cairo.slice(1)), city, 'capitals and accents do not count');
  assert.deepEqual(place(now, 'London', 51.4893, -0.1441, [-0.51, 51.69, 0.33, 51.28], REGION), [51.4893, -0.1441, REGION[0]], 'under 10 km off: untouched');
  for (const box of [[31.3, 30.33, 31.9, 29.73], [31.22, 30.33, 31.23, 29.73], [31.22, 30.04, 31.9, 29.73], [31.22, 30.33, 31.9, 30.05]]) assert.deepEqual(place(now, 'Cairo', 30.5, 31.7, box), [30.5, 31.7, 'locality'], 'the city of that name must lie in the box: west, east, north, south');
  assert.deepEqual(place(now, 'Toledo', 39.6, -4.3, [-4.9, 40.2, -3.5, 39.3], REGION), [39.6, -4.3, REGION[0]], 'a province named after a smaller city stays the province'); assert.deepEqual(place(now, 'Toledo', 39.6, -4.3, [-4.9, 40.2, -3.5, 39.3])[0], 39.86);
  assert.deepEqual(place(now, 'Cairo', 30.5, 31.7, [30.5, 31.5, 32.5, 29.5], REGION), [30.5, 31.7, REGION[0]], 'a big province too');
  assert.deepEqual(place(now, ...cairo, ['country']), [...asked, 'country'], 'nothing else');
  assert.deepEqual(place(now, ...cairo, REGION, null), [...asked, REGION[0]], 'before the list has loaded all stays as it was');
  assert.deepEqual(place(now, ...cairo.slice(0, 3), undefined), [...asked, 'locality'], 'no box');
  assert.match(gev('data/wikidataCities.js'), /Rows are `\[name, lat, lon, population, country, wikidata\]`, largest first\./);
  const load = rebrand('.then(e=>({meta:e.meta,rows:e.rows,cells:T(e.rows)}))');
  try { const pack = new Function('p', 'T', `let out;({then(f){out=f(p)}})${load.slice(0, -1)});return out`)({ meta: 1, rows: CITIES }, () => 2); assert.equal(globalThis.gaCities, CITIES); assert.equal(pack.rows, CITIES); } finally { delete globalThis.gaCities; }
});
const FRAME = 'function V(e,t,n,r=[]){if(Array.isArray(r)&&(r.includes(`country`)||r.includes(`continent`)||r.includes(`macro_region`)||r.includes(`maritime_basin`)))return e;let i=Z(e);if(!i||i.spanKm<=300||!Number.isFinite(t)||!Number.isFinite(n)||kn({lat:t,lon:n},{lat:i.centerLat,lon:i.centerLng})<=i.spanKm*.15)return e;return`round the city`}';
test('a city far off the middle of its box is shown round itself from 60 km on; regions keep the engine\'s 300', () => {
  const frame = (code, spanKm, types, off = 50) => new Function('Z', 'kn', code + 'return V')(() => ({ spanKm }), () => off)('box', 1, 1, types), now = rebrand(FRAME);
  assert.equal(frame(FRAME, 168, ['locality']), 'box', 'the engine: Jakarta on the sea');
  assert.deepEqual([frame(now, 168, ['locality']), frame(now, 60, ['locality']), frame(now, 168, ['locality'], 20), frame(now, 168, ['administrative_area_level_1']), frame(now, 301, ['administrative_area_level_1']), frame(now, 168, null)], ['round the city', 'box', 'box', 'box', 'round the city', 'box']);
  assert.match(gev('locations.js'), /const PLACE_VIEWPORT_MAX_SPAN_KM = 300;/);
});

// 33 and 34
function start({ Offscreen = class {}, lookbehind = true, Signal = AbortSignal, missing = true, fonts = [[{}]] } = {}) {
  const window = {}, marks = new Set(missing ? ['data-icons-missing'] : []), later = [], asked = [];
  const document = { body: { innerHTML: 'map' }, documentElement: { hasAttribute: (a) => marks.has(a), removeAttribute: (a) => marks.delete(a) }, fonts: { load: (...a) => { asked.push(a); const f = fonts.shift() ?? []; return f instanceof Error ? Promise.reject(f) : Promise.resolve(f); } } };
  new Function('window', 'document', 'OffscreenCanvas', 'RegExp', 'AbortSignal', 'addEventListener', 'setTimeout', ours.START_JS)(window, document, Offscreen, lookbehind ? RegExp : function () { throw new SyntaxError('(?<'); }, Signal, (type, act) => later.push([type, act]), (act, ms) => later.push([ms, act]));
  return { window, document, marks, later, asked };
}
test('a browser the engine cannot start in gets one sentence and our text pages, and neither the engine nor our buttons', () => {
  assert.equal(start().document.body.innerHTML, 'map', 'a browser that can run it never sees this');
  const { window, document, later } = start({ lookbehind: false });
  assert.match(document.body.innerHTML, /^<main id="ga-old-browser".*too old for the 3D map.*href="https:\/\/godsatlas\.com\/"/); assert.equal(later.length, 0);
  assert.equal(Reflect.set(window, 'Cesium', {}), false, 'the engine\'s file cannot fill it, so our own scripts stay away'); assert.equal(window.Cesium, undefined);
  const bare = { body: {}, documentElement: {} }; new Function('window', 'document', 'OffscreenCanvas', ours.START_JS)({}, bare, undefined); assert.match(bare.body.innerHTML, /too old/);
  assert.match(ours.PHONE_HELP_JS, /^\(\(\) => \{\n  if \(typeof Cesium === 'undefined'\)/); assert.match(ours.TOUR_JS, /typeof Cesium === 'undefined'/);
  assert.doesNotMatch(ours.START_JS, /=>|\?\.|\?\?|`|\blet\b|\bconst\b/, 'words an old browser can read');
});
test('it runs before the engine, is added once, and our server hands it out', () => {
  const html = ours.startFirst('<head><script defer src="/cesium/Cesium.js"></script><script type="module" src="/assets/index.js"></script></head>');
  assert.ok(html.startsWith('<head><script defer src="/ga-start.js"></script><script defer src="/cesium/Cesium.js">')); assert.equal(ours.startFirst(html), html);
  const allowed = JSON.parse(read('data/proxy-allowlist.json')).routes.map((r) => new RegExp(r.pattern)); assert.ok(allowed.some((r) => r.test('/ga-start.js')) && allowed.some((r) => r.test('/ga-phone-help.js')) && !allowed.some((r) => r.test('/ga-other.js')));
  assert.match(read('ops/proxy/nginx.allowlist.conf'), /\(\/ga-\(\?:phone-help\|start\)\[\.\]js\|/);
});
test('Safari before 17.4 gets the one piece its requests need; any other browser keeps its own', () => {
  const own = AbortSignal.any; start(); assert.equal(AbortSignal.any, own);
  const Old = {}; start({ Signal: Old }); const a = new AbortController(), b = new AbortController(), any = Old.any(new Set([a.signal, b.signal]));
  assert.ok(any instanceof AbortSignal && !any.aborted); b.abort('late'); a.abort('later'); assert.deepEqual([any.aborted, any.reason], [true, 'late']);
  assert.equal(Old.any([new AbortController().signal, AbortSignal.abort('gone')]).reason, 'gone');
});
test('icons that came as dots are icons again once the font answers', async () => {
  const s = start({ fonts: [[], new Error('slow'), [{}]] }); assert.deepEqual(s.later.map(([when]) => when), ['load', 3000, 15000]);
  for (const [left, [, act]] of [[1, s.later[0]], [1, s.later[1]], [0, s.later[2]]]) { act(); await new Promise((r) => setImmediate(r)); assert.equal(s.marks.size, left); }
  const [, font, probe] = /const ICON_FONT = '(.+)';[\s\S]*const PROBE = '(.+)';/.exec(gev('ui/iconFont.js')); assert.deepEqual(s.asked[0], [font, probe]);
  const fine = start({ missing: false }); fine.later[0][1](); assert.equal(fine.asked.length, 0);
});

// 43
test('a choice that needs a key we do not have is not in the list; what can be had stays, also when the server does not answer', () => {
  const ROADS = 'chips:[...t.length>1?t.map(e=>({id:`roads-${e}`,label:e})):[],...c]', roads = (code) => new Function('t', 'c', `return {${code}}`)(['tomtom', 'osm', 'hybrid'], [{ id: 'lines' }]).chips.map((c) => c.id);
  assert.equal(roads(ROADS).length, 4); assert.deepEqual(roads(rebrand(ROADS)), ['lines']);
  const NEAR = 'getRowControls(){return e.enabled?{chips:[{id:`search-nearby`,label:U(`Search nearby sites`)}]}:null}', near = (code) => new Function('e', 'U', `return {${code}}`)({ enabled: true }, U).getRowControls();
  assert.ok(near(NEAR)); assert.equal(near(rebrand(NEAR)), null);
  const LIST = 'return e.filter(e=>{var t;return((t=E.get(e.id))==null?void 0:t.listed)!==!1}).map(e=>{var t;let r=E.get(e.id)||{available:!1,reason:null};return{entry:e,available:r.available,reason:r.reason,added:O.added.includes(e.id)}})';
  const list = (code, answer, added = []) => new Function('e', 'E', 'O', code)([{ id: 'a' }, { id: 'florida' }, { id: 'gone' }], new Map(answer), { added }).map((r) => r.entry.id);
  const answer = [['a', { available: true }], ['florida', { available: false }], ['gone', { available: true, listed: false }]];
  assert.deepEqual(list(LIST, answer), ['a', 'florida']); assert.deepEqual(list(rebrand(LIST), answer), ['a']);
  assert.deepEqual(list(rebrand(LIST), answer, ['florida']), ['a', 'florida'], 'one added before can still be removed');
  assert.deepEqual(list(rebrand(LIST), []), ['a', 'florida', 'gone'], 'no answer is not a no');
});
test('no story asks for a TomTom key, in any language', () => {
  const built = 'traffic:{label:e(`Traffic`),about:e(`Road traffic; live congestion needs your own TomTom key.`),sources:[[`TomTom`,e(`Live traffic flow, with your own key`),`https://www.tomtom.com/`]]}';
  assert.deepEqual(new Function('e', `return {${rebrand(built)}}`)((t) => t).traffic, { label: 'Traffic', about: 'Road traffic, simulated.', sources: [] });
  assert.match(gev('stories/catalog.js'), /msg\('Road traffic; live congestion needs your own TomTom key\.'\)[\s\S]{0,200}'https:\/\/www\.tomtom\.com\/',\n\s+\],\n\s+\],/);
  for (const language of ['de', 'ar', 'zh-CN']) { const words = JSON.parse(gev(`i18n/locales/${language}.json`)), key = 'Road traffic; live congestion needs your own TomTom key.';
    assert.equal(new Function(`return {${ours.rebrandTranslations(rebrand(`"Close":\`x\`,"Simulated":\`${words.Simulated}\`,"${key}":\`${words[key]}\``), language)}}`)()['Road traffic, simulated.'], words.Simulated); }
});

// 36, 37, 38
const { featureExtent, coverageExtent } = await import('../../gev/src/library/extent.js');
test('ZOOM goes to where an American set is, with room round every other one', () => {
  const p = (lon, lat) => ({ geometry: { coordinates: [lon, lat] } }), US = { west: -125, south: 24, east: -66, north: 50 };
  const wide = featureExtent([p(-155, 19), p(144.8, 13.5), p(-150, 61), p(-66, 18), p(-75, 40)]); assert.ok((wide.west + wide.east) / 2 - 360 < -135, 'the engine: the Pacific');
  for (const id of ['usgs-stream-gage-height', 'usgs-spring-gauges', 'epa-superfund-sites', 'noaa-tide-stations']) assert.deepEqual(ours.zoomArea(wide, entry(id)), US, id);
  for (const id of ['noaa-nautical-charts', 'usgs-topo']) assert.deepEqual(ours.zoomArea(coverageExtent(entry(id)), entry(id)), US, id);
  const room = { west: -60, south: -30, east: 60, north: 60 }, is = { west: -80, south: -45, east: 80, north: 75 };
  assert.deepEqual(ours.zoomArea(room, entry('usgs-volcano-status')), is, 'Alaska and Hawaii, not the mainland');
  assert.deepEqual(ours.zoomArea(room, entry('digitraffic-ais-vessels')), is); assert.deepEqual(ours.zoomArea(room, entry('digitraffic-ais-vessels') && undefined), is);
  assert.deepEqual(ours.zoomArea({ west: -100, south: 30, east: -94, north: 36 }, entry('tx-statewide-imagery')), { west: -101, south: 29, east: -93, north: 37 });
  assert.deepEqual(ours.zoomArea({ west: -120, south: 24, east: -60, north: 48 }, entry('noaa-awc-gairmet')), { west: -130, south: 20, east: -50, north: 52 }, 'American and no wider than the country');
  const near = { ...wide, maxAltitudeM: 5000 }; assert.equal(ours.zoomArea(near, entry('usgs-topo')), near, 'a set that loads from close by only'); assert.equal(ours.zoomArea(null, {}), null);
  const BUILT = 'function me(e){var t,r;return((t=n.layers.get(uY(e)))==null||(t=t.module)==null||(r=t.getExtent)==null?void 0:r.call(t))??null}async function he(e){var t;return 1}function ge(){return g.requireCatalog&&!j?[]:e.filter(e=>{return 1})}';
  const zoom = (code) => new Function('e', 'n', 'uY', code + 'return me')([entry('usgs-topo'), entry('tx-statewide-imagery')], { layers: new Map([['l:usgs-topo', { module: { getExtent: () => wide } }]]) }, (id) => 'l:' + id);
  assert.equal(zoom(BUILT)('usgs-topo'), wide); assert.deepEqual(zoom(rebrand(BUILT))('usgs-topo'), US); assert.equal(zoom(rebrand(BUILT))('not-there'), null);
});
test('no aurora on the equator, the real one untouched; no other set is read by that function', async () => {
  const READ = 'for(let e of o)if(!Array.isArray(e)||!Number.isFinite(e[0])||!Number.isFinite(e[1])||!Number.isFinite(e[2])||Math.abs(e[1])>90)f+=1;else{k.push(e[1])}return k';
  const rows = [[0, 0, 6], [0, 9, 6], [0, -9, 6], [0, 10, 1], [0, 67, 40], [0, -67, 40], [0, 91, 1]], kept = (code) => new Function('o', `let f=0,k=[];${code}`)(rows);
  assert.deepEqual(kept(READ), [0, 9, -9, 10, 67, -67]); assert.deepEqual(kept(rebrand(READ)), [10, 67, -67]);
  const catalog = gev('library/catalog.js'), grids = [...catalog.matchAll(/'\.\/entries\/([\w-]+)\.json'/g)].map((m) => m[1]).filter((id) => entry(id).source?.format === 'grid');
  assert.deepEqual(grids, ['swpc-ovation-aurora']);
});
test('a library map drawn from close by only says so from far out', async () => {
  const { minimumTerrainLevelFor } = await import('../../gev/src/library/layers.js');
  const LEVEL = 'function sFr(e){var t,n;let r=(e==null||(t=e.source)==null?void 0:t.minZoom)??0;if(!(r<=0))return 7}', fixed = new Function(rebrand(LEVEL) + 'return globalThis.gaFromLevel')(); assert.equal(fixed({ source: { minZoom: 3 } }), 7);
  const ROW = 'async disable(){i(`library-tiles:${e.id}`)},async destroy(){b=!1,T==null||T(),T=null,D(),h(),y=null},getStats(){return b?S?{count:0,lastUpdate:w,error:H}:x?{count:1,countLabel:U(`DRAPED`),lastUpdate:w,error:C>=V?H:null}:{count:0}:{count:0}}';
  const row = (code, id, height, phone = false) => { globalThis.document = { body: { classList: { contains: (c) => c === 'mobile-shell' && phone } } }; globalThis.gaFromLevel = minimumTerrainLevelFor; globalThis.__godsEyeView = height && { viewer: { camera: { positionCartographic: { height } } } }; try { return new Function('e', 'b', 'S', 'x', 'U', 'w', 'C', 'V', 'H', `return {${code}}`)(entry(id), true, false, {}, U, 5, 0, 3, '').getStats(); } finally { delete globalThis.document; delete globalThis.gaFromLevel; delete globalThis.__godsEyeView; } };
  const now = rebrand(ROW), far = { count: 0, lastUpdate: 5, status: 'zoom-in', statusMessage: 'zoom in to load this layer' };
  assert.equal(row(ROW, 'kartverket-depth', 2e6).countLabel, 'DRAPED', 'the engine');
  assert.deepEqual([row(now, 'kartverket-depth', 98e3), row(now, 'kartverket-cadastre', 125e2), row(now, 'pl-ortofotomapa-hd', 49e3)], [far, far, far]);
  assert.deepEqual(row(now, 'kartverket-depth', 60e3, true), far, 'a phone draws them from closer by'); assert.equal(row(now, 'kartverket-depth', 58e3, true).countLabel, 'DRAPED');
  for (const [id, height] of [['kartverket-depth', 95e3], ['kartverket-cadastre', 115e2], ['kartverket-topo', 2e6], ['bismarck-mandan-nd', 2e6], ['kartverket-depth', 0]]) assert.equal(row(now, id, height).countLabel, 'DRAPED', id);
  assert.match(gev('library/layers.js'), /const ZOOM_IN_HINT = msg\('zoom in to load this layer'\);/); assert.match(gev('loadingFeedback.js'), /GUIDANCE_STATUSES[\s\S]{0,80}'zoom-in'/);
});

// 39
test('a library label has words, and a unit only where the entry itself names it', async () => {
  const { presentLibraryProperties } = await import('../../gev/src/library/formats.js');
  const BUILT = 'return r.__gevDetails=a,r', say = (id, row) => { const r = presentLibraryProperties(row, entry(id).display); return new Function('r', 'a', rebrand(BUILT))(r, r.__gevDetails).__gevDetails; };
  assert.deepEqual(presentLibraryProperties({ value: 0.139, end_measure: '2027-01-01T20:00:00Z' }, entry('bfs-gamma-dose-rate').display).__gevDetails, ['value: 0.139', 'end_measure: 2027-01-01T20:00:00Z'], 'the engine');
  assert.deepEqual(say('bfs-gamma-dose-rate', { value: 0.139, end_measure: '2027-01-01T20:00:00Z' }), ['Gamma dose rate: 0.139 µSv/h']); assert.match(entry('bfs-gamma-dose-rate').description, /one-hour mean in µSv\/h/);
  assert.deepEqual(say('digitraffic-ais-vessels', { sog: 12.3, cog: 210 }), ['Speed: 12.3 kn', 'Course: 210°']); assert.deepEqual(say('digitraffic-ais-vessels', { sog: 102.3, cog: 360 }), []);
  assert.match(entry('digitraffic-ais-vessels').description, /speed in knots \(102\.3 means unknown\) and course \(360 means unknown\)/);
  assert.deepEqual(say('vegagerdin-road-weather', { Hiti: -4.67, Vindhradi: 10.65 }), ['Air temperature: -4.67', 'Wind speed: 10.65']); assert.deepEqual(say('vegagerdin-road-weather', { Veghiti: 1, Dags: 'x' }), ['Road temperature: 1', 'Measured: x']); // never empty: the weather is what one came for
  assert.deepEqual(entry('vegagerdin-road-weather').display.fields, ['Hiti', 'Vindhradi', 'Veghiti', 'Dags']); assert.match(entry('vegagerdin-road-weather').description, /air and pavement temperature, wind speed/); assert.doesNotMatch(entry('vegagerdin-road-weather').description, /°|m\/s|celsius/i, 'no unit named, none shown');
  assert.deepEqual(say('amsterdam-traffic-cameras', { typeGedetailleerd: 'ANPR', objectnummer: 'K12' }), ['ANPR']);
  assert.deepEqual(say('pegelonline-water-levels', { timeseries: [{ unit: 'cm', currentMeasurement: { value: 231 } }] }), ['value: 231', 'unit: cm'], 'no other set is touched'); assert.deepEqual(say('usgs-spring-gauges', { value: 4.18, unit_of_measure: 'ft', parameter_code: '00065' }), ['Water level: 4.18 ft']);
});

// 40, 57
test('NEAREST is never put on a plane while nearer ones are listed below it', () => {
  const GROUP = 'let A=(e,t,n)=>({layerId:r.layerId,layerName:r.name,icon:r.icon,count:e.length,items:e,firstIndex:t,noBadge:!n});return A', hidden = (code, overheadRows, badge = true) => new Function('r', code)({ overheadRows })([1], 0, badge).noBadge;
  assert.equal(hidden(GROUP, [1]), false, 'the engine'); assert.deepEqual([hidden(rebrand(GROUP), [1]), hidden(rebrand(GROUP), []), hidden(rebrand(GROUP), [], false)], [true, false, true]);
  assert.match(gev('ui/views/panels/LayerCard.vue'), /noBadge: !nearestBadge \}\)/); assert.match(gev('ui/views/panels/LayerCard.vue'), /overheadRows: \{ type: Array, default: \(\) => \[\] \}/);
});
test('things in and beyond the view are measured from the same spot', () => {
  const BUILT = 'return r?{edgeKm:r,rowKm:e=>r(e)||n(e)}:{edgeKm:n,rowKm:n}', edge = (km) => km - 40, middle = (km) => km, of = (code) => new Function('r', 'n', code)(edge, middle);
  assert.equal(of(BUILT).rowKm(54), 14, 'the engine'); assert.equal(of(rebrand(BUILT)).rowKm(54), 54); assert.equal(of(rebrand(BUILT)).edgeKm, edge, 'the search for them still starts at the edge');
});

// 35, 44, 50, 51, 58, 60, 61 and the style rules
test('the airspace row says it is US only; its name, the key of the translations, stays', () => {
  assert.equal(new Function(`return {${rebrand('name:`Prohibited & Restricted Airspace`,source:`FAA SUA`')}}`)().source, 'FAA · US only'); assert.equal(rebrand('upstream:`FAA SUA`'), 'upstream:`FAA SUA`');
});
test('no height and speed of today while an old launch is replayed, and the card names the mission', () => {
  const BUILT = 'let s=1,c={h:551e3},l=c?(a=c)==null?void 0:a.height:null,u=s==null?void 0:s.speedMps;e._missionTelemetry={distance:Number.isFinite(l)?1:null,speed:Number.isFinite(u)?1:null};return e._missionTelemetry', read = (code, id) => new Function('e', 'let a;' + code.replace('let s=1,c={h:551e3}', 'let s={speedMps:7600},c={height:551e3}'))({ _replayCameraLaunchId: id });
  assert.deepEqual([read(BUILT, 'x'), read(rebrand(BUILT), 'x'), read(rebrand(BUILT), null)], [{ distance: 1, speed: 1 }, { distance: null, speed: null }, { distance: 1, speed: 1 }]);
  const TITLE = 'title:t.overlays.shortMissionLabel(n.name,32).toUpperCase(),provider:1', title = (n) => new Function('t', 'n', `return {${rebrand(TITLE)}}`)({ overlays: { shortMissionLabel: (s) => s } }, n).title;
  assert.deepEqual([title({ name: 'Falcon 9', missionName: 'CHORUS' }), title({ name: 'Falcon 9' })], ['CHORUS', 'FALCON 9']); assert.match(gev('layers/launches/lifecycle.js'), /\.missionName/);
});
test('picking B keeps the A one is looking at, and only then', () => {
  const BUILT = 'let h={clearPreview(){let e=!!(Ae||Me||Ne||Kt().preview);return tr(null),e&&(Fe=!0,en()),e},setAssignment(e,t){let n=Te,r=t;return Oe[e]===r?(Te!==n&&en(),!1):(r&&Oe[xNe[e]]===r&&(Oe[xNe[e]]=null),Oe[e]=r,!0)}};h.setAssignment(slot,day);return Oe';
  const pick = (code, slot, day, pins, plan) => new Function('slot', 'day', 'Oe', 'Kt', 'xNe', 'Te', 'en', 'Ae', 'Me', 'Ne', 'tr', 'Fe', code)(slot, day, { a: null, b: null, ...pins }, () => plan, { a: 'b', b: 'a' }, 0, () => {}), seen = { a: 'nov', b: null, preview: 'a' }, now = rebrand(BUILT);
  assert.deepEqual(pick(BUILT, 'b', 'dec', {}, seen), { a: null, b: 'dec' }, 'the engine'); assert.deepEqual(pick(now, 'b', 'dec', {}, seen), { a: 'nov', b: 'dec' });
  assert.deepEqual(pick(now, 'b', 'nov', {}, seen), { a: null, b: 'nov' }, 'the day one sees, picked as B'); assert.deepEqual(pick(now, 'a', 'dec', {}, seen), { a: 'dec', b: null });
  assert.deepEqual(pick(now, 'b', null, { b: 'dec' }, seen), { a: null, b: null }, 'B taken off'); assert.deepEqual(pick(now, 'b', 'dec', { a: 'oct' }, seen), { a: 'oct', b: 'dec' }); assert.deepEqual(pick(now, 'b', 'dec', {}, { a: null, b: 'nov', preview: 'b' }), { a: null, b: 'dec' });
});
test('small slips: no -0, a time for Street Level, the arrow in its circle, and lines that fit', () => {
  const format = new Function('mi', rebrand('function _i(e,t){return mi(`number`,Intl.NumberFormat,t).format(e)}') + 'return _i')((_, F, o) => new F('en', o)); assert.deepEqual([format(-0), format(Math.round(-0.3)), format(-1), format(1200)], ['0', '0', '-1', '1,200']);
  const stats = new Function('a', 'U', 't', `return {${rebrand('countNoun:a?U(`Cities`):null,loadedAt:t.loadedAt,recordsRevision:1')}}`)(0, U, { loadedAt: 7 }); assert.deepEqual([stats.lastUpdate, stats.loadedAt], [7, 7]);
  assert.match(gev('ui/layerPanel.js'), /const ago = stats\.lastUpdate\n/);
  assert.equal(rebrand('#recent-imagery-split-line span{top:14px}#recent-imagery-split-line span.before{right:8px}'), '#recent-imagery-split-line>span/*ga-split-arrow*/{top:14px}#recent-imagery-split-line span.before{right:8px}'); assert.match(gev('ui/styles/recent-imagery.css'), /#recent-imagery-split-line span \{/);
  for (const rule of ['html:is(:lang(zh),:lang(ja)) :is(.panel-layer-toggle,.data-toggle-btn){font-size:12px!important}', 'html[dir=rtl] :is(.nearby-lists__name,.nearby-lists__meta){unicode-bidi:plaintext}', 'html[dir=rtl] .nearby-lists__name{text-align:right}', '.data-toggle-slider-value{white-space:normal}', '.view-context__weather-scale-foot small{white-space:normal}']) assert.ok(ours.SMALL_SLIPS.includes(rule), rule);
  assert.match(gev('ui/styles/entity-card.css'), /\.view-context__weather-scale-foot small \{[^}]*white-space: nowrap;/); assert.match(gev('ui/styles/cjk.css'), /\.panel-layer-toggle \{\n  font-size: 9px;/);
});
test('the build stops when one of these rules no longer fits', () => {
  const source = read('ops/deploy/rebrand-dist.mjs'), block = source.slice(source.indexOf('// ---- batch 16'), source.indexOf('// ---- end of batch 16'));
  const marks = [...new Set([...block.matchAll(/\/\*ga-[\w-]+\*\/(?!\\)/g)].map((m) => m[0]))]; assert.equal(marks.length, 22); assert.deepEqual(marks.filter((m) => !ONCE.includes(m)), []);
});
