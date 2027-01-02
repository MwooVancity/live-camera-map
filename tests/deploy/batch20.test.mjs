// Batch 20 (01-01): seven faults of the live check of batches 15 to 17. Each rule runs on the engine's own text as built on 01-01 or on its own functions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as ours from '../../ops/deploy/rebrand-dist.mjs';
import { ONCE, MUST, MUST_MATCH } from '../../ops/deploy/check-built-map.mjs';
import { LAYER_NAME_KEYS } from '../../gev/src/ui/layerNames.js';
const { rebrand } = ours, root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replaceAll('\r\n', '\n'), gev = (p) => read('gev/src/' + p);

// 1
test('the search box does not jump when the time bar comes: its room is there from the start of a visit that opens on the globe, and only there', () => {
  const start = (hash) => { const page = { className: 'x', hasAttribute: () => false, removeAttribute() {} }; new Function('window', 'document', 'OffscreenCanvas', 'AbortSignal', 'addEventListener', 'setTimeout', 'location', 'localStorage', 'navigator', ours.START_JS)({}, { documentElement: page }, class {}, AbortSignal, () => {}, () => {}, { search: '', hash }, { getItem: () => null }, { language: 'en' }); return page.className.split(' '); };
  assert.deepEqual(start(''), ['x', 'ga-room']); assert.deepEqual(start('#v=2&lat=51&lon=0&alt=3000&l=c'), ['x'], 'a link opens near the ground, where often no bar comes');
  const css = ours.TIME_BAR_ROOM, bar = gev('ui/styles/world-timeline.css');
  const [, room] = /body\.mobile-shell:is\(\.has-world-timeline \*, #world-timeline\) \{[^}]*--world-timeline-lift: (\d+px);/.exec(bar);
  assert.ok(css.includes(`@keyframes ga-room{from,to{--world-timeline-lift:${room}}}`), 'as much as the engine gives it');
  assert.ok(css.includes('html.ga-room:has(>.mobile-shell){animation:ga-room 20s}'), 'a phone only; on <html>, so the value the engine writes on <body> wins at once, and the sheet\'s own animation on <body> is not touched');
  assert.ok(css.includes('html.ga-room:has(#loading-screen:not(.hidden)){animation-play-state:paused}'), 'a slow phone: the time counts from the first look at the map');
  assert.match(gev('ui/views/panels/WorldTimeline.vue'), /const \{ body \} = document;[^]*?body\.style\.setProperty\(\n\s+'--world-timeline-lift',/); assert.match(read('gev/index.html'), /id="loading-screen"/);
  assert.match(read('ops/deploy/rebrand-dist.mjs'), /\$\{SMALL_SLIPS\}\$\{TIME_BAR_ROOM\}/, 'it is in the page');
});

// 2
const LINE = 'if(T)return[o];if(O)return[o,1];if(!w.length)return u(S([...p(e),o]),t,a);let[M]=w,N=w.find(e=>e.kind===`place`);if(w.length===1&&M.kind===`place`)return b.length||x.length?u(S([...p(j(M.place)).slice(0,2),o]),t,a):u([...p(j(M.place)),...r(t).slice(0,2).map(e=>JB(e)),o],t,a);return`more`';
const layers = [...Object.entries(LAYER_NAME_KEYS).map(([id, name]) => ({ id, name, shown: id === 'weather-radar' ? 'Rain radar · US' : name })), { id: 'library:iceland', name: 'Iceland road weather stations', shown: 'Iceland road weather stations' }, { id: 'library:gamma', name: 'Gamma dose rate, Germany', shown: 'Gamma dose rate, Germany' }];
const found = (s) => layers.filter((l) => l.id.startsWith(s.toLowerCase()) || l.shown.toLowerCase().includes(s.toLowerCase())); // as the engine's list: inner names have hyphens
const first = (code, t) => { const r = new Function('T', 'O', 'w', 'u', 'S', 'p', 'e', 'o', 't', 'a', 'b', 'x', 'r', 'j', 'JB', code)(0, 0, [{ kind: 'place', place: t }], (l) => l, (l) => l, (s) => [1, 2, 3].map((n) => ({ kind: 'place', label: s + n })), t, { kind: 'ask' }, t, null, [], [], found, (s) => s, (l, enabled = true, { best = false } = {}) => ({ kind: 'layer', id: l.id, enabled, best })); return [r[0].id ?? r[0].kind, r.length]; };
test('the name of a layer as people write it is that layer, not a town: without its brackets, its inner name with spaces, military bases', () => {
  const now = rebrand(LINE);
  for (const [t, id] of [['space missions', 'rocket-launches'], ['Rocket Launches', 'rocket-launches'], ['weather radar', 'weather-radar'], ['rain radar', 'weather-radar'], ['temporary flight restrictions', 'us-tfr'], ['military bases', 'military-installations'], ['Military Bases', 'military-installations'], ['bases', 'military-installations'], ['iceland road weather stations', 'library:iceland'], ['gamma dose rate, germany', 'library:gamma']]) { assert.equal(first(LINE, t)[0], 'place', `the engine: ${t}`); assert.deepEqual(first(now, t), [id, 4], t); }
  for (const t of ['Edwards Air Force Base', 'Military Base', 'Ramstein Air Base', 'iceland road weather', 'Iceland', 'Germany', 'Space', 'New York City']) assert.deepEqual(first(now, t), first(LINE, t), t);
});

// 3
const CLEAR = 'let t={value:{key:`place:Seattle`}},F;function mn({dismiss:r=!1}={}){t.value=null}globalThis.gaOpenCard=()=>t.value;return t';
const withCard = async (act) => { const t = new Function(rebrand(CLEAR))(); try { await act(t); return t.value?.key ?? null; } finally { delete globalThis.gaCloseCard; delete globalThis.gaOpenCard; } };
test('"shipwrecks near Dover" closes the card of the search before once it is there; not when the place was not found, and not a card opened on the way', async () => {
  const PLAN = 'let e;if(a)e=await a(`fly_to_location`,{query:r.place,waitForArrival:!0});else{throw Error()}return e';
  const run = (code, a) => new Function('a', 'r', `return(async()=>{${code}})()`)(a, { place: 'Dover' });
  assert.equal(await withCard(() => run(PLAN, async () => ({ ok: true }))), 'place:Seattle', 'the engine');
  assert.equal(await withCard(async () => assert.deepEqual(await run(rebrand(PLAN), async () => ({ ok: true })), { ok: true })), null);
  for (const answer of [{ ok: false }, undefined, { ok: false, cancelled: true }]) assert.equal(await withCard(() => run(rebrand(PLAN), async () => answer)), 'place:Seattle');
  assert.equal(await withCard((t) => run(rebrand(PLAN), async () => { t.value = { key: 'shipwrecks:1' }; return { ok: true }; })), 'shipwrecks:1');
  assert.equal(await withCard((t) => { t.value = null; return run(rebrand(PLAN), async () => { t.value = { key: 'shipwrecks:1' }; return { ok: true }; }); }), 'shipwrecks:1');
  await assert.rejects(run(rebrand(PLAN), null), 'without the engine\'s runner its own search runs, as before');
});
test('the same line with the layer already on is another row, "Show Shipwrecks in Dover": it closes the old card too; a place keeps its own way', async () => {
  const ROW = 'if(e.kind===`count-show`||e.kind===`place`){let a=e.place;if(!Le())return;if(e.kind===`place`){Re({name:a,query:a},x,o);return}}else if(e.kind===`layer`)await At(e.id)';
  const run = (code, kind, owns = true) => new Function('e', 'Le', 'Re', 'x', 'o', 'At', `return(async()=>{${code}})()`)({ kind, place: 'Dover' }, () => owns, () => {}, 0, 0, () => {});
  assert.equal(await withCard(() => run(ROW, 'count-show')), 'place:Seattle', 'the engine'); assert.equal(await withCard(() => run(rebrand(ROW), 'count-show')), null);
  for (const [kind, owns] of [['count-show', false], ['place', true], ['layer', true]]) assert.equal(await withCard(() => run(rebrand(ROW), kind, owns)), 'place:Seattle', kind);
  assert.match(gev('ui/views/panels/Omnibar.vue'), /function ownsPlaceChoice\(current, selection\) \{\n\s+return current === generation && entityCard\.selectionGeneration\(\) === selection;/);
});
test('ZOOM to a library set closes the open card; refused, inside a cockpit, it does not', async () => {
  const ZOOM = 'return({zoomTo:e=>O.runImmediateNavigation(`layer`,()=>t(C,e))!==!1}).zoomTo(1)';
  const zoom = (code, answer) => new Function('O', 't', 'C', code)({ runImmediateNavigation: (_, fly) => (answer === false ? false : fly()) }, () => true, 0);
  assert.equal(await withCard(() => zoom(ZOOM)), 'place:Seattle', 'the engine');
  assert.equal(await withCard(() => assert.equal(zoom(rebrand(ZOOM)), true)), null); assert.equal(await withCard(() => assert.equal(zoom(rebrand(ZOOM), false), false)), 'place:Seattle');
  assert.equal(zoom(rebrand(ZOOM)), true, 'nothing to close yet');
  assert.match(gev('ui/stores/entityCard.js'), /function clear\(\{ dismiss = false \} = \{\}\) \{\n\s+cancelMapPick\(card\.value\);/);
});

// 4
test('a second wreck picked from the list has the box; the first one\'s goes', async () => {
  const LAYER = 'let v=`a`;const d=new Map([[`a`,{id:`a`}],[`b`,{id:`b`}]]),shown=[];function D(){return!0}function A(e){return!!e}function I(){v=null;shown.push(`closed`)}function F(){if(!D())return;let e=v?d.get(v):null;if(!A(e)){I();return}let{title:n,details:r,link:a}=wxt(e);b=a&&i?a:null;let o=efe({id:`shipwreck-card:${e.id}`});shown.push(o.id)}return shown';
  const make = (code) => new Function('wxt', 'efe', 'i', 'b', code)(() => ({}), (o) => o, null, null);
  make(LAYER); assert.equal(globalThis.gaWreck, undefined, 'the engine has no such door');
  const shown = make(rebrand(LAYER)); try { for (const id of ['a', 'gone', undefined, 'b', 'b']) globalThis.gaWreck(id); assert.deepEqual(shown, ['shipwreck-card:b'], 'once, and only a wreck the map has'); } finally { delete globalThis.gaWreck; }
  // asked once for each card: a box the visitor tapped away does not come back every second
  let card = null, tick; const asked = [], document = { addEventListener() {}, querySelector: () => null, createElement: () => ({ dataset: {}, addEventListener() {} }), body: { appendChild() {}, classList: { contains: () => true } } };
  const window = { __godsEyeView: { dataManager: { isEnabled: () => true }, viewer: {} }, __gevAnnotations: { annotate: async () => ({ ids: [1] }), remove() {} } };
  new Function('document', 'window', 'globalThis', 'Cesium', 'setInterval', ours.PHONE_HELP_JS)(document, window, { gaOpenCard: () => card, gaWreck: (id) => asked.push(id) }, {}, (act) => { tick = act; });
  for (const [id, lat] of [['a', 51], ['b', 52]]) { card = { layerId: 'shipwrecks', title: 'W', lat, lon: 1, identity: { id } }; for (let i = 0; i < 3; i++) { tick(); await new Promise(setImmediate); } }
  card = { layerId: 'flights', lat: 1, lon: 1, identity: { id: 'x' } }; tick(); assert.deepEqual(asked, ['a', 'b']);
});

// 5
test('two fingers on the map above an open card do not enlarge the page; text in the card still can be', () => {
  assert.ok(ours.LAYER_CHECK_CSS.includes('}#mobile-sheet-backdrop{touch-action:none}')); assert.equal(ours.LAYER_CHECK_CSS.split('touch-action').length, 2);
  assert.doesNotMatch(/#mobile-sheet-backdrop:not\(\[hidden\]\) \{([^}]*)\}/.exec(gev('ui/styles/mobile-shell.css'))[1], /touch-action/, 'the engine does it itself now: take ours out');
});

// 6
test('no black box behind the logo on a phone after the green button; its stops keep the whole map, without the round mask', () => {
  assert.ok(ours.PHONE_CUTS.includes('body.mobile-shell #title-bar h1::before{display:none!important}')); assert.match(ours.TOUR_JS, /&sc=0`/, 'with the mask a computer shows half a map');
  assert.match(gev('ui/styles/overlays.css'), /:root\[data-scope-mask='off'\] #title-bar h1::before \{[^}]*background: rgb/);
  assert.match(gev('ui/styles/mobile-shell.css'), /body\.mobile-shell #title-bar h1 > :not\(\.title-logo\),/, 'only the logo is left there');
});

// 8
test('the map calls a launch what its card calls it, in all three tags; without a mission the rocket', () => {
  const SITE = '{let r=D2(e==null?void 0:e.name,26).toUpperCase(),i=1;return r}', REPLAY = 'let y=D2(r.name,22).toUpperCase(),b=1;return y', PAYLOAD = 'return v?n.overlays.shortMissionLabel(v.name,22).toUpperCase():`EST. ORBIT POSITION`';
  const cut = (s, n) => String(s ?? 'launch').slice(0, n), say = (code, l) => new Function('e', 'r', 'v', 'D2', 'n', code)(l, l, l, cut, { overlays: { shortMissionLabel: cut } });
  const launch = { name: 'Falcon 9 Block 5', missionName: 'OneWeb 21' };
  for (const code of [SITE, REPLAY, PAYLOAD]) { assert.equal(say(code, launch), 'FALCON 9 BLOCK 5', 'the engine'); assert.equal(say(rebrand(code), launch), 'ONEWEB 21'); assert.equal(say(rebrand(code), { ...launch, missionName: null }), 'FALCON 9 BLOCK 5'); }
  assert.equal(say(rebrand(SITE), null), 'LAUNCH'); assert.match(gev('layers/launches/model.js'), /missionName: launch\.mission\?\.name \|\| null,/);
});

test('the build stops when one of these rules no longer fits', () => {
  for (const mark of ['close-card', 'plan-closes', 'count-closes', 'zoom-closes', 'wreck-box']) assert.ok(ONCE.includes(`/*ga-${mark}*/`), mark);
  assert.ok(MUST.includes(ours.TIME_BAR_ROOM)); assert.ok(MUST.includes('#mobile-sheet-backdrop{touch-action:none}'));
  const tags = MUST_MATCH.find((r) => r.source.includes('ga-tag-name')); assert.ok(tags.test('/*ga-tag-name*/ '.repeat(3)) && !tags.test('/*ga-tag-name*/ '.repeat(2)));
});
