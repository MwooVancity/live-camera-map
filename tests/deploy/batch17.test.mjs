// Batch 17 (01-01): small map repairs, each run on the engine's own text as built on 01-01 or on its own functions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as ours from '../../ops/deploy/rebrand-dist.mjs';
import { ONCE } from '../../ops/deploy/check-built-map.mjs';
const { rebrand } = ours, root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replaceAll('\r\n', '\n'), gev = (p) => read('gev/src/' + p);
const U = (text, values = {}) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);

test('an everyday word and Enter is its layer, not a village of that name; a word we have no layer for stays a place', () => {
  const table = `=${/export const ALIASES = (Object\.freeze\(\{[^]*?)  \/\/ "Satellite imagery"/.exec(gev('ui/omnibarRows.js'))[1].replace(/\n */g, '').replace(/: \[/g, ':[')}})`;
  const words = (code) => { delete globalThis.gaWords; try { return new Function(`let zB${code};return zB`)(); } finally { delete globalThis.gaWords; } }, now = words(rebrand(table)), names = gev('data/layerState.js');
  for (const [word, id] of Object.entries({ animals: 'wildlife-sightings', birds: 'wildlife-sightings', whales: 'wildlife-sightings', wrecks: 'shipwrecks', radar: 'weather-radar', bases: 'military-installations', airspace: 'drone-airspace', pollution: 'air-quality' })) {
    assert.equal(words(table)[word], undefined, `the engine knows ${word} itself now: take ours out`); assert.deepEqual(now[word], [id]); assert.ok(names.includes(`id: '${id}',`), id);
  }
  for (const word of ['volcano', 'snow', 'waves', 'smoke', 'drones']) assert.equal(now[word], undefined, word);
  assert.match(gev('ui/omnibarRows.js'), /needle\.length >= 4 && ALIASES\[`\$\{needle\}s`\]/, 'so bird, animal and whale too');
});

test('"shipwrecks near Dover" and "nearest plane to Dover" ask for the place as the list does: by its name alone; a named city still leads', async () => {
  const built = 'd=await o.geocode(t,{bias:n.bias||NTe(e),signal:s})';
  const asked = async (code, n) => { let got; await new Function('o', 't', 'n', 'NTe', 'e', 's', `return (async()=>{let d;${code}})()`)({ geocode: async (_, { bias }) => { got = bias; } }, 'Dover', n, () => 'round Seattle', 0, 0); return got; };
  assert.deepEqual([await asked(built, {}), await asked(rebrand(built), {}), await asked(rebrand(built), { bias: 'Austin' })], ['round Seattle', undefined, 'Austin']);
  assert.match(gev('locations.js'), /placeSearch\.geocode\(query, \{\n\s+bias: options\.bias \|\| viewportBias\(viewer\),/);
  assert.match(gev('search/placeSuggestions.js'), /photonSearchUrl\(text, \{ endpoint: resolvedEndpoint, limit \}\)/, 'the list: no position');
  const actions = gev('voice/gevActions.js'); assert.match(actions, /const \{ place \} = await placeSearch\.geocode\(query, \{ signal \}\);/, 'Radio: no position'); assert.match(actions, /args\.locationQuery \? \{ query: args\.locationQuery \} : \{\}/, 'nearest plane: the same flight');
});

test('Denver: the card says the line its bubble says; a Dutch vehicle has a number, not a date and an operator\'s code', async () => {
  const { getTransitFeed } = await import('../../gev/src/data/transitFeeds.js'), feed = getTransitFeed('rtd-denver');
  for (const line of ['12', '101E', 'FF1', 'A']) assert.equal(ours.knownLine(feed, line, line), line);
  assert.equal(ours.knownLine(getTransitFeed('ovapi-nl'), '152392', '152392'), null, 'an inner code is still no line');
  const built = '`${o(`Vehicle {vehicle}`,{vehicle:t.id})}${t.label&&t.label!==t.id?` · ${t.label}`:``}`', line = (code, id, label) => new Function('o', 't', `return ${code}`)(U, { id, label });
  assert.equal(line(built, '2027-01-01:EBS:1014:7005', '4246'), 'Vehicle 2027-01-01:EBS:1014:7005 · 4246', 'the engine');
  for (const [id, shown] of [['2027-01-01:EBS:1014:7005', '7005'], ['2027-01-01:RET:M007:584595', '584595'], ['VYX:VehicleRef:5361562', '5361562'], ['518-2027-01-01', '518'], ['18/423', '18/423'], ['B-548D792B', 'B-548D792B'], ['y1250', 'y1250']]) assert.equal(line(rebrand(built), id, null), `Vehicle ${shown}`);
});

test('a layer card in Context opens by a tap anywhere on its line, on a phone', () => {
  for (const rule of ['body.mobile-shell .layer-card .view-context__block-head{position:relative}', 'body.mobile-shell .layer-card .layer-card__toggle{position:static}', 'body.mobile-shell .layer-card .layer-card__toggle::after{inset:0;width:auto;height:auto;transform:none}']) assert.ok(ours.SMALL_SLIPS.includes(rule), rule);
  const head = /<div class="view-context__block-head">([^]*?)<\/div>/.exec(gev('ui/views/panels/LayerCard.vue'))[1];
  assert.equal(head.match(/<UiButton/g).length, 1, 'one button on the line: nothing else loses its taps'); assert.match(head, /class="layer-card__toggle"/); assert.doesNotMatch(head, /@click="(?!toggle")/);
  assert.match(gev('ui/styles/tap-area.css'), /\)::after \{\n\s+position: absolute;/, 'the finger field that is stretched');
});

test('rain radar on, map over Europe: its row says so; over America and while a picture loads it is as before', () => {
  const OUT = 'Map center outside coverage', built = 'getStats(){let{source:e}=ia(C);return{count:+!!de(),countLabel:ce()?U(`Observed`):U(`History`),lastUpdate:1}}';
  const row = (code, status, language = (s) => s) => new Function('ia', 'C', 'de', 'ce', 'U', 'status', `return {getRowControls:()=>({summary:{status}}),${code}}`)(() => ({}), 0, () => 1, () => 1, language, status && language(status)).getStats();
  const de = (s) => JSON.parse(read('gev/src/i18n/locales/de.json'))[s] ?? s, now = rebrand(built);
  assert.equal(row(built, OUT).loadingLabel, undefined); assert.equal(row(now, OUT).loadingLabel, OUT); assert.equal(row(now, OUT, de).loadingLabel, de(OUT)); assert.notEqual(de(OUT), OUT);
  for (const status of [null, 'Loading next frame…', 'Cached source']) assert.equal(row(now, status).loadingLabel, undefined);
  assert.equal(row(now, OUT).countLabel, 'Observed');
  assert.match(gev('layers/weather/index.js'), /: outside\n\s+\? t\('Map center outside coverage'\)\n\s+: null\),/);
  assert.match(gev('ui/layerPanel.js'), /loadingLabel: translateStatusLine\(stats\.loadingLabel\.trim\(\)\),/, 'the row shows it after the source');
});

test('the server has places for a full house, and an open file for each of them', () => {
  const conf = read('ops/proxy/nginx.allowlist.conf').replace(/^\s*#.*$/gm, ''), places = +/events \{ worker_connections (\d+); \}/.exec(conf)[1], files = +/^worker_rlimit_nofile (\d+);/m.exec(conf)[1];
  assert.ok(places >= 4096); assert.ok(files >= 2 * places, 'a place can hold a stored answer open beside its connection');
});

test('the layer list\'s buttons are the engine\'s own: small to see, with room for a finger round them', () => {
  const source = read('ops/deploy/rebrand-dist.mjs'); assert.equal(ours.PHONE_TAP_SIZE, undefined);
  assert.doesNotMatch(source, /\.(?:data-toggle-chip|data-auto-chip|data-toggle-btn|layer-finder__btn|panel-collapse-btn)[^{}'`]*\{[^}]*min-(?:height|width)/, 'no size of ours');
  const area = gev('ui/styles/tap-area.css'); assert.match(area, /--tap-area: 32px;\n\s+--tap-area-roomy: 44px;/); assert.match(area, /@media \(pointer: coarse\) \{[^]*?:where\(\n\s+\.ui-button,/);
  assert.match(gev('ui/styles/toggle.css'), /body\.mobile-shell \.ui-toggle \{\n\s+--tap-area-tall: var\(--tap-area-roomy\);/);
  const rows = gev('ui/layerPanel/LayerRows.vue'); assert.match(rows, /<UiToggle/); assert.match(rows, /<UiButton[^>]*data-auto-chip/);
});

test('the build stops when one of these rules no longer fits', () => {
  for (const mark of ['same-place', 'outside', 'words', 'plain-id', 'known-line']) assert.ok(ONCE.includes(`/*ga-${mark}*/`), mark);
});
