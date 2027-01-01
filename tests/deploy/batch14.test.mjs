// Batch 14 (01-01): one licence leak and the faults a blind tester wrote down. Each rule runs on the engine's own text, as built on 01-01, or on the engine's own function.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import * as ours from '../../ops/deploy/rebrand-dist.mjs';
const { rebrand } = ours, root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replaceAll('\r\n', '\n'), gev = (p) => read('gev/src/' + p);
const U = (text, values = {}) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);

test('the camera ground heights made from Google\'s 3D map are not in the image: the engine then sends none, and does not fail', async () => {
  const { loadGroundHeights, joinGroundHeights } = await import('../../gev/server/providers/cctv/groundHeights.js'), { poseHash } = await import('../../gev/src/data/cctvFootprint.js');
  const image = read('ops/deploy/map.Dockerfile'), [step, file] = /^RUN rm \/app\/(\S+)$/m.exec(image);
  const app = mkdtempSync(join(tmpdir(), 'heights-'));
  try {
    mkdirSync(join(app, dirname(file)), { recursive: true }); cpSync(new URL('gev/' + file, root), join(app, file));
    const camera = { id: 'a', lat: 1, lon: 2, headingDeg: 0, fovDeg: 50, pitchDeg: 0, rangeM: 100, mountHeightM: 5 }, entries = { a: { status: 'ok', mountGroundM: 7, poseHash: poseHash(camera) } };
    assert.ok(Object.keys(loadGroundHeights(app)).length > 1000, 'the file the engine reads, before the step');
    assert.equal(joinGroundHeights([{ ...camera }], entries)[0].groundHeights.mountGroundM, 7, 'and sends');
    rmSync(join(app, file));
    assert.deepEqual(loadGroundHeights(app), {});
    assert.deepEqual(joinGroundHeights([{ ...camera }], loadGroundHeights(app)), [camera]);
  } finally { rmSync(app, { recursive: true, force: true }); }
  assert.ok(image.indexOf(step) > image.indexOf('rebrand-dist.mjs /app/dist'), 'after the page: its check compares with this file');
  // nothing tells the engine to read another copy (the server mounts this whole repo under /ga)
  for (const p of ['ops/deploy/map.Dockerfile', 'ops/deploy/gev-exclusion.env', 'ops/deploy/docker-compose.yml', 'ops/deploy/docker-compose.preview.yml']) assert.doesNotMatch(read(p), /CCTV_GROUND_HEIGHTS_FILE/, p);
});

test('on an upright phone the map slides up under every panel, sideways only under Context', () => {
  const css = ours.LAYER_CHECK_CSS;
  for (const rule of ['body.mobile-shell[data-mobile-sheet]{--ga-slide:clamp(', 'body.mobile-shell[data-mobile-sheet] :is(#cesiumContainer,#world-overlay-root){translate:', 'body.mobile-shell[data-mobile-sheet] #ga-above{display:block;']) assert.ok(css.includes(rule), rule);
  assert.match(css, /@media \(max-height:500px\)\{body\.mobile-shell\[data-mobile-sheet\]:not\(\[data-mobile-sheet="context"\]\)\{--ga-slide:0px\}/);
  assert.ok(ours.PHONE_DRAW_CSS.includes('body.mobile-shell[data-mobile-sheet] .gev-screen-whiteboard{translate:'), 'the name of a drawn shape goes with the map');
});

test('the Elevation tile counts from the sea, as the engine\'s own corner read-out does; before its table has loaded there is no tile', async () => {
  const geoid = await import('../../gev/src/data/geoid.js'); await geoid.ensureGeoidReady();
  // the two pieces as built: the table's function, and the tile
  const table = 'function D(e,t){if(!v)throw Error(`geoid.js: geoidHeight() called before ensureGeoidReady() resolved — await ensureGeoidReady() first.`);return T(e,t)}';
  const tile = 'var t;let n=[];return!we.value&&Number.isFinite((t=d.value)==null?void 0:t.groundM)&&n.push({label:U(`Elevation`),value:U(`{n} m`,{n:_i(Math.round(d.value.groundM))})}),n';
  const say = (code, groundM, [lat, lon], loaded = true) => { try { return new Function('v', 'T', 'we', 'd', 'U', '_i', code)(loaded, geoid.geoidHeight, {}, { value: { groundM, center: { lat, lon } } }, U, (n) => new Intl.NumberFormat('en').format(n))[0]?.value; } finally { delete globalThis.gaGeoid; } };
  const schiphol = [52.31, 4.76], brookhaven = [40.78, -72.91], built = table + tile, fixed = rebrand(built);
  assert.equal(say(built, 40, schiphol), '40 m', 'the engine');
  assert.deepEqual([say(fixed, 40, schiphol), say(fixed, -15, brookhaven)], ['-3 m', '17 m']);
  assert.equal(say(fixed, geoid.geoidHeight(...schiphol) - 0.2, schiphol), '0 m', 'never -0');
  assert.equal(say(fixed, 40, schiphol, false), undefined, 'no number rather than the wrong one');
  assert.equal(say(fixed, null, schiphol), undefined, 'no ground read: the engine has no tile either');
});

test('a ship with exactly the typed name leads, unless a place has that name', () => {
  // the engine's own function, as built (omnibarRows.js withEntities)
  const built = 'let CB=/^[a-z]{2,3}\\d{1,4}$/i,Ry=(s)=>s.toLowerCase(),rIe=(s)=>s===`Ramstein Air Base`;const n=(e)=>e.title;function u(e,t,r){if(!r||t.length<2||t.startsWith(`>`))return e;let i=CB.test(t.replace(/\\s+/g,``)),a=r(t.replace(/\\s+/g,i?``:` `),{limit:i?5:3}).map(e=>{var r;let i=n(e),a=((r=e.identity)==null?void 0:r.layerId)===`military-installations`,o=i.toLowerCase()===t.toLowerCase()||a&&Ry(i)===Ry(t);return{key:`entity:${e.key}`,kind:`entity`,icon:e.icon,identity:e.identity,exact:o,label:i,hint:e.layerName}}).map(e=>i&&!e.exact?{...e,loose:!0}:e);if(!a.length)return e;let o=e.findIndex(e=>e.kind===`place`),s=a.filter(e=>e.exact),c=s.filter(e=>{var t;return((t=e.identity)==null?void 0:t.layerId)===`military-installations`&&rIe(e.label)}),l=i?a:o===-1?s:c,u=[...i||o===-1?[]:s.filter(e=>!l.includes(e)),...a.filter(e=>!l.includes(e)&&!s.includes(e))],d=e.findIndex(e=>e.kind===`ask`),f=o===-1?d===-1?e.length:d:o+1;return[...l,...e.slice(0,f),...u,...e.slice(f)]}return u';
  const first = (code, line, place, ship = line) => new Function(code)()([{ kind: 'place', label: 'place', ...place }, { kind: 'ask', label: 'ask' }], line, () => [{ key: ship, title: ship, identity: { layerId: 'ais-live-vessels' } }])[0].label;
  const now = rebrand(built);
  assert.equal(first(built, 'FAIRPLAYER', { place: 'Fair Play Creek' }), 'place', 'the engine');
  assert.equal(first(now, 'FAIRPLAYER', { place: 'Fair Play Creek' }), 'FAIRPLAYER');
  assert.equal(first(now, 'fairplayer', { place: 'Fair Play Creek' }, 'FAIRPLAYER'), 'FAIRPLAYER');
  assert.equal(first(now, 'FAIRPLAY', { place: 'Fair Play Creek' }, 'FAIRPLAYER'), 'place', 'part of a name');
  for (const [line, place] of [['HAMBURG', { place: 'Hamburg' }], ['ALESUND', { place: 'Ålesund' }], ['JFK', { place: 'John F. Kennedy International Airport', airport: 'JFK' }]]) assert.equal(first(now, line, place), 'place', line);
  assert.match(gev('ui/omnibarRows.js'), /place: found\.name,/); assert.match(gev('ui/omnibarRows.js'), /place: airport\.name,\n\s+airport: code,/);
});

test('a phone on its side has the map over its whole width: no round mask there; upright and on a computer it stays', () => {
  const css = ours.SIDEWAYS_FIXES, at = css.indexOf('body.mobile-shell #scope-mask{display:none!important}');
  assert.ok(at > 0 && css.lastIndexOf('@media', at) === 0 && css.startsWith('@media (max-height:500px) and (pointer:coarse){'));
  assert.equal(Object.values(ours).filter((v) => typeof v === 'string').join('').split('#scope-mask').length, 2, 'nowhere else');
  assert.match(gev('scopeMask.js'), /_canvas\.id = 'scope-mask';/);
});

test('a wreck or an animal picked from a list has a pin while its card is open, never where its source hides the exact spot', async () => {
  let card, height = 85000, on = true, phone = false, tick; const up = new Map(), picks = [];
  const document = { addEventListener: (type, act) => type === 'gev:place-pick' && picks.push(act), querySelector: (q) => (q === '#entity-card[data-layer="place"]' && card?.layerId === 'place' ? { textContent: card.title } : null), createElement: () => ({ dataset: {}, addEventListener() {} }), body: { appendChild() {}, classList: { contains: () => phone } } };
  const window = { __godsEyeView: { dataManager: { isEnabled: () => on }, viewer: { camera: { positionCartographic: { get height() { return height; } } } } }, __gevAnnotations: { n: 0, annotate: async (spec) => { const id = ++window.__gevAnnotations.n; up.set(id, `${spec.label}@${spec.latitude},${spec.longitude}`); return { ids: [id] }; }, remove: (id) => up.delete(id) } };
  new Function('document', 'window', 'globalThis', 'Cesium', 'setInterval', ours.PHONE_HELP_JS)(document, window, { gaOpenCard: () => card }, {}, (act) => { tick = act; });
  const pins = async (next) => { card = next; for (let i = 0; i < 3; i++) { tick(); await new Promise(setImmediate); } return [...up.values()]; };
  const wreck = { layerId: 'shipwrecks', title: 'HMS Glatton', lat: 51.1, lon: 1.3 }, animal = { layerId: 'wildlife-sightings', title: 'Fiery Skimmer', lat: -33, lon: 151, obscured: false, positionUnconfirmed: false };
  assert.deepEqual(await pins(null), []);
  assert.deepEqual(await pins(wreck), ['HMS Glatton@51.1,1.3'], 'from 85 km up, where FLY TO stops'); assert.equal(window.__gevAnnotations.n, 1, 'one, not one a second');
  assert.deepEqual(await pins(animal), ['Fiery Skimmer@-33,151'], 'the next pick takes it over');
  for (const hidden of [{ ...animal, obscured: true }, { ...animal, positionUnconfirmed: true }, { ...animal, lat: null }, { ...animal, layerId: 'flights' }]) assert.deepEqual(await pins(hidden), [], JSON.stringify(hidden));
  on = false; assert.deepEqual(await pins(animal), [], 'its layer off'); on = true;
  phone = true; assert.deepEqual([await pins(wreck), await pins(animal)], [['HMS Glatton@51.1,1.3'], ['@-33,151']], 'a phone: an animal has its photo card beside the pin'); phone = false;
  assert.deepEqual(await pins(null), [], 'the card closed');
  // the place picked in the search before is not marked again by another card
  height = 500; picks.forEach((act) => act({ detail: { name: 'Hospital', latitude: 1, longitude: 2 } }));
  assert.deepEqual(await pins({ layerId: 'place', title: 'Hospital' }), ['Hospital@1,2']); assert.deepEqual(await pins(wreck), ['HMS Glatton@51.1,1.3']);
  assert.match(gev('data/entityContext.js'), /obscured:\n\s+wildlife && \(record\?\.obscured/); assert.match(gev('data/entityContext.js'), /positionUnconfirmed:\n\s+\(wildlife && !record\)/);
});

test('switching Cameras on asks for no ground heights ahead; a camera in view still gets its ground, the engine\'s own way', async () => {
  const built = 'let b=n.ground.resolveGroundPriors(v),x=await Promise.race([b,new Promise(e=>setTimeout(()=>e(null),8))]);return v.map((r,t)=>n.ground.shippedGroundPrior(r)||(x==null?void 0:x[t])||null).concat(!!x)';
  let asked = 0; const run = (code) => new (Object.getPrototypeOf(async () => {}).constructor)('n', 'v', code)({ ground: { shippedGroundPrior: () => null, resolveGroundPriors: async (all) => { asked += all.length; return all.map(() => 1); } } }, ['a', 'b']);
  await run(built); assert.equal(asked, 2, 'the engine');
  assert.deepEqual(await run(rebrand(built)), [null, null, true], 'an answer at once: no wait, nothing applied later'); assert.equal(asked, 2);
  assert.match(gev('layers/cctv/rendering.js'), /const unanswered =\n\s+!Number\.isFinite\(prior\?\.ellipsoid\)/, 'a camera without a height takes the drawn ground as it comes into view');
});

test('the count near a searched place says what it counts', () => {
  const built = 'return [e].map(e=>{let m=a.empty,y=a.beyondOnly,v=``,_={};return{beyondOnly:y,id:e.layerId,name:1,icon:e.icon,headline:_i(5),scope:e.readFailed||e.loading||h.value?``:_.overheadOnly?v:_.both?[f(`nearby`),v].join(` · `):f(m||y?`none`:`nearby`),bar:e.bar??zV(e.breakdown,1)}})[0].scope;let q=0,D=$(()=>h.value?U(`Outside the swath`):U(`Beyond {n} km`,{n:_i(g.value)}))';
  // D stands before its use here: in the card it is read later than it is made
  const scope = (code, layerId, a = {}, status = '') => { globalThis.__godsEyeView = { dataManager: { layers: new Map([['bikeshare', { module: { getStats: () => ({ statusMessage: status }) } }]]) } }; try { const [use, make] = code.split(';let q=0,D='); return new Function('e', 'a', 'h', 'g', 'U', '_i', '$', 'zV', 'f', `var D=${make};${use}`)({ layerId }, a, {}, { value: 250 }, U, String, (get) => ({ get value() { return get(); } }), () => 0, (s) => ({ none: 'None nearby', nearby: 'Within 250 km of Atlanta', loaded: 'Loaded' })[s]); } finally { delete globalThis.__godsEyeView; } };
  const now = rebrand(built), high = 'Fly below 48 km to a covered city';
  assert.deepEqual([scope(built, 'local-dams', { beyondOnly: true }), scope(now, 'local-dams', { beyondOnly: true })], ['None nearby', 'Beyond 250 km']);
  for (const layer of ['alpr-cameras', 'traffic']) { assert.equal(scope(now, layer), 'Loaded'); assert.equal(scope(now, layer, { empty: true }), 'None nearby'); assert.equal(scope(now, layer, { beyondOnly: true }), 'Beyond 250 km'); }
  assert.deepEqual([scope(now, 'bikeshare', { empty: true }, high), scope(now, 'bikeshare', { empty: true }, 'No bike share here yet · 90 systems available'), scope(now, 'bikeshare'), scope(now, 'local-dams', { empty: true }, high)], [high, 'None nearby', 'Within 250 km of Atlanta', 'None nearby']);
  assert.match(gev('layers/bikeshare/controls.js'), /`Fly below \$\{/); assert.match(gev('ui/inspectorSpatialIndex.js'), /scope === 'loaded'\) return t\('Loaded'/);
  for (const language of ['de', 'ar', 'he', 'zh-CN']) { const words = JSON.parse(read(`gev/src/i18n/locales/${language}.json`)); assert.ok(words['Fly below {km} km to a covered city'] && words['Beyond {n} km'], language); }
});

test('a wrong address on the map\'s own host leads to our page or back to the map, and nothing new reaches the engine', () => {
  const conf = read('ops/proxy/nginx.allowlist.conf'), [, rule, to] = /\$site_page \{ default ""; "~(\S+\[ \]\S+)" "([^"]+)"; \}/.exec(conf), page = new RegExp(rule.replace('[ ]', ' '));
  const goes = (line) => { const m = page.exec(line); return m ? to.replace('$site_name', m.groups.site_name) : ''; };
  for (const name of ['about', 'privacy', 'sources']) for (const tail of ['', '/', '?x=1', '/?x=1']) assert.equal(goes(`GET /${name}${tail}`), `https://godsatlas.com/${name}/`);
  for (const line of ['GET /', 'GET /src/', 'GET /privacy/../api', 'GET /privacy/x', 'GET /api/privacy', 'GET /privacyx', 'POST /privacy', 'HEAD /about', 'GET //about', 'GET /https://evil.example/about']) assert.equal(goes(line), '', line);
  const server = conf.slice(conf.indexOf('  server {')), order = ['return 403 "PROXY_DENY bad-uri', 'return 403 "PROXY_DENY non-canonical-path', 'return 403 "PROXY_DENY restricted-asset', 'if ($site_page) { return 302 $site_page; }', 'if ($route_ok = 0) { return 403; }', 'error_page 403 @lost;', 'location @lost {', 'location / {'].map((s) => server.indexOf(s));
  assert.ok(order.every((at, i) => at > 0 && (!i || at > order[i - 1])), order.join());
  const lost = /location @lost \{([^}]*)\}/.exec(server)[1];
  assert.match(lost, /^ default_type text\/html; return 403 "<!-- PROXY_DENY not-allowlisted -->[^"]*href=\/>Open the map<\/a>[^"]*"; $/, 'answers by itself: no proxy_pass, no root, still a 403');
  assert.doesNotMatch(conf, /proxy_intercept_errors on/, 'a 403 of the engine stays the engine\'s');
});

test('the altitude scale has its higher numbers higher up, like the speed scale beside it', async () => {
  const { altitudeRulerTicks } = await import('../../gev/src/cockpitMath.js');
  const built = '.cockpit-altitude-rim-scale>span{top:calc(50% + (var(--slot) * 8%));right:calc(7px + 1px);color:rgb(var(--x) / .68);transform:translateY(-50%) rotateZ(calc(var(--slot) * -1.7deg));transform-origin:100%}', speed = '.cockpit-speed-rim .cockpit-altitude-rim-scale>span{right:auto;top:calc(50% - (var(--slot) * 8%));transform:translateY(-50%) rotateZ(calc(var(--slot) * 1.7deg))}';
  const top = (css, slot) => { const [, sign] = /top:calc\(50% ([+-]) \(var\(--slot\) \* 8%\)\)/.exec(css); return 50 + (sign === '-' ? -8 : 8) * slot; }, tilt = (css) => +/var\(--slot\) \* (-?1\.7)deg/.exec(css)[1];
  const rises = (css) => { const ticks = altitudeRulerTicks(39000, 9).toSorted((a, b) => a.valueFt - b.valueFt); return ticks.every((t, i) => !i || top(css, t.slot) < top(css, ticks[i - 1].slot)); };
  assert.deepEqual([rises(built), rises(rebrand(built)), rises(speed)], [false, true, true]);
  assert.deepEqual([tilt(built), tilt(rebrand(built))], [-1.7, 1.7], 'each mark still lies along the ring');
  assert.equal(rebrand(speed), speed);
});

test('a story shows its own layers only; the visitor\'s come back by the engine\'s own restore, his route is hidden and shown again', () => {
  const story = 'let s=()=>{w&&(w.ranScene=w.playedScene=!0),document.body.classList.add(`stories-scene`),C=ue(h,o,{onTick:dt}),yt(),ot(),(r||!t)&&C.seek(r,{reloadShot:!0}),t&&C.play()};s()', drop = 'function ut(){document.body.classList.remove(`stories-scene`),st(),C==null||C.destroy(),C=null}ut()';
  const layer = 'var i=!1;const L={enable(t){i=!0,v&&(v.steps.show=!0),n.setVisible(mv,!0),n.setVisible(hv,!0),De(t),e.picking.registerPickOwner(`directions`,e=>typeof e==`string`),R()},disable(){i=!1}};return L';
  const shown = { steps: { show: false }, markers: { show: true }, route: { show: true } }, names = {}, off = [], log = [], body = { classList: { add: () => log.push('scene'), remove: () => log.push('end') } };
  const route = new Function('v', 'n', 'mv', 'hv', 'De', 'e', 'R', rebrand(layer))(shown, { setVisible: (k, on) => { names[k] = on; } }, 'step', 'marks', () => {}, { picking: { registerPickOwner() {} } }, () => {});
  const visible = () => [...Object.values(shown).map((s) => s.show), ...Object.values(names)];
  const on = (...ids) => ids.map((id) => ({ id, enabled: true }));
  const play = (code) => new Function('document', 'w', 'h', 'o', 'dt', 'yt', 'ue', 'ot', 'r', 't', `let C;${code}`)({ body }, {}, { getScene: (id) => id === 'orbital' && { shots: [{ layers: { satellites: { enabled: true } } }, {}, { layers: { flights: { enabled: false } } }] }, dataManager: { getAll: () => [...on('satellites', 'flights', 'cctv', 'library:x', 'directions'), { id: 'radio', enabled: false }], setEnabled: (...a) => { log.push('off'); off.push(a); } } }, { sceneId: 'orbital' }, null, () => {}, () => ({ play: () => log.push('play') }), () => {}, 0, true);
  const end = (code) => new Function('document', 'st', `let C=null;${code}`)({ body }, () => {});
  try {
    route.enable(); assert.deepEqual(visible(), [true, true, true, true, true]);
    play(story); assert.deepEqual(off, [], 'the engine');
    log.length = 0; play(rebrand(story));
    assert.deepEqual(off, [['cctv', false, { origin: 'scene' }], ['library:x', false, { origin: 'scene' }]], 'only what is on and no shot names; never the route, which would be lost');
    assert.deepEqual(log, ['scene', 'play', 'off', 'off'], 'once it runs: the automatic layers are waiting then, and come back after it');
    assert.deepEqual(visible(), [false, false, false, false, false]);
    end(rebrand(drop)); assert.deepEqual(visible(), [true, true, true, true, true]);
    route.disable(); globalThis.gaHideRoute(true); globalThis.gaHideRoute(false); assert.deepEqual(visible(), [false, true, true, false, false], 'switched off meanwhile: as the engine has it');
  } finally { delete globalThis.gaHideRoute; }
  play(rebrand(story)); end(rebrand(drop)); // no route was ever drawn: no error
  assert.match(gev('smartLayers/controller.js'), /wasPaused &&\n\s+origin !== LAYER_RESTORE_ORIGINS\.share &&\n\s+autoActiveIds\.has\(layerId\)/); assert.match(gev('app/smartLayersPause.js'), /sceneDirector\?\.running \|\|/);
  assert.match(gev('stories/controller.js'), /if \(saved\) saved\.ranScene = saved\.playedScene = true;/); assert.match(gev('layers/directions/index.js'), /function clearAll\(\) \{[\s\S]{0,300}_a = null;/);
});

test('a cockpit warning keeps clear of its time', () => {
  assert.ok(ours.RIDE_CORNER.endsWith('}}.cockpit-signal-list li.warning strong{padding-inline-end:56px}'), 'on every screen');
  assert.match(gev('ui/styles/cockpit-panels.css'), /\.cockpit-signal-list time \{\n\s+position: absolute;\n\s+top: 6px;\n\s+inset-inline-end: 28px;/);
  assert.match(gev('ui/views/panels/CockpitSignalList.vue'), /<strong v-else>\{\{ row\.title \}\}<\/strong>/);
});

test('text slips: the maker once, 189 km S, a long count on its own line, one unit for a train', () => {
  const type = (code, typeName) => new Function('t', 'e', 'A3', `${code};return t.typeName`)({}, { typeName }, (a, b) => a || b), stored = 't.typeName=A3(e.typeName,t.typeName)||null';
  for (const [was, is] of [['Boeing BOEING 737-8200', 'Boeing 737-8200'], ['McDonnell Douglas MCDONNELL DOUGLAS MD-11', 'McDonnell Douglas MD-11'], ['Airbus A320', 'Airbus A320'], ['Boeing Boeingstar 1', 'Boeing Boeingstar 1'], [undefined, null]]) assert.equal(type(rebrand(stored), was), is);
  assert.equal(type(stored, 'Boeing BOEING 737-8200'), 'Boeing BOEING 737-8200', 'the engine');

  const where = 'e.distanceKm>=.05&&e.direction?(q(),J(_m,{key:0},[Z(G(K(U)(e.direction)),1)],64)):0', line = (code) => new Function('e', 'q', 'J', '_m', 'Z', 'G', 'K', 'U', `return ${code}`)({ distanceKm: 189, direction: 'S' }, () => {}, (a, b, [text]) => text, 0, (s) => s, String, (f) => f, (s) => s);
  assert.deepEqual([line(where), line(rebrand(where))], ['S', ' S']);

  const row = '{"data-count-empty":t.count.empty,"data-count-cap":t.count.cap}', own = (code, text, cap = false) => new Function('t', `return ${code}`)({ count: { text, cap } })['data-count-cap'];
  assert.deepEqual([own(row, '1500 nearby · 1500 on screen'), own(rebrand(row), '1500 nearby · 1500 on screen'), own(rebrand(row), '10.2K'), own(rebrand(row), '9.9K of 10K', true), own(rebrand(row), '123,456,789')], [false, true, false, true, false]);

  const chart = 'G(K(U)(`{n} kt`,{n:K(_i)(Math.round(s.value[s.value.length-1]))}))', speed = (code, kind) => { globalThis.gaOpenCard = () => kind && { kind }; try { return new Function('G', 'K', 'U', '_i', 's', `return ${code}`)((s) => s, (f) => f, U, String, { value: [9, 1.08] }); } finally { delete globalThis.gaOpenCard; } };
  assert.equal(speed(chart, 'train'), '1 kt', 'the engine, for 2 km/h');
  assert.deepEqual(['train', 'vehicle', 'vessel', null].map((kind) => speed(rebrand(chart), kind)), ['2 km/h', '2 km/h', '1 kt', '1 kt']);
  assert.match(gev('data/entityContext.js'), /rail: \{\n\s+kind: msg\('train'\)/);
});

test('Privacy and Contact hide together in the clean view, a ride, a recording and a story', () => {
  const [, modes, menus] = /^:is\(([^)]*)\) #ga-links,body:has\((.*)\) #ga-links\{display:none!important\}$/.exec(ours.ABOUT_CSS);
  for (const mode of ['.ui-clean-view', '.cockpit-mode', '.recording-mode', '.scene-playback-mode', '.stories-mode', '.ui-embed']) assert.ok(modes.split(',').includes(mode), mode);
  assert.ok(menus.includes('.corner-picker.is-open'));
});

test('a story\'s words can be read over snow, and its dead microphone is gone', () => {
  assert.match(ours.STORIES_PHONE, /\}#gev-stories :is\(\.h-tag,\.st-map \.ov-clock\)\{background:#000a!important;box-shadow:0 0 0 5px #000a;text-shadow:none\}$/);
  for (const name of ['h-tag', 'st-map .ov-clock']) assert.ok(gev('ui/styles/stories.css').includes(`.${name} {`), name);
  assert.match(ours.HIDE_AI_BUTTONS, /,#gev-stories \.cx-ic\[disabled\]\{display:none!important\}/);
  assert.match(gev('ui/views/stories/StoryContext.vue'), /class="cx-ic"\n\s+disabled\n\s+:aria-label="t\('Voice search \(not in this build\)'\)"/);
});

test('the bubble of a bus or train is titled with its number, like its card; what follows and looks up the trail still has the whole id', async () => {
  const { buildTransitSelectionCopy } = await import('../../gev/src/layers/transit/policy.js');
  const bus = { id: 'VYX:VehicleRef:5361562' }, train = { id: '518-2027-01-01' };
  assert.match(buildTransitSelectionCopy({ name: 'Entur', region: 'Norway' }, bus, 'bus', 0).title, /Vehicle VYX:VehicleRef:5361562$/, 'the engine');
  // both titles and the second line, as built
  const t = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]), run = (code, ...a) => new Function('e', 't', 'o', 'n', 'i', `return ${code}`)(...a);
  const title = '`${t.routeId?1:o(`Vehicle {vehicle}`,{vehicle:t.label||t.id})}`', rail = '`${n(`Vehicle {vehicle}`,{vehicle:i||e.id})}`', line = '`${t(`Vehicle {vehicle}`,{vehicle:e.id})}${e.label&&e.label!==e.id?` · ${e.label}`:``}`';
  for (const [id, said] of [[bus.id, '5361562'], ['22/1200', '22/1200'], [42, '42']]) { assert.equal(run(rebrand(title), 0, { id }, t), `Vehicle ${said}`); assert.equal(run(rebrand(line), { id }, t), `Vehicle ${said}`, 'the second line'); }
  assert.equal(run(rebrand(title), 0, { ...bus, label: '1813' }, t), 'Vehicle 1813', 'its own label first');
  assert.deepEqual([run(rail, train, 0, 0, t, ''), run(rebrand(rail), train, 0, 0, t, ''), run(rebrand(rail), train, 0, 0, t, 'IC 5')], ['Vehicle 518-2027-01-01', 'Vehicle 518', 'Vehicle IC 5']);
  // the list hands on what it always did: the whole id, or a label of its own
  const row = (c) => new Function('c', 's', `return ${rebrand('{id:c.label||c.id||s.key,label:c.label||null}')}`)(c, {});
  assert.deepEqual(row(bus), { id: bus.id, label: '5361562' });
  assert.match(gev('layers/transit/selection.js'), /if \(record\.label !== name && String\(record\.id \?\? ''\) !== name\) continue;\n\s+if \(found !== null\) return null;/, 'why the number is not made the label');
});
