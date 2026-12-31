// A rebranded asset must get a new name, or Cloudflare keeps serving the old copy for a year (12-13 ships credit).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { rebrandDist, shipLicence, BRAND, sidewaysPhone, sharpGlobe, rebrand, LAYER_CHECK_CSS, PHONE_HELP_JS, HIDE_NEWS_SECTIONS } from '../../ops/deploy/rebrand-dist.mjs';
import { categorizeText } from '../../gev/server/providers/news/categorize.js';

test('changed assets and every file pointing at them get new names; untouched files keep theirs', () => {
  const d = mkdtempSync(join(tmpdir(), 'rb-'));
  try {
    mkdirSync(join(d, 'assets'));
    writeFileSync(join(d, 'index.html'), '<script src="/assets/main-AAA.js"></script><link href="/assets/plain-CCC.css">');
    writeFileSync(join(d, 'assets/main-AAA.js'), 'import("./chunk-BBB.js")');
    writeFileSync(join(d, 'assets/chunk-BBB.js'), "x='God's Eye View'");
    writeFileSync(join(d, 'assets/plain-CCC.css'), 'a{}');
    const r = rebrandDist(d);
    const files = readdirSync(join(d, 'assets'));
    assert.equal(r.renamed, 2);
    assert.ok(files.includes('plain-CCC.css'));
    const chunk = files.find((f) => f.startsWith('chunk-BBB-ga')), main = files.find((f) => f.startsWith('main-AAA-ga'));
    assert.ok(chunk && main, files.join(','));
    assert.match(readFileSync(join(d, 'assets', chunk), 'utf8'), /God's Atlas/);
    assert.ok(readFileSync(join(d, 'assets', main), 'utf8').includes(chunk));
    assert.ok(readFileSync(join(d, 'index.html'), 'utf8').includes('/assets/' + main));
    assert.equal(rebrandDist(d).renamed, 0, 'a second run changes nothing');
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('a tap on an air quality dot opens its card, also through a group whose stations never come apart', () => {
  // the built script, as on live 12-31
  const open = rebrand('var bk={select:e=>(cards.push(e),!0)};function i2t(e){let t=(e==null?void 0:e.id)==null?``:String(e.id);if(!bk||!(e!=null&&e.layerId)||!t)return!1;try{return bk.select({...e,id:t})===!0}catch(e){return console.warn(`[contextCard] the card could not open`,e),!1}}');
  const tap = rebrand('a!=null&&a.group?Kt(a.group):a!=null&&a.reading?Gn.setParams({station:a.reading.id}):e.surface&&Gn.setParams({station:null})');
  const group = rebrand('if(t.rect)fly();else Gn.setParams({station:t.station.id})');
  const run = (code, a, t) => { const cards = [], set = []; try { new Function('cards', 'Gn', 'a', 't', 'e', 'fly', 'Kt', `${open};${code}`)(cards, { setParams: (p) => set.push(p.station) }, a, t, { surface: true }, () => {}, () => {}); } finally { delete globalThis.gaCard; } return { cards, set }; };
  const card = { layerId: 'air-quality', id: 'openaq:151:aqi' };
  assert.deepEqual(run(tap, { reading: { id: card.id } }), { cards: [card], set: [card.id] });
  assert.deepEqual(run(group, null, { station: { id: card.id } }), { cards: [card], set: [card.id] });
  assert.deepEqual(run(tap, { group: {} }).cards, [], 'a group that comes apart only flies');
  assert.deepEqual(run(tap, null), { cards: [], set: [null] }, 'open map lets go, opens nothing');
});

test('a wide view far north counts what is above its corners; near views and whole-globe views stay as the engine reads them', () => {
  const read = (t) => new Function('t', rebrand('let c=t??{west:-180,south:-90,east:180,north:90};return c'))(t);
  const wide = read({ west: 101.52, east: -105.52, south: 18.39, north: 49.79 }); // 5,000 km over the Aleutians, live 12-31
  assert.ok(wide.north > 60 && wide.north < 90, String(wide.north));
  assert.deepEqual([wide.west, wide.east, wide.south], [101.52, -105.52, 18.39]);
  const south = read({ west: -150, east: 3, south: -49.79, north: -18.39 });
  assert.ok(south.south < -60 && south.north === -18.39);
  const city = read({ west: -0.2, east: 0, south: 51.4, north: 51.6 });
  assert.ok(city.north >= 51.6 && city.north - 51.6 < 1e-3 && city.south === 51.4);
  const globe = { west: -180, south: -90, east: 180, north: 90 };
  assert.deepEqual(read(null), globe);
  const whole = read(globe);
  assert.ok(Math.abs(whole.north - 90) < 1e-9 && Math.abs(whole.south + 90) < 1e-9 && whole.west === -180 && whole.east === 180);
});

test('a street photo source without its key has no button', () => {
  assert.ok(HIDE_NEWS_SECTIONS.includes('[data-chip-id^="sl-provider-"].chip-error{display:none!important}'));
  assert.ok(readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8').includes('${HIDE_NEWS_SECTIONS}'));
});
test('the engine marks a street photo source as an error only while its key is missing or refused', () => {
  assert.match(readFileSync(new URL('../../gev/src/ui/streetLevelPresentation.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), /state: keyRequired\n\s+\? 'error'/);
});

test('engine 12-16 header (backtick strings) and new tagline are renamed', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  const live = "Y(`span`,{id:`title-wordmark`,translate:`no`},[Z(`GOD'S EYE `),Y(`span`,{class:`title-accent`},`VIEW`)],-1))]),Y(`p`,WYn,G(K(U)(`YOUR WINDOW TO THE WORLD`)),1)";
  const out = rebrand(live);
  assert.ok(out.includes("Z(`GOD'S `)") && out.includes('`title-accent`},`ATLAS`') && out.includes('LIVE PLANES, SHIPS AND CAMERAS'), out);
  assert.ok(!/EYE|VIEW|WINDOW/.test(out), out);
  assert.equal(rebrand('"Your window to the world": "Dein Fenster zur Welt"'), '"Live planes, ships and cameras": "Dein Fenster zur Welt"');
});

test('the engine notes (.md) are left out of the built map: /models/README.md showed the old brand (checker 12-20)', () => {
  const d = mkdtempSync(join(tmpdir(), 'md-'));
  mkdirSync(join(d, 'models')); writeFileSync(join(d, 'models/README.md'), "God's Eye View models"); writeFileSync(join(d, 'models/iss.glb'), 'x'); writeFileSync(join(d, 'LICENSE-gods-eye-view.txt'), 'MIT'); writeFileSync(join(d, 'index.html'), '<h1>x</h1>');
  rebrandDist(d);
  assert.ok(!existsSync(join(d, 'models/README.md'))); assert.ok(existsSync(join(d, 'models/iss.glb')) && existsSync(join(d, 'LICENSE-gods-eye-view.txt')), 'models and the licence stay');
  rmSync(d, { recursive: true, force: true });
});

test('the MIT licence of the engine ships with the built map, unchanged, and a missing one stops the build', () => {
  const e = mkdtempSync(join(tmpdir(), 'lic-')); mkdirSync(join(e, 'dist'));
  assert.throws(() => shipLicence(join(e, 'dist'), e));
  writeFileSync(join(e, 'LICENSE'), "MIT License, God's Eye View"); shipLicence(join(e, 'dist'), e);
  assert.equal(readFileSync(join(e, 'dist/LICENSE-engine.txt'), 'utf8'), "MIT License, God's Eye View");
  assert.match(readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8'), /LICENSE-engine\[\.\]txt/, 'the proxy must let visitors read it');
  rmSync(e, { recursive: true, force: true });
});

test('our logo replaces the engine logo and favicon (owner 12-16)', () => {
  const d = mkdtempSync(join(tmpdir(), 'logo-'));
  writeFileSync(join(d, 'logo.svg'), '<svg>engine eye</svg>'); writeFileSync(join(d, 'favicon.svg'), '<svg>engine eye</svg>'); writeFileSync(join(d, 'index.html'), '<h1>x</h1>');
  rebrandDist(d);
  const ours = readFileSync(new URL('../../site/public/logo.svg', import.meta.url), 'utf8');
  for (const f of ['logo.svg', 'favicon.svg']) assert.equal(readFileSync(join(d, f), 'utf8'), ours, f);
  rmSync(d, { recursive: true, force: true });
});

test('the built map carries our name and the Open Waters ships credit their permission asks for', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  // owner 2026-12-06: "We're not God's eye view, we're God's atlas. Change it all."
  assert.equal(rebrand(`<title>God's Eye View</title>`), `<title>God's Atlas</title>`);
  assert.equal(rebrand(`[te("GOD'S EYE "),X("span",{class:"title-accent"},"VIEW")]`), `[te("GOD'S "),X("span",{class:"title-accent"},"ATLAS")]`);
  assert.equal(rebrand(`a='God\\'s Eye View'`), `a='God\\'s Atlas'`, 'escaped JS apostrophe kept');
  assert.equal(rebrand('God&#39;s Eye View'), 'God&#39;s Atlas', 'HTML entity kept');
  // 12-21 bug hunt P5-3: English short-form labels are renamed; a bare GEV in code stays
  assert.equal(rebrand('e("A GEV scene, played on the live globe.")'), 'e("A map scene, played on the live globe.")');
  assert.equal(rebrand('"GEV scene":"GEV-Szene"'), '"Map scene":"GEV-Szene"');
  assert.equal(rebrand('e("A scene you made in GEV, played")'), 'e("A scene you made in the map, played")');
  assert.equal(rebrand('html:"US AQI: computed by GEV from station"'), 'html:"US AQI: computed by the map from station"');
  assert.equal(rebrand('{source:"GEV news"}'), '{source:"Map news"}');
  // 12-21: story cards print the creator, so that one is a visible label now (renamed); any other bare GEV stays
  assert.equal(rebrand('id:"GEV",NP="GEV"'), 'id:"GEV",NP="GEV"', 'a bare GEV code name is left alone');
  assert.equal(rebrand('gods-eye-view'), 'gods-eye-view', 'URLs and ids untouched');
  const out = rebrand(`{key:"aisstream",html:'Live vessels (AIS): <a href="https://aisstream.io" target="_blank" rel="noopener">AISStream.io</a>'}`);
  assert.ok(out.includes('Vessel positions: <a href="https://openwaters.io/ais/" target="_blank" rel="noopener">Open Waters AIS</a>'), out);
});

// The container build (docker-compose.preview.yml -> rebrand-dist.mjs) fails if it,
// or any other restricted source, is still in dist under any name.
const SECRET = Array.from({ length: 40 }, (_, i) => [85.123456 + i, 28.654321 + i]);
const put = (root, p, text) => { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(join(root, p), text); };
async function fakeEngine(extra = {}) {
  const { RESTRICTED_SOURCES } = await import('../../ops/deploy/rebrand-dist.mjs');
  const up = mkdtempSync(join(tmpdir(), 'rbchk-'));
  for (const [i, dir] of RESTRICTED_SOURCES.entries()) put(up, `${dir}/data${i}.json`, JSON.stringify(SECRET.map(([a, b]) => [a + i * 100, b + i * 100])));
  put(up, 'LICENSE', 'MIT');
  for (const [p, t] of Object.entries({ 'index.html': '<title>x</title>', 'assets/index-AAAAAAAA.js': 'ok()', 'assets/cctv_ground_heights-AAAAAAAA.json': '{}', 'events/e/event.json': '{}', 'events/bhote-koshi-2026/event.json': '{}', ...extra })) put(up, `dist/${p}`, t);
  return up;
}
const runCli = (dist) => spawnSync(process.execPath, [fileURLToPath(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url)), dist], { encoding: 'utf8' });

test('restricted files are removed; a clean build passes', async () => {
  const up = await fakeEngine();
  const r = runCli(join(up, 'dist'));
  assert.equal(r.status, 0, r.stderr);
  for (const p of ['assets/cctv_ground_heights-AAAAAAAA.json', 'events/e/event.json']) assert.ok(!existsSync(join(up, 'dist', p)), p);
  assert.ok(existsSync(join(up, 'dist/events/bhote-koshi-2026/event.json')), 'the approved pack stays');
  assert.equal(readFileSync(join(up, 'dist/LICENSE-engine.txt'), 'utf8'), 'MIT', 'the real build step ships the licence');
  rmSync(up, { recursive: true, force: true });
});

test('restricted content under another name fails the build (copy, or data inlined in a bundle)', async () => {
  for (const extra of [{ 'assets/innocent.bin': JSON.stringify(SECRET) }, { 'assets/index-BBBBBBBB.js': `const p=${JSON.stringify(SECRET.slice(0, 30))};` }]) {
    const up = await fakeEngine(extra), r = runCli(join(up, 'dist'));
    assert.equal(r.status, 1); assert.match(r.stderr, /restricted content in output/);
    rmSync(up, { recursive: true, force: true });
  }
});

test('a missing restricted source folder fails closed (the content check would be blind)', async () => {
  const { RESTRICTED_SOURCES } = await import('../../ops/deploy/rebrand-dist.mjs');
  const up = await fakeEngine(); rmSync(join(up, RESTRICTED_SOURCES.at(-1)), { recursive: true });
  const r = runCli(join(up, 'dist'));
  assert.equal(r.status, 1); assert.match(r.stderr, /cannot check content/);
  rmSync(up, { recursive: true, force: true });
});

test('the image build runs the check: vite build, then rebrand-dist, in one RUN that fails the image (12-17)', () => {
  const d = readFileSync(new URL('../../ops/deploy/map.Dockerfile', import.meta.url), 'utf8');
  assert.match(d, /RUN [^\n]*vite build [^\n]*\\\n && node \/ga\/ops\/deploy\/rebrand-dist\.mjs \/app\/dist/);
  const ignore = readFileSync(new URL('../../ops/deploy/map.Dockerfile.dockerignore', import.meta.url), 'utf8');
  assert.match(ignore, /^ops\/deploy\/\.env$/m); // the server's .env never goes into an image
  // every setting the engine reads at build time reaches the image build (verifier c36b50d: Mapillary was lost)
  const pv = readFileSync(new URL('../../ops/deploy/docker-compose.preview.yml', import.meta.url), 'utf8');
  for (const k of ['MAPILLARY_CLIENT_TOKEN', 'GEV_EMBED_FRAME_ANCESTORS']) {
    assert.ok(d.includes(`ARG ${k}=`), k); assert.ok(d.includes(`${k}="$${k}"`), k);
  }
  assert.ok(pv.includes('\n        GEV_EMBED_FRAME_ANCESTORS: '));
  // 12-21: the Mapillary token is NOT built into the page. With it the engine starts on Mapillary, whose photo search returns an empty list for our token (4 requests in 3 cities, and the docs' own sample box), so no photo opens. Without it the engine starts on keyless KartaView, as the local engine did, and a photo opens.
  assert.ok(!/MAPILLARY_CLIENT_TOKEN/.test(pv));
  // 12-30: nor given to the server alone. Then the engine drew green Mapillary lines whose photos the page could not open (raw "Invalid OAuth 2.0 Access Token"). Both or neither.
  assert.ok(!/^\s*MAPILLARY_CLIENT_TOKEN:/m.test(readFileSync(new URL('../../ops/deploy/docker-compose.yml', import.meta.url), 'utf8')));
});

test('the build deletes only data that is switched off: an approved pack the engine asks for stays', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const { stripRestricted, RESTRICTED_SOURCES } = await import('../../ops/deploy/rebrand-dist.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'strip-')), assets = path.join(dir, 'assets');
  fs.mkdirSync(assets);
  const stay = ['imagingSensors-DX0QEdq0.js', 'imaging_sensors-AAAAAAAA.js', 'ucsSatellites-AAAAAAAA.js', 'ucs_satellites-AAAAAAAA.json', 'cable-geo-AAAAAAAA.json', 'landing-point-geo-AAAAAAAA.json'], go = ['cctv_ground_heights-AAAAAAAA.json'];
  for (const f of [...stay, ...go]) fs.writeFileSync(path.join(assets, f), '1');
  stripRestricted(dir);
  assert.deepEqual(fs.readdirSync(assets).sort(), [...stay].sort());
  fs.rmSync(dir, { recursive: true });
  // the licence rows decide: no folder of a switched-on, approved source is on the delete list
  const raw = JSON.parse(fs.readFileSync(new URL('../../data/source-permissions.json', import.meta.url), 'utf8')), rows = Array.isArray(raw) ? raw : raw.sources;
  const on = rows.filter((r) => r.enabled && r.folder).map((r) => 'src/data/local_data/' + r.folder.replace(/\/$/, ''));
  assert.ok(on.includes('src/data/local_data/imaging_sensors'), 'the sensor pack row is on');
  assert.deepEqual(RESTRICTED_SOURCES.filter((s) => on.includes(s)), []);
});

test('the engine eye leaves the home-screen icons too: ours by name, an unknown one is dropped', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-')), NEED = ['icon-180.png', 'icon-192.png', 'icon-32.png', 'icon-512-maskable.png', 'icon-512.png'];
  fs.mkdirSync(path.join(d, 'icons')); fs.writeFileSync(path.join(d, 'index.html'), '<h1>x</h1>');
  for (const f of [...NEED, 'icon-new.png']) fs.writeFileSync(path.join(d, 'icons', f), 'engine eye');
  rebrandDist(d);
  assert.deepEqual(fs.readdirSync(path.join(d, 'icons')).sort(), NEED);
  for (const f of NEED) {
    const b = fs.readFileSync(path.join(d, 'icons', f)), size = Number(f.match(/\d+/)[0]);
    assert.equal(b.toString('latin1', 1, 4), 'PNG', f); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [size, size], f);
  }
  fs.rmSync(d, { recursive: true });
});

test('the mic, CHAT and card ask buttons are hidden once, and nothing else is (owner 12-20: they error without an AI key)', () => {
  const d = mkdtempSync(join(tmpdir(), 'ai-'));
  writeFileSync(join(d, 'index.html'), '<html><head><title>x</title></head><body><button id="gev-voice-button"></button></body></html>');
  rebrandDist(d); rebrandDist(d); // a second run must not add a second style
  const html = readFileSync(join(d, 'index.html'), 'utf8');
  assert.equal(html.split('id="ga-no-voice"').length - 1, 1, 'exactly one style block');
  assert.equal(html.split('rel="canonical" href="https://live.godsatlas.com/"').length - 1, 1, 'one canonical');
  assert.equal(html.split('name="description"').length - 1, 1, 'one description'); assert.doesNotMatch(html, /name="robots"/, 'indexing is not touched here');
  assert.match(html, /#gev-voice-button,#gev-chat-button,\.entity-card__action--ask-icon\{display:none!important\}/);
  assert.match(html, /#gev-stories #hPop\{display:none!important\}/, 'the Stories promo popup is hidden');
  assert.doesNotMatch(html, /#gev-stories\{|stories-button/, 'only the popup, not the Stories button or its box');
  assert.doesNotMatch(html, /gev-voice-control|gev-search/, 'the bar around the buttons is left alone');
  rmSync(d, { recursive: true, force: true });
});

test('ship cards name Open Waters, not AISStream, as the source', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrand('source:`AISStream`,x:"AISStream",y:\'AISStream\''), 'source:`Open Waters AIS`,x:"Open Waters AIS",y:\'Open Waters AIS\'');
  assert.equal(rebrand('AISStreamClient aisstream'), 'AISStreamClient aisstream');
});

test('the proxy renames the ship feed header the card reads', () => {
  const conf = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  assert.match(conf, /map \$request_uri \$feed_source \{ "~\^\/api\/vessels" "Open Waters AIS"; default \$upstream_http_x_feed_source; \}/);
  assert.match(conf, /proxy_hide_header X-Feed-Source;\s+add_header X-Feed-Source \$feed_source always;/);
});

test('Stories show our name and mark, not the engine\'s', async () => {
  const { rebrand, OUR_MARK } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrand('{creator:`GEV`,x:1}'), '{creator:`Atlas`,x:1}');
  assert.equal(rebrand('creator: "GEV"'), 'creator: "Atlas"');
  assert.match(OUR_MARK, /svg\.eye>\*\{visibility:hidden\}.*url\(\/logo\.svg\)/);
});

test('translated text loses the old name; keys and setting names keep it', async () => {
  const { rebrandTranslations, LANGUAGE_FILE, rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrandTranslations('{"Back to GEV:":"Zurück zu GEV","GEV scene":"GEV-Szene",a:`قصص GEV`}'), '{"Back to GEV:":"Zurück zu Atlas","GEV scene":"Atlas-Szene",a:`قصص Atlas`}');
  assert.equal(rebrandTranslations('x:"set GEV_PREFER_CODEX_OAUTH"'), 'x:"set GEV_PREFER_CODEX_OAUTH"');
  assert.ok(LANGUAGE_FILE.test('assets/de-BLLVwpbF.js') && LANGUAGE_FILE.test('assets/zh-Hant-Bt5.js') && !LANGUAGE_FILE.test('assets/index-Cz4.js'));
  assert.equal(rebrand('colours adapted by GEV · x'), 'colours adapted by the map · x');
});
test('phone layer list: the fix is in the built page, and the engine still has the parts it styles (an engine update shows here)', () => {
  const d = mkdtempSync(join(tmpdir(), 'phone-'));
  writeFileSync(join(d, 'index.html'), '<html><head><title>x</title></head><body></body></html>');
  rebrandDist(d);
  assert.match(readFileSync(join(d, 'index.html'), 'utf8'), /#left-panel-stack>\.ui-panel:not\(\.collapsed\)\{flex:0 0 auto/);
  const css = readFileSync(new URL('../../gev/src/ui/styles/mobile-shell.css', import.meta.url), 'utf8');
  assert.match(css, /body\.mobile-shell/);
  const all = readdirSync(new URL('../../gev/src/ui/styles/', import.meta.url)).filter((f) => f.endsWith('.css')).map((f) => readFileSync(new URL('../../gev/src/ui/styles/' + f, import.meta.url), 'utf8')).join('');
  assert.match(all, /#left-panel-stack > #data-panel:not\(\.collapsed\)/);
});
test('the Layers tab is green in the built page, and the engine still marks its tabs the way we style them', () => {
  const d = mkdtempSync(join(tmpdir(), 'green-'));
  writeFileSync(join(d, 'index.html'), '<html><head><title>x</title></head><body></body></html>');
  rebrandDist(d);
  assert.match(readFileSync(join(d, 'index.html'), 'utf8'), /\[data-mobile-sheet="layers"\][^}]*color:#2bff88/);
  const src = new URL('../../gev/src/', import.meta.url);
  assert.ok(readdirSync(src, { recursive: true }).filter((f) => /\.(vue|js)$/.test(f) && !/\.test\./.test(f)).some((f) => readFileSync(new URL(String(f).replaceAll('\\', '/'), src), 'utf8').includes('data-mobile-sheet')));
});
test('a first visit shows the globe: nothing of ours opens the layer list by itself (owner 12-24)', () => {
  const d = mkdtempSync(join(tmpdir(), 'fv-'));
  writeFileSync(join(d, 'index.html'), '<html><head><title>x</title></head><body></body></html>');
  rebrandDist(d); rebrandDist(d);
  const html = readFileSync(join(d, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /ga-first-visit/);
  assert.equal(html.split('src="/ga-phone-help.js"').length - 1, 1, 'the other scripts are still added once');
});
test('dead "Ask the map" rows and the old name on news are gone, and the engine still has each one', () => {
  const apply = (s) => BRAND.reduce((out, [from, to]) => out.replace(from, to), s);
  assert.equal(apply('source:`GEV news`'), 'source:`Map news`');
  const out = apply('return{rows:h,placeQuery:v,lookupQuery:g}');
  const h = () => ({ rows: [{ kind: 'ask' }, { kind: 'layer', id: 1 }, { kind: 'sel-ask' }, { kind: 'view-ask' }, { kind: 'asked' }], defaultIndex: 1 });
  const got = new Function('h', 'v', 'g', out)(h, 1, 2).rows();
  assert.deepEqual(got.rows.map((x) => x.kind), ['layer', 'asked']);
  assert.equal(got.defaultIndex, 0);
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(gev('ui/omnibarRows.js'), /return \{\n    rows,\n    placeQuery,/);
  assert.match(gev('ui/omnibarRows.js'), /kind: 'sel-ask'/);
  assert.match(gev('layers/traffic/model.js'), /SIMULATED — traffic service unreachable/);
});
test('sideways phone gets the phone layout and the Android keyboard lifts the tabs; the engine still has what both rely on', () => {
  const short = '(max-width: 720px), (max-height: 500px) and (pointer: coarse)';
  assert.equal(sidewaysPhone('@media (max-width: 720px) {a{}}'), `@media ${short} {a{}}`);
  assert.equal(sidewaysPhone('matchMedia(`(max-width: 720px)`)'), `matchMedia(\`${short}\`)`);
  assert.equal(sidewaysPhone('@container app (max-width: 720px) {}'), '@container app (max-width: 720px) {}', 'container rules cannot take a comma list');
  const d = mkdtempSync(join(tmpdir(), 'side-'));
  writeFileSync(join(d, 'index.html'), '<html><head><title>x</title></head><body></body></html>');
  writeFileSync(join(d, 'a.css'), '@media (max-width: 720px){b{}}');
  rebrandDist(d);
  assert.match(readFileSync(join(d, 'a.css'), 'utf8'), /max-height: 500px/);
  assert.match(readFileSync(join(d, 'index.html'), 'utf8'), /#mobile-tab-bar\{bottom:var\(--mobile-keyboard-inset\)\}/);
  const src = new URL('../../gev/src/', import.meta.url);
  const all = readdirSync(src, { recursive: true }).filter((f) => /\.(css|js)$/.test(f) && !/\.test\./.test(f)).map((f) => readFileSync(new URL(String(f).replaceAll('\\', '/'), src), 'utf8')).join('\n');
  assert.notEqual(sidewaysPhone(all), all, 'the engine no longer writes its phone rule this way');
  for (const part of ['mobile-keyboard-open', '--mobile-keyboard-inset', 'mobile-tab-bar', '--omnibar-dock-raised', '--mobile-tab-space']) assert.ok(all.includes(part), part);
});

test('London cameras carry the full credit TfL asks for, built from the engine\'s own text', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  const engine = readFileSync(new URL('../../gev/src/data/dataCredits.js', import.meta.url), 'utf8');
  const short = 'Contains OS data © Crown copyright and database rights.';
  assert.ok(engine.includes(short), 'engine credit changed: update the rule in rebrand-dist.mjs');
  const row = JSON.parse(readFileSync(new URL('../../data/source-permissions.json', import.meta.url), 'utf8'));
  const credit = [...Object.values(row).find(Array.isArray)].find((r) => r.id === 'tfl-jamcam-cameras').attribution;
  assert.ok(`Powered by TfL Open Data. ${rebrand(short)}` === credit);
  assert.equal(rebrand('Contains OS data \\xA9 Crown copyright and database rights.'), 'Contains OS data \\xA9 Crown copyright and database rights 2016 and Geomni UK Map data \\xA9 and database rights 2019.');
});

test('the search box no longer offers the chat we do not have', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrand('Search places, layers, flights… or ask GEV  ·  > for commands'), 'Search places, layers, flights…  ·  > for commands');
  assert.equal(rebrand('"Search places, layers and things on the map, or ask GEV"'), '"Search places, layers and things on the map"');
});

test('no language offers the chat we do not have in the search box, and nothing else in its file changes', async () => {
  const { rebrand, rebrandTranslations } = await import('../../ops/deploy/rebrand-dist.mjs');
  const dir = new URL('../../gev/src/i18n/locales/', import.meta.url), names = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.equal(names.length, 13);
  for (const f of names) {
    // the built file holds the catalog as compact "key":"value" pairs
    const built = rebrand(JSON.stringify(JSON.parse(readFileSync(new URL(f, dir), 'utf8'))));
    const before = JSON.parse(built), after = JSON.parse(rebrandTranslations(built));
    const keys = Object.keys(before).filter((k) => k.startsWith('Search places, layers'));
    assert.equal(keys.length, 2, f);
    for (const k of keys) { assert.doesNotMatch(after[k], /GEV|Atlas/, `${f}: ${after[k]}`); assert.ok(after[k].length > 5 && after[k].length < before[k].length, f); }
    // 12-31: our own English lines take that language's words for these engine lines
    const own = { 'Live flights, ships, satellites, cameras and weather on one 3D globe. Loading...': 'LOADING LIVE DATA', 'Loading the map...': 'LOADING LIVE DATA', 'SIMULATED — no live traffic data': 'Simulated', 'Simulated (no live traffic data)': 'Simulated (no live flow on this road)' };
    for (const [k, theirs] of Object.entries(own)) { assert.ok(before[k] && before[theirs], `${f}: ${k}`); assert.equal(after[k], before[theirs], f); }
    for (const [k, v] of Object.entries(before)) if (!keys.includes(k) && !own[k]) assert.deepEqual(after[k], JSON.parse(rebrandTranslations(JSON.stringify({ x: v }))).x, `${f}: ${k}`);
  }
});

test('the built-map check catches the old name in every written form, not ids or our name', async () => {
  const { problems, MUST } = await import('../../ops/deploy/check-built-map.mjs');
  const d = mkdtempSync(join(tmpdir(), 'cbm-'));
  copyFileSync(new URL('../../site/public/logo.svg', import.meta.url), join(d, 'logo.svg'));
  const found = (s) => { writeFileSync(join(d, 'a.js'), `${MUST.join('\n')}\n${LANDED}\n${s}`); return problems(d).length; };
  for (const s of ["God's Eye", "God\\'s Eye", 'God’s Eye', 'God&#39;s Eye', 'God&#x27;s Eye', 'God&apos;s Eye', 'God&rsquo;s Eye', "GOD'S EYE", 'GOD’S EYE']) assert.equal(found(s), 1, s);
  assert.equal(found("God's Atlas gods-eye-view GodsEye"), 0);
  rmSync(d, { recursive: true, force: true });
});

const LANDED = 'ga-alpr-empty class:`title-accent`},`ATLAS` role:`group` "aria-level":`2` /*ga-hospitals-in*/ /*ga-no-usb-row*/ urlTemplate,tileSize:128, gaCards||= gaCallouts||= /*ga-label-tap*/ k(e)?2:Math.min(t,Math.max(2,Number( /*ga-news-link*/ /*ga-news-place*/ /*ga-news-kind*/ /*ga-label-beside*/ /*ga-news-pins*/ .news-readout__field:has(>.news-readout__sections){display:none /*ga-reading*/ i.minDt=-300/*ga-no-standstill*/ a.now>1e12?a.now:/*ga-mil-time*/ /*ga-radar-us*/ /*ga-radar-far*/ /*ga-radar-past*/ /*ga-play*/ /*ga-ghost-unverified*/ /*ga-ghost-undated*/ /*ga-ghost-size*/ /*ga-no-welcome*/ /*ga-animal-kept*/ /*ga-list-stays-radio*/ /*ga-list-stays-missions*/ ga-in-sight /*ga-wild-zoom*/ /*ga-cloud-cut*/ /*ga-cloud-veil*/ /*ga-lightning-view*/ /*ga-failed-names*/ /*ga-aq-near*/ /*ga-map-above-sheet*/ inline:!0}/*ga-osm-inline*/ /*ga-directions-form*/ globalThis.gaPoint= /*ga-coordinates*/ /*ga-route-in-view*/ /*ga-no-fake-cars*/ /*ga-no-type*/ /*ga-fire-spot*/ /*ga-fire-strongest*/ /*ga-fire-view*/ /*ga-wreck-coast*/ /*ga-overlay-row*/ /*ga-no-storms*/ /*ga-no-empty-brief*/ /*ga-play-first-tap*/ /*ga-story-down*/ /*ga-story-down-saved*/ translate:"no"/*ga-live-words*/ translate:"no"/*ga-live-words*/ :not(#gev-stories,#render-failure) /*ga-air-card*/ globalThis.gaCard= /*ga-view-top*/ /*ga-ghost-accused*/ /*ga-ghost-names*/ /*ga-ghost-no-raw*/ /*ga-ghost-words*/ /*ga-no-code-title*/ ===`NO FIX`?`a`/*ga-one-report*/ /*ga-whole-lines*/ /*ga-vehicle-number*/ material-symbols-outlined notranslate data-toggle-btn notranslate data-auto-chip notranslate data-count notranslate /*ga-no-minus-zero*/ /*ga-link-place*/ /*ga-import-error*/';

test('S2 GhostMaps: unverified said, no property owner named, no undated event under 7D, signs shrink far out', () => {
  const lines = new Function('c', `${rebrand('function L(e,t){return t.filter(({value:t})=>t!==e).map(({label:e,value:t})=>({label:e?c(e):\`\`,value:t}))}')};return L`)((s) => s);
  const home = lines('Site', [{ label: 'Type', value: 'Site' }, { label: 'Description', value: 'Raided' }, { label: 'Notes', value: 'Ownerwhip records indicate property is registered to: A, B' }, { label: 'Notes', value: 'Ownership records name C, D' }, { label: 'Notes', value: 'registered to: E' }, { label: 'Notes', value: 'Fire reported' }]);
  assert.deepEqual(home.map((l) => l.value), ['Unverified S2 Underground report', 'not given', 'Raided', 'Fire reported']);
  assert.deepEqual(lines('IED', [{ label: 'Date', value: '1/3/2026' }]).map((l) => l.value), ['Unverified S2 Underground report', '1/3/2026']);
  const load = new Function('d', 'e', 'out', rebrand('e.features.forEach((e,n)=>{let a=d(e.description),o=(a==null?void 0:a.atMs)??null;out.push(o)})'));
  const out = [];
  load((s) => (s ? { atMs: s } : null), { features: [{ folder: 'events', description: 5 }, { folder: 'events' }, { folder: 'airbases' }] }, out);
  assert.deepEqual(out, [5, 0, null]); // 0 is older than every age button; null is a place, always kept
  assert.match(rebrand('size:y.get(i)??B,scale:Math.min(1.5,Math.max(.35,(c.iconScale??1)*.7)),'), /scaleByDistance:\{near:2414016,nearValue:1,far:16093e3,farValue:\.35\}/);
  assert.equal(rebrand('`Event age: {days}d · undated kept`'), '`Event age: {days}d · undated places kept`');
  assert.equal(rebrand('undated markers are kept'), 'undated places are kept');
});

test('S2 GhostMaps: a report whose lines are all left out shows nothing, never its raw text', () => {
  // the engine's report reader, as built in the map of 12-31
  const built = 'function a6t(e){let t=String(e??``),n=[],r=[],i=e=>{for(let t of e.matchAll(/href="([^"]+)"/gi))r.push(t[1])};for(let{label:e,value:r,markup:a}of e6t(t))e&&!X3t.has(e.toLowerCase())&&(Y3t.has(r.toLowerCase())||(i(a),/^https?:\\/\\/\\S+$/i.test(r)||n.length<Z3t&&n.push({label:e,value:r.slice(0,Q3t)})));if(!n.length&&!r.length){let e=J3t(t);e&&n.push({label:``,value:e.slice(0,Q3t)}),i(t)}return{fields:n,links:r}}';
  const plain = (h) => h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const rows = (h) => [...h.matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map((m) => ({ label: m[1], value: plain(m[2]), markup: m[2] }));
  const read = (code, html) => new Function('e6t', 'J3t', 'X3t', 'Y3t', 'Z3t', 'Q3t', code + ';return a6t')(rows, plain, new Set(['fid']), new Set(['']), 24, 600)(html);
  const ours = rebrand(built), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`; // made-up names
  const only = [`<table>${row('Suspect', 'Max Muster')}</table>`, `<table>${row('CrimeType', '')}${row('Notes', 'Anna B. Example attacks a shop')}</table>`, `<table>${row('Suspect Image', '<a href="https://x.test/max">photo</a>')}</table>`];
  for (const html of only) assert.deepEqual(read(ours, html), { fields: [], links: [] }, html);
  const onlyNames = built.replace('of e6t(t))', 'of e6t(t).filter((x)=>!/^suspect/i.test(x.label)))');
  assert.match(read(onlyNames, only[0]).fields[0].value, /Max Muster/); // why: leaving the line out was not enough
  assert.deepEqual(read(ours, 'Road closed <a href="https://x.test/a">more</a>'), { fields: [{ label: '', value: 'Road closed more' }], links: ['https://x.test/a'] });
  assert.deepEqual(read(ours, `<table>${row('Type', 'Arson')}</table>`).fields, [{ label: 'Type', value: 'Arson' }]);
});

test('S2 GhostMaps: the list of accused places is not drawn, and in the lists of attacks, crimes and tips no line can name a person', () => {
  const read = new Function('els', `let r=[],T=(x)=>x,X=(o,k)=>o[k],v=(o)=>o.folder;${rebrand('for(let o of els){if(T(X(o,`visibility`))===`0`)continue;let q=1;r.push({folder:v(o).slice(0,120)})}')}return r`);
  assert.deepEqual(read([{ folder: 'DomesticTerroristOrganizationTracker' }, { folder: 'KineticActivityTracker' }, { folder: 'x', visibility: '0' }]), [{ folder: 'KineticActivityTracker' }]);
  const rows = new Function('t', 'S', 'E', 'e6', `let n=[];${rebrand('for(let{label:e,value:r,markup:a}of e6(t))e&&!S.has(e.toLowerCase())&&(E.has(r.toLowerCase())||n.push(r));')}return n`);
  const show = (kind, ...cells) => rows(kind, new Set(['fid']), new Set(['null']), () => cells.map(([label, value]) => ({ label, value, markup: '' })));
  // made-up names. Every kind of name a pattern missed, in every list of events
  for (const kind of ['AttackMotive', 'AttackType', 'CrimeType', 'Event Type']) for (const v of ['Anna B. Example attacks a shop', 'Shooter identified as Max van Muster', 'MAX MUSTER attacks a shop', 'Suspect named Muster', 'Shooter is J. Muster', 'Shooting near Max Muster', 'Attack on Max Muster in Example City', 'the Max Muster', 'Jean-Luc O’Muster', 'IED found in city park.'])
    assert.deepEqual(show(`<td>${kind}</td>`, ['Notes', v], [kind, 'Arson']), ['Arson'], `${kind}: ${v}`);
  // nor any other line that is free text, now or added later
  for (const label of ['Notes 2', 'Victim Name', 'Suspect Name', 'Suspect Image', 'GeolocationNotes', 'AttackMotive', 'FullStreetAddress', 'ReportCredit', 'Research', 'Date', 'Civilian Killed']) assert.deepEqual(show('<td>AttackMotive</td>', [label, 'Max Muster Protests']), [], label);
  assert.deepEqual(show('<td>InstallationType</td>', ['Suspect', 'x'], ['Victim Name', 'y']), []);
  // what is no name stays: type, motive, date, counts, how exact the spot is, the source link
  const kept = [['CrimeType', 'SmallArmsAttack'], ['AttackMotive', 'Unknown (Possible Mental Illness)'], ['AttackMotive', 'Disgruntled Patient/Staff'], ['Date', '1/2/2026 3:04:00 PM'], ['Date of Event', '1/2/2026'], ['Time of Event', '3:04 PM'], ['Enemy Killed', '1'], ['CivilianWounded', '2'], ['GeolocationNotes', 'Grid approximate, needs refinement.'], ['Research 3', 'https://x.test/a']];
  assert.deepEqual(show('<td>AttackMotive</td>', ...kept), kept.map(([, v]) => v));
  assert.deepEqual(show('<td>InstallationType</td>', ['Notes', '15th Army Aviation Brigade']), ['15th Army Aviation Brigade']); // a list of bases keeps its notes
  // both sets of S2 rules on one card: what is left after the names are gone still says it is unverified and has no date
  const card = new Function('c', `${rebrand('function L(e,t){return t.filter(({value:t})=>t!==e).map(({label:e,value:t})=>({label:e?c(e):\`\`,value:t}))}')};return L`)((s) => s);
  assert.deepEqual(card('IED', show('<td>AttackMotive</td>', ['AttackType', 'Arson'], ['Notes', 'Suspect identified as Max Muster']).map((value) => ({ label: 'x', value }))).map((l) => l.value), ['Unverified S2 Underground report', 'not given', 'Arson']);
});

test('names instead of codes: S2 titles in words, an unnamed wreck or animal goes by what it is', () => {
  const rec = new Function('n', 'c6', 'o', `return ${rebrand('[{name:n.name,folder:n.folder,...n.dateOnly?{}:{t:1}},n.folder&&o.push(c6(n.folder))][0]')}`);
  assert.deepEqual(rec({ name: 'UkraineWarStrike', folder: 'KineticActivity', dateOnly: true }, (s) => s.replace(/([a-z])([A-Z])/g, '$1 $2'), []), { name: 'Ukraine War Strike', folder: 'Kinetic Activity' });
  const keep = new Function('n', 'named', `let a=1,x=[0];return ${rebrand('!a||n&&(!/^\\d+$/.test(n)||x.some(()=>named))')}?n:'its kind'`);
  assert.deepEqual([keep('emodnet:heritageshipwrecks.194', false), keep('inat:42', false), keep('123', false), keep('HMS B2', true), keep('news: a title', true)], ['its kind', 'its kind', 'its kind', 'HMS B2', 'news: a title']);
});

test('a transit card says one thing about its last report, keeps its lines whole, and a vehicle has its own name', () => {
  const said = rebrand('n(r===`NO FIX`?`No recent fix`:r) "no-fix":H(`No recent fix`) "no-fix":{icon:`location_off`,label:()=>U(`No recent fix`)}');
  assert.equal(said.includes('No recent fix'), false);
  assert.equal(said.split('`Waiting for update`').length, 4);
  const card = new Function('e', 't', 'n', 'r', `return ${rebrand('{id:String(e),position:t,variant:`selected`,title:n.title,details:n.details,accent:r,interactive:!1,anchorRadiusPx:9}')}`);
  assert.deepEqual(card(1, 0, { title: 'a', details: ['Bus · MBTA · Boston, MA', 'Reported 10 min ago · shown 600 s behind', 'Last report: stopped at stop 74611 · many seats available', 'Shown at street level · depth not in the feed', 'One line without any place to break it in two'] }).details,
    ['Bus · MBTA · Boston, MA', 'Reported 10 min ago · 600 s behind', 'Last report: stopped at stop 74611', 'many seats available', 'Shown at street level', 'One line without any place to break it in two']);
  // 12-31: on a phone never more lines than the engine has, or the label flips under Close and the top buttons
  globalThis.document = { body: { classList: { contains: (c) => c === 'mobile-shell' } } };
  try { assert.deepEqual(card(1, 0, { title: 'a', details: ['Bus · MBTA · Boston, MA', 'Last report: stopped at stop 74611 · many seats available'] }).details, ['Bus · MBTA · Boston, MA', 'Last report: stopped at stop 74611']); } finally { delete globalThis.document; }
  const name = new Function('c', 's', `return ${rebrand('{id:c.label||c.id||s.key,label:c.label||null}')}`);
  assert.deepEqual([name({ id: '22/1200' }, {}).label, name({ id: 'y1', label: '1813' }, {}).label, name({}, { key: 'k' }).label], ['22/1200', '1813', null]);
});

test('weak layers: sharp overlay tiles; the engine still has them', () => {
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  const run = (s) => BRAND.reduce((t, [re, to]) => t.replace(re, to), s);
  assert.equal(run('{kind:`xyz`,url:e.urlTemplate,maxLevel:18}'), '{kind:`xyz`,url:e.urlTemplate,tileSize:128,maxLevel:18}');
  assert.match(gev('data/osmOverlays.js'), /kind: 'xyz',\s+url: overlay\.urlTemplate,/);
  // 12-30: the rule against an empty card on a news hotspot went, because the server sends one worldwide group and no developing places; when that changes, bring it back
  assert.match(gev('../server/providers/news/keyed.js'), /catchAll: true,[\s\S]{0,200}developing: \[\],/);
});

test('the wordmark takes one rule for the built script and one for the loading screen, any quote', () => {
  for (const q of ['"', "'", '`']) {
    assert.equal(rebrand(`Y(${q}span${q},{class:${q}title-accent${q}},${q}VIEW${q})`), `Y(${q}span${q},{class:${q}title-accent${q}},${q}ATLAS${q})`);
    assert.equal(rebrand(`f(${q}b${q},null,${q}VIEW${q})`), `f(${q}b${q},null,${q}ATLAS${q})`);
  }
  assert.equal(rebrand('GOD\'S EYE <span class="title-accent">VIEW</span>'), 'GOD\'S <span class="title-accent">ATLAS</span>');
  assert.equal(BRAND.filter(([re]) => re.source.includes('VIEW')).length, 2);
});

test('no rename rule for words the engine no longer has, and one rule for the news label', () => {
  const rules = BRAND.map(([re]) => re.source);
  for (const gone of ['NO PLACE LEFT BEHIND', 'ENTER GOD MODE', 'The studio behind GEV']) assert.ok(!rules.some((r) => r.includes(gone)), gone);
  assert.equal(rules.filter((r) => r.includes('GEV news')).length, 1);
  assert.equal(rules.filter((r) => r.includes('Live vessels')).length, 1);
  // if the engine brings one back, this is red and the rename returns with it
  const src = new URL('../../gev/src/', import.meta.url);
  const all = readdirSync(src, { recursive: true }).filter((f) => /\.(js|vue|json)$/.test(f)).map((f) => readFileSync(new URL(String(f).replaceAll('\\', '/'), src), 'utf8')).join('\n') + readFileSync(new URL('../../gev/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(all, /NO PLACE LEFT BEHIND|ENTER GOD MODE|The studio behind GEV/);
});

test('country-level news draws as story markers, not badges; the engine still has that rule', () => {
  const run = (t) => BRAND.reduce((x, [re, to]) => x.replace(re, to), t);
  const countryOnly = new Function(`return ${run('e=>{var t;return ((t=e.pins)==null?void 0:t.length)>0&&e.pins.every(n=>n.precision==="country")}')}`)();
  assert.equal(countryOnly({ pins: [{ precision: 'country' }] }), false);
  const gev = (p) => readFileSync(new URL(`../../gev/src/${p}`, import.meta.url), 'utf8');
  assert.match(gev('layers/news/model.js'), /report\.pins\?\.length > 0 &&\s+report\.pins\.every\(\(pin\) => pin\.precision === 'country'\);/);
  assert.match(gev('ui/news/NewsFeed.vue'), /class="news-readout__sections"/);
});

test('the built-map check fails when the ATLAS wordmark, our logo or the green Layers tab did not land', async () => {
  const { problems, MUST } = await import('../../ops/deploy/check-built-map.mjs');
  const d = mkdtempSync(join(tmpdir(), 'cbm2-'));
  const run = (must, landed, logo) => {
    writeFileSync(join(d, 'index.html'), '<span class="title-accent">ATLAS</span>');
    writeFileSync(join(d, 'a.js'), `${must.join('\n')}\n${landed}`);
    if (logo) copyFileSync(new URL('../../site/public/logo.svg', import.meta.url), join(d, 'logo.svg'));
    else writeFileSync(join(d, 'logo.svg'), '<svg>engine eye</svg>');
    return problems(d).join('\n');
  };
  assert.equal(run(MUST, LANDED, true), '');
  assert.match(run(MUST, LANDED.replace('`ATLAS`', '`VIEW`'), true), /title-accent/);
  assert.match(run(MUST, LANDED, false), /logo\.svg/);
  assert.match(run(MUST.filter((m) => !m.includes('#2bff88')), LANDED, true), /2bff88/);
  rmSync(d, { recursive: true, force: true });
});

test('phone finds: pinch zoom allowed, sideways list and search, bridge view, ARIA role and heading level', async () => {
  const { rebrandDist, rebrand, SIDEWAYS_FIXES, PHONE_BRIDGE } = await import('../../ops/deploy/rebrand-dist.mjs');
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  const d = mkdtempSync(join(tmpdir(), 'phone-'));
  writeFileSync(join(d, 'index.html'), gev('index.html'));
  rebrandDist(d);
  const html = readFileSync(join(d, 'index.html'), 'utf8');
  assert.match(html, /content="width=device-width, initial-scale=1\.0"/);
  assert.ok(html.includes(SIDEWAYS_FIXES) && html.includes(PHONE_BRIDGE));
  // the engine still has what the CSS points at
  const css = gev('src/ui/styles/mobile-shell.css'), bridge = gev('src/ui/views/CockpitView.vue');
  assert.ok(css.includes('--mobile-sheet-max-height'));
  for (const part of ['cockpit-help', 'cockpit-compass-tape', 'cockpit-horizon-guide']) assert.ok(bridge.includes(part), part);
  assert.equal(rebrand('{id:`command-dock`,class:`ui-scroll`,"aria-label":x}'), '{id:`command-dock`,class:`ui-scroll`,role:`group`,"aria-label":x}');
  assert.equal(rebrand('k={class:"view-context__title"}'), 'k={class:"view-context__title","aria-level":"2"}');
  assert.match(gev('src/ui/views/CommandDockView.vue'), /<div id="command-dock" class="ui-scroll" :aria-label=/);
  assert.match(gev('src/ui/views/panels/ViewContext.vue'), /<h3 class="view-context__title">/);
  rmSync(d, { recursive: true, force: true });
});

test('phone layer list swipes: the inner list must not hold the swipe', async () => {
  const { PHONE_LAYER_LIST } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(PHONE_LAYER_LIST, /#data-toggles\{overflow:visible!important;overscroll-behavior:auto!important\}/);
});

test('phone help: no welcome card, Close is our only button on the map and presses the open panel tab, history is left alone', async () => {
  const { PHONE_HELP_JS } = await import('../../ops/deploy/rebrand-dist.mjs');
  const made = {}, clicked = [];
  const document = { addEventListener() {}, body: { getAttribute: () => 'layers', appendChild() {} }, createElement: () => ({ dataset: {}, addEventListener(t, f) { made[this.id] = f; } }), querySelector: (q) => ({ click: () => clicked.push(q), getAttribute: () => 'false' }) };
  new Function('location', 'document', 'setInterval', 'Cesium', PHONE_HELP_JS)({ search: '' }, document, () => {}, {});
  // 12-30: a Streets pill lay on the camera pins, so a tap on a pin switched the map; More > Map source has that choice
  assert.deepEqual(Object.keys(made), ['ga-close']);
  made['ga-close']();
  assert.deepEqual(clicked, ['button[data-mobile-sheet="layers"]']);
  assert.doesNotMatch(PHONE_HELP_JS, /popstate|pushState|replaceState|history/);
});

test('the phone swipe check runs on our deploy and can never block an engine update', () => {
  const dir = new URL('../../.github/workflows/', import.meta.url);
  // GitHub rejects a step with a repeated key (12-22: env: twice, no deploy possible); there is no YAML library here
  for (const f of readdirSync(dir)) {
    for (const step of readFileSync(new URL(f, dir), 'utf8').split(/^      - /m).slice(1)) {
      const keys = [...step.split(/^ {0,6}\S/m)[0].matchAll(/^(?: {8})?([a-z-]+):/gm)].map((m) => m[1]);
      assert.equal(new Set(keys).size, keys.length, `${f}: a step repeats a key: ${keys}`);
    }
  }
  const flow = (f) => readFileSync(new URL(f, dir), 'utf8');
  assert.match(flow('server-deploy.yml'), /id: smoke[\s\S]{0,300}PHONE_CHECK: \$\{\{ !inputs\.pictures && '1' \|\| '' \}\}/);
  assert.doesNotMatch(flow('gev-update.yml'), /PHONE_CHECK/);
});

test('phone help buttons hide in every full-screen mode of the engine and in embeds', async () => {
  const { PHONE_HELP_CSS } = await import('../../ops/deploy/rebrand-dist.mjs');
  const list = /EXCLUSIVE_SURFACE_CLASSES = Object\.freeze\(\[([^\]]+)\]/.exec(readFileSync(new URL('../../gev/src/exclusiveSurfaces.js', import.meta.url), 'utf8'))[1];
  const names = [...list.matchAll(/'([a-z-]+)'/g)].map((m) => m[1]).concat('ui-embed');
  assert.ok(names.length >= 5);
  const hide = /:is\(([^)]+)\) #ga-close\{display:none!important\}/.exec(PHONE_HELP_CSS)[1];
  for (const n of names) assert.ok(hide.split(',').includes(`.${n}`), n);
});

test('layer list controls are finger sized on phones; the engine still uses those class names', async () => {
  const { PHONE_TAP_SIZE } = await import('../../ops/deploy/rebrand-dist.mjs');
  const dir = new URL('../../gev/src/', import.meta.url);
  const all = readdirSync(dir, { recursive: true }).filter((f) => /\.(js|vue)$/.test(f)).map((f) => readFileSync(new URL(String(f).replaceAll('\\', '/'), dir), 'utf8')).join('');
  for (const [, name] of PHONE_TAP_SIZE.matchAll(/\.((?:data|layer|panel)-[a-z_-]+)/g)) assert.ok(all.includes(name), name);
});

test('a gauge card says Latest observation, and the News Sources heading is hidden with its switch', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const built = 'basin:nt("Basin"),value:nt("Index"),band:nt("Level")';
  const out = m.BRAND.reduce((s, [re, to]) => s.replace(re, to), built);
  assert.equal(out, 'basin:nt("Basin"),value:nt("Latest observation"/*ga-reading*/),band:nt("Level")');
  assert.match(m.HIDE_NEWS_SECTIONS, /^\.news-readout__field:has\(>\.news-readout__sections\)/);
});

test('an empty plate-reader tile is read as empty; every other 404 stays a 404', async () => {
  const { PHONE_HELP_JS } = await import('../../ops/deploy/rebrand-dist.mjs');
  const scope = { fetch: async () => new Response('', { status: 404 }) };
  new Function('globalThis', 'location', 'document', 'sessionStorage', 'addEventListener', 'Response', 'Cesium', PHONE_HELP_JS)(scope, { search: '' }, { body: null }, { setItem() {} }, () => {}, Response, {});
  assert.equal((await scope.fetch('https://tiles.dontgetflocked.com/cameras-ca-hourly/12/1239/1514.mvt')).status, 200);
  assert.equal((await scope.fetch('https://tiles.dontgetflocked.com/cameras-us-hourly.json')).status, 404);
  assert.equal((await scope.fetch('https://example.com/a.mvt')).status, 404);
});

// Checker 12-23: the marker alone stays green whatever the engine does. These are the two facts the fix stands on.
test('the engine still reads plate-reader tiles from that host with a late globalThis.fetch', async () => {
  const { PHONE_HELP_JS } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(PHONE_HELP_JS, /ga-alpr-empty/);
  const { readFileSync } = await import('node:fs');
  const source = readFileSync(new URL('../../g' + 'ev/src/layers/alpr/source.js', import.meta.url), 'utf8');
  assert.match(source, /https:\/\/tiles\.dontgetflocked\.com\/cameras-/);
  assert.match(source, /tileFetchImpl = \(\.\.\.args\) => globalThis\.fetch\(\.\.\.args\)/);
});

// 12-23 rival check: false Google text, a refused robots.txt, and models fetched again on every visit.
test('loading text, robots file and model caching', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const { readFileSync } = await import('node:fs');
  // as built: both lines of the engine's choice, "x?a:b", say the same honest thing
  assert.equal(m.rebrand('t(k?`Loading Google 3D Tiles...`:`Loading the keyless globe...`)'), 't(k?`Loading the map...`:`Loading the map...`)');
  const file = (s) => m.rebrandTranslations(m.rebrand(s));
  assert.doesNotMatch(file('{`Initializing photorealistic world...`:`Fotorealistische Welt wird initialisiert...`,`a`:`b`};<p>Initializing photorealistic world...</p>'), /otoreal/);
  assert.equal(m.ROBOTS_TXT, 'User-agent: *\nAllow: /\n');
  const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  assert.match(nginx, /\/robots\[\.\]txt/);
  assert.match(nginx, /"~\^0 200 \/\(models\|sprites\)\/" "public, max-age=86400";/);
});

// 12-25: phones load the half-size icon sheets; blocked, every icon fell back to a flat one.
test('proxy serves every icon sheet, full and half size', async () => {
  const { readFileSync } = await import('node:fs');
  const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  const line = nginx.split('\n').find((l) => l.includes('/sprites/(aircraft'));
  const rule = new RegExp(line.slice(line.indexOf('^'), line.lastIndexOf('"')));
  const listed = JSON.parse(readFileSync(new URL('../../data/proxy-allowlist.json', import.meta.url), 'utf8'));
  const pattern = new RegExp(listed.routes.find((r) => r.id === 'view-sprites').pattern);
  for (const kind of ['aircraft', 'satellite', 'transit', 'vessel']) {
    for (const size of ['', '-half']) {
      assert.match(`GET /sprites/${kind}-views${size}.webp`, rule);
      assert.match(`/sprites/${kind}-views${size}.webp`, pattern);
    }
  }
});

test('a missing file answered with the app page is never cached', async () => {
  const { readFileSync } = await import('node:fs');
  const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  assert.match(nginx, /map \$upstream_http_content_type \$is_page \{ default 0; "~\^text\/html" 1; \}/);
  const rules = [...nginx.matchAll(/"~(\^[^"]+)" "public, max-age=/g)].map((m) => new RegExp(m[1]));
  assert.equal(rules.length, 2);
  assert.ok(rules.some((r) => r.test('0 200 /models/fleet/a.glb')));
  for (const r of rules) assert.ok(!r.test('1 200 /models/zz-missing.glb') && !r.test('1 200 /assets/index-AbCdEf12.js'));
});

// 12-23 lost visitor (menus): our pill over loading and menus, Arabic collisions, sideways list over the whole map, no way back from text pages.
test('phone pills hide over menus, mirror in Arabic, sideways list leaves the map, text pages open the map', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const { readFileSync } = await import('node:fs');
  assert.match(m.PHONE_HELP_CSS, /body:has\(#loading-screen:not\(\.hidden\),#locale-picker\.is-open,/);
  assert.match(m.PHONE_HELP_CSS, /html\[dir=rtl\] body\.mobile-shell #ga-close\{left:auto;right:12px\}/);
  assert.match(m.PRIVACY_CSS, /:is\(#ga-privacy,#ga-about\)\{inset:88px auto auto;inset-inline:112px auto;/); // mirrors by itself
  assert.match(readFileSync(new URL('../../site/src/layouts/Base.astro', import.meta.url), 'utf8'), /class="open-map" href="\/"/);
});

// checker 12-23: CI went red because the built-map list still named a string we had changed. Catch that here.
test('every CSS string the built-map check requires is one we still write', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const { readFileSync } = await import('node:fs');
  const must = readFileSync(new URL('../../ops/deploy/check-built-map.mjs', import.meta.url), 'utf8');
  const height = /--mobile-sheet-max-height:calc\(100dvh - (\d+)px\)/.exec(m.SIDEWAYS_FIXES);
  assert.ok(height && must.replaceAll('\\', '').includes(`--mobile-sheet-max-height:calc(100dvh - ${height[1]}px)`));
});

// 12-30: the sideways list pushed the required map credit off the top. Measured live: tab bar 58px, then the sheet, 6px gap, 16px credit line.
// 12-31: Close, Privacy and Stories lay across the open list. Measured live: Close is 44px high, Privacy too.
test('sideways, the map credit, Close and Privacy all fit above the open panel, and Stories is away', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const sheetTop = Number(/--mobile-sheet-max-height:calc\(100dvh - (\d+)px\)/.exec(m.SIDEWAYS_FIXES)[1]) - 58;
  const sideways = (css, id) => /@media \(max-height:500px\)\{(.*)/.exec(css)[1].split(id + '{')[1].split('}')[0];
  const close = sideways(m.PHONE_HELP_CSS, '#ga-close'), privacy = sideways(m.PRIVACY_CSS, '#ga-privacy'), px = (rule, side) => Number(new RegExp(side + ':(\\d+)px').exec(rule)[1]);
  assert.ok(sheetTop - 22 >= 0, 'credit cut off at the top');
  assert.ok(px(close, 'top') + 44 <= sheetTop, 'Close lies on the panel');
  assert.ok(px(privacy, 'top') + 44 <= sheetTop, 'Privacy lies on the panel');
  assert.ok(px(privacy, 'right') >= px(close, 'right') + 91 && /left:auto/.test(close) && /left:auto/.test(privacy), 'both at the right, side by side: the credit is at the left');
  assert.match(m.SIDEWAYS_FIXES, /body\.mobile-shell:is\(\[data-mobile-sheet\],:has\([^)]*\)\) :is\(#top-center-actions,#corner-actions,#locale-picker,#gev-stories\)\{visibility:hidden!important\}/);
});

test('the tagline key follows our English one and its translation stays in its own language, in both cases (12-31: Spanish read LIVE PLANES, SHIPS AND CAMERAS)', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrand('"Your window to the world":`Das Fenster zur Welt`,x:1'), '"Live planes, ships and cameras":`Das Fenster zur Welt`,x:1');
  assert.equal(rebrand('"YOUR WINDOW TO THE WORLD":`DAS FENSTER ZUR WELT`'), '"LIVE PLANES, SHIPS AND CAMERAS":`DAS FENSTER ZUR WELT`');
});

// 12-31: a Spanish visitor read "Loading the map..." and "SIMULATED — no live traffic data" between Spanish lines
test('our own English lines take each language\'s words for the engine line beside them, never a false promise', async () => {
  const { rebrand, rebrandTranslations } = await import('../../ops/deploy/rebrand-dist.mjs');
  // as built: any quote, one-word keys without quotes, a value used twice as a variable
  const file = rebrandTranslations(rebrand('let wd=`Simulado`,o={"Loading Google 3D Tiles...":`Cargando Google 3D Tiles...`,"Initializing photorealistic world...":`Mundo fotorrealista...`,"LOADING LIVE DATA":"CARGANDO DATOS EN VIVO","Loading the keyless globe...":`Cargando el globo sin clave...`,"NOT Simulated":`x`,Simulated:wd,"SIMULATED — add TomTom key for live":`SIMULADO — clave de TomTom`,"Simulated (no live flow on this road)":`Simulado (sin flujo en vivo)`,"Simulated (no TomTom key)":`Simulado (sin clave de TomTom)`};'));
  const o = new Function(file + 'return o')();
  assert.equal(o['Loading the map...'], 'CARGANDO DATOS EN VIVO');
  assert.equal(o['Live flights, ships, satellites, cameras and weather on one 3D globe. Loading...'], 'CARGANDO DATOS EN VIVO');
  assert.equal(o['SIMULATED — no live traffic data'], 'Simulado');
  assert.equal(o['Simulated (no live traffic data)'], 'Simulado (sin flujo en vivo)');
  assert.doesNotMatch(file, /TomTom|Google|fotorreal|sin clave/);
});

test('every engine line we borrow words from is translated in all 13 languages', async () => {
  const dir = new URL('../../gev/src/i18n/locales/', import.meta.url), files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.equal(files.length, 13);
  for (const f of files) { const words = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); for (const k of ['LOADING LIVE DATA', 'Simulated', 'Simulated (no live flow on this road)', 'Latest observation']) assert.ok(words[k] && words[k] !== k, `${f}: ${k}`); }
});

test('nobody gets the welcome card, also not where the browser cannot store that it was closed (12-31: it hid an empty map)', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  const built = 'let i=new URLSearchParams(r);return i.get(`welcome`)===`0`||i.get(`embed`)===`1`||globalThis.GEV_EMBED_INLINE===!0?!1:i.get(`welcome`)===`1`||x!==`suppressed`';
  const shows = (code, r) => new Function('r', 'x', code)(r, null);
  assert.equal(shows(built, ''), true);
  for (const q of ['', '?welcome=1']) assert.equal(shows(rebrand(built), q), false);
  assert.match(readFileSync(new URL('../../gev/src/firstRunExperience.js', import.meta.url), 'utf8'), /params\.get\('welcome'\) === '0'\) return false/);
});

test('Privacy stays off the cockpit', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(m.PRIVACY_CSS, /\.cockpit-mode #ga-privacy\{display:none!important\}/);
});

// Lighthouse and the browser sweep, 12-23: Sources links told apart by colour only; the language button was 33x32 on a phone.
test('Sources links are underlined and the language button is finger size', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../../site/src/styles/terminal.css', import.meta.url), 'utf8'), /main td a, main dd a \{ text-decoration: underline/);
  assert.match(m.PHONE_TAP_SIZE, /\.locale-picker-button\{min-height:44px;min-width:44px;justify-content:center\}/);
});

test('sideways: language menu opens downward, and the engine still has what the CSS points at', async () => {
  const { SIDEWAYS_FIXES } = await import('../../ops/deploy/rebrand-dist.mjs');
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(SIDEWAYS_FIXES, /\.locale-picker-popup\{top:[^}]*bottom:auto!important/);
  // below 768px the engine's menu is a fixed bottom sheet: "top:100%" there put it under the screen; above, it must end over the tab bar
  assert.match(SIDEWAYS_FIXES, /@media \(max-width:767\.98px\)\{\.locale-picker-popup\{bottom:64px!important/);
  assert.match(SIDEWAYS_FIXES, /@media \(min-width:768px\)\{\.locale-picker-popup\{[^}]*max-height:calc\(100dvh - 168px\)/);
  assert.doesNotMatch(SIDEWAYS_FIXES, /#hStories\{position/);
  assert.match(gev('src/ui/mobileShell.js'), /dataset\.mobileSheet/);
  const all = readdirSync(new URL('../../gev/src/', import.meta.url), { recursive: true }).filter((f) => /\.(js|vue)$/.test(f) && !f.includes('test')).map((f) => gev('src/' + f.replaceAll('\\', '/'))).join('\n');
  for (const name of ['locale-picker-popup', 'locale-picker-list', 'hStories', 'gev-stories']) assert.ok(all.includes(name), name);
});

test('the Stories header says our name in the built form, and Stories never covers the language menu', async () => {
  const { rebrand, SIDEWAYS_FIXES } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrand('[p(`GOD\'S EYE `),f(`b`,null,`VIEW`)],-1)'), '[p(`GOD\'S `),f(`b`,null,`ATLAS`)],-1)');
  // outside every media block, so portrait gets it too
  assert.ok(SIDEWAYS_FIXES.endsWith('}}body:has(.locale-picker.is-open) #hStories{visibility:hidden}'));
});

// 12-30, all seen on the live phone page. Each line fails with its bug put back.
test('search box fills the bar, one tab is chosen, OFF can be read, the source list is not cut off', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(m.HIDE_AI_BUTTONS, /body #gev-omnibar\{width:calc\(var\(--omnibar-dock-width\) - 12px\)!important\}/);
  assert.match(m.HIDE_AI_BUTTONS, /\.omnibar-results\{left:-6px!important;right:-6px!important\}/);
  // every green rule stops while Context or More is open, and starts below <body>: body carries the same attribute, so one that can match body paints the whole page green
  const rules = m.GREEN_LAYERS_TAB.match(/[^{}]+(?=\{)/)[0].split(',body').map((x, i) => (i ? 'body' : '') + x).concat(m.GREEN_LAYERS_TAB.match(/\}([^{}]+)\{/)[1]);
  assert.equal(rules.length, 3);
  for (const r of rules) assert.match(r, /^body\.mobile-shell:not\(\[data-mobile-sheet="context"\],\[data-mobile-sheet="more"\]\) \[data-mobile-sheet="layers"\]( \*)?$/);
  // contrast of the quiet text on the panel's near black (11,15,24): 4.5 to 1 is the reading minimum
  const [, r, g, b, a] = /--text-dim:rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(m.READABLE_DIM).map(Number);
  const back = [11, 15, 24], lum = (c) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (lum([r, g, b].map((v, i) => v * a + back[i] * (1 - a))) + 0.05) / (lum(back) + 0.05);
  assert.ok(ratio >= 4.5, String(ratio));
  assert.match(m.CREDITS_PANEL, /\(max-width:575px\)\{\.gev-credits-panel\{inset:0!important\}\}/);
  const { readFileSync } = await import('node:fs');
  const built = readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8');
  assert.ok(built.includes('${READABLE_DIM}${CREDITS_PANEL}'), 'both reach the page');
});

test('a shared map link shows a title, a line and a picture; the picture file exists', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const html = m.shareTags("<html><head><title>God's Atlas</title></head><body></body></html>");
  assert.match(html, /<title>God's Atlas: live 3D globe[^<]*<\/title>/);
  assert.match(html, /property="og:image" content="https:\/\/godsatlas\.com\/share\.png"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.equal(m.shareTags(html), html, 'twice must add nothing');
  const { readFileSync } = await import('node:fs');
  const png = readFileSync(new URL('../../site/public/share.png', import.meta.url));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

test('the built-map check and the phone check no longer expect the list to open by itself', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (f) => readFileSync(new URL('../../ops/deploy/' + f, import.meta.url), 'utf8');
  assert.doesNotMatch(read('check-built-map.mjs'), /ga-first-visit/);
  const smoke = read('map-smoke.mjs');
  const tap = smoke.indexOf(`tap('button[data-mobile-sheet="layers"]')`);
  assert.ok(tap > 0 && tap < smoke.indexOf(`waitForSelector('body[data-mobile-sheet="layers"]`), 'the phone check must tap Layers before it waits for the list');
});

// Mike 12-30: Google Analytics beside Cloudflare (it was Cloudflare only since 12-24). Only these two script hosts, and no cookie bar.
test('visits: the map allows the two counters and nothing wider, and shows no cookie bar', async () => {
  const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  const [, re, to] = /"~(\^\(\?<csp_head>[^"]+)" "(\$csp_head [^"]+)"/.exec(read('ops/proxy/nginx.allowlist.conf'));
  const engine = "default-src 'self'; script-src 'self' blob:; img-src 'self'", { csp_head, csp_tail } = new RegExp(re).exec(engine).groups;
  assert.equal(to.replace('$csp_head', csp_head).replace('$csp_tail', csp_tail), "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com https://www.googletagmanager.com blob:; img-src 'self'");
  for (const f of ['ops/deploy/rebrand-dist.mjs', 'site/src/layouts/Base.astro']) assert.doesNotMatch(read(f), /googletagmanager|gtag|ga-consent/, `${f}: Google code lives in google-visits.js only`);
  assert.equal(existsSync(new URL('../../site/public/ga-consent.js', import.meta.url)), false);
  const map = read('site/src/pages/privacy/index.astro').split('<h2>The map</h2>')[1];
  for (const host of ['static.cloudflareinsights.com', 'www.googletagmanager.com', 'google-analytics.com']) assert.ok(map.includes(`<code>${host}</code>`), `the map section must name ${host}`);
  const d = mkdtempSync(join(tmpdir(), 'visits-'));
  writeFileSync(join(d, 'index.html'), '<head></head><body></body>'); rebrandDist(d); rebrandDist(d);
  assert.equal(readFileSync(join(d, 'ga-phone-help.js'), 'utf8').split('G-JHTDLK1698').length, 2, 'on the map, once');
  rmSync(d, { recursive: true, force: true });
});

test('Google Analytics: late, no cookie in the EEA, UK and Switzerland, no ads, no position, one page view, never for robots or embeds', async () => {
  const { VISITS_JS } = await import('../../ops/deploy/rebrand-dist.mjs');
  const open = ({ href = 'https://live.godsatlas.com/?q=home#v=2&lat=51.5&lon=-0.1', nav = {}, framed = false, seconds = 0 } = {}) => {
    const added = [], timers = [], onLoad = [], window = {};
    window.top = framed ? {} : window;
    const globe = { on: false }, loading = { classList: { contains: () => globe.on } };
    const document = { readyState: 'loading', referrer: 'https://news.example/a?who=me#x', getElementById: () => loading, createElement: () => ({}), head: { appendChild: (s) => added.push(s) } };
    new Function('window', 'document', 'navigator', 'location', 'addEventListener', 'setTimeout', VISITS_JS)(window, document, nav, new URL(href), (_, f) => onLoad.push(f), (f) => timers.push(f));
    assert.equal(added.length, 0, 'nothing before the page has loaded');
    onLoad.forEach((f) => f());
    for (let i = 0; i < seconds; i++) timers.shift()?.();
    const early = added.length; globe.on = true; timers.shift()?.();
    return { added, early, window, calls: (window.dataLayer || []).map((a) => [...a]) };
  };
  const { added, early, window, calls } = open({ seconds: 5 });
  assert.equal(early, 0, 'it waits for the globe');
  assert.deepEqual(added.map((s) => [s.src, s.async]), [['https://www.googletagmanager.com/gtag/js?id=G-JHTDLK1698', true]]);
  assert.equal(open({ seconds: 31 }).early, 1, 'a globe that never comes is still a visit');
  assert.deepEqual(calls.map((c) => c.slice(0, 2).map(String)).map((c, i) => (i === 2 || i === 3 ? c[0] : c.join(' '))), ['consent default', 'consent default', 'set', 'js', 'config G-JHTDLK1698', 'event page_view'], 'consent first, then the settings, then one page view');
  const [europe, world] = [calls[0][2], calls[1][2]], ads = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  const { region, ...denied } = europe;
  assert.deepEqual(denied, { ...ads, analytics_storage: 'denied' });
  assert.deepEqual(world, { ...ads, analytics_storage: 'granted' });
  for (const c of 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ')) assert.ok(region.includes(c), c);
  assert.deepEqual(calls[2][1], { send_page_view: false, page_location: 'https://live.godsatlas.com/', page_referrer: 'https://news.example/a', allow_google_signals: false, allow_ad_personalization_signals: false });
  assert.doesNotMatch(JSON.stringify(calls), /lat=|q=home|who=me/);
  assert.equal(calls[4].length, 2);
  assert.deepEqual(Object.keys(calls[5][2]), ['send_to', 'event_callback']);
  calls[5][2].event_callback();
  assert.equal(window['ga-disable-G-JHTDLK1698'], true, 'off after the one page view, so nothing Google adds by itself is sent');
  const none = [{ framed: true }, { href: 'https://live.godsatlas.com/?embed=1' }, { nav: { webdriver: true } }, { nav: { globalPrivacyControl: true } }, { nav: { doNotTrack: '1' } },
    ...['http://localhost:5173/', 'http://127.0.0.1:8080/', 'https://worldtrafficcameras.pages.dev/'].map((href) => ({ href }))];
  for (const visit of none) assert.equal(open({ ...visit, seconds: 31 }).window.dataLayer, undefined, JSON.stringify(visit));
  assert.equal(open({ href: 'https://godsatlas.com/privacy/' }).added.length, 1, 'the text pages count too');
});

test('inbox audit 12-24: each provider credit is worded as its row asks, and the map has a contact link', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(rebrand('{kind:`xyz`,url:a,tiling:`webMercator`,maxLevel:b,credit:Gne(Hne)}'), /credit:\{text:Hne,href:`https:\/\/www\.openstreetmap\.org\/copyright`,inline:!0\}/);
  assert.match(rebrand('(Iceland): road camera images, fetched live, from the '), /road camera list and images, accessed on \$\{new Date\(\)/);
  assert.equal(rebrand('Air-quality observations: <a href="https://openaq.org/" rel="noopener">OpenAQ</a>'), 'Air quality data: <a href="https://openaq.org/" rel="noopener">OpenAQ (openaq.org)</a>');
  assert.match(rebrand('>digitraffic.fi</a>, license CC BY 4.0'), /license <a href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/"/);
  assert.equal(rebrand('Satellites (TLEs and SATCAT): CelesTrak ('), 'Orbital data from CelesTrak (');
  assert.match(rebrand('City of Austin, TX — <a href="https://data.austintexas.gov"'), /Austin Transportation &amp; Public Works — <a/);
  const d = mkdtempSync(join(tmpdir(), 'about-'));
  writeFileSync(join(d, 'index.html'), '<head></head><body></body>'); rebrandDist(d); rebrandDist(d);
  assert.equal(readFileSync(join(d, 'index.html'), 'utf8').split('<a id="ga-about" href="https://godsatlas.com/about/"').length, 2);
  rmSync(d, { recursive: true, force: true });
});

test('the engine script waits behind the loading screen and still runs before the app', () => {
  const d = mkdtempSync(join(tmpdir(), 'defer-'));
  writeFileSync(join(d, 'index.html'), '<head><script src="/cesium/Cesium.js"></script><script type="module" src="/app.js"></script></head><body></body>');
  rebrandDist(d); rebrandDist(d);
  const html = readFileSync(join(d, 'index.html'), 'utf8');
  assert.equal(html.split('<script defer src="/cesium/Cesium.js"></script>').length, 2);
  assert.ok(html.indexOf('Cesium.js') < html.indexOf('type="module"'));
  rmSync(d, { recursive: true, force: true });
});

test('no engine: the page says what the map is, never a code error; with the engine nothing is replaced', async () => {
  const { PHONE_HELP_JS } = await import('../../ops/deploy/rebrand-dist.mjs');
  const run = (Cesium) => {
    let shown = null; const box = { replaceChildren: (n) => { shown = n; } };
    const document = { getElementById: (id) => (id === 'loading-screen' ? box : null), createElement: () => ({ style: {} }), querySelectorAll: () => [], body: null };
    new Function('document', 'Cesium', 'location', 'sessionStorage', 'addEventListener', 'globalThis', PHONE_HELP_JS)(document, Cesium, { search: '' }, { setItem() {} }, () => {}, {});
    return shown;
  };
  assert.match(run(undefined).innerHTML, /<h1[^>]*>God's Atlas: live 3D map/);
  assert.equal(run({}), null);
});

test('the globe is sharp on every quality setting, weak phones included, and the engine still writes the settings this way (owner 12-30)', () => {
  assert.equal(sharpGlobe('{low:{dprCap:1,msaa:0,terrainDetail:.4,p:1},balanced:{dprCap:1.5,msaa:2,terrainDetail:.6,p:1},high:{dprCap:2,msaa:4,terrainDetail:.85,p:1}}'), '{low:{dprCap:1.5,msaa:0,terrainDetail:1,p:1},balanced:{dprCap:1.5,msaa:2,terrainDetail:1,p:1},high:{dprCap:2,msaa:4,terrainDetail:1,p:1}}');
  const src = sharpGlobe(readFileSync(new URL('../../gev/src/viewQuality.js', import.meta.url), 'utf8')), all = (re) => [...src.matchAll(re)].map((m) => m[1]);
  assert.deepEqual(all(/terrainDetail: ([\d.]+),/g), ['1', '1', '1', '1']);
  assert.deepEqual(all(/dprCap: ([\w.]+),/g), ['1.5', '1.5', '2', 'Infinity']);
  // map labels: at 1 pixel every 0 read as an 8; run the built function as a phone and as a laptop
  const ratio = new Function('Kc', sharpGlobe('return function(e,t=1/0){return Kc(e)?1:Math.min(t,Math.max(1,Number(e==null?void 0:e.devicePixelRatio)||1))}'));
  assert.equal(ratio(() => true)({ devicePixelRatio: 3 }), 2);
  assert.equal(ratio(() => false)({ devicePixelRatio: 1 }), 2);
  assert.equal(ratio(() => false)({ devicePixelRatio: 3 }), 3);
});

test('on a phone a tapped thing is not hidden behind its own card: the map slides up by half of what the sheet covers, and only that lifts it', () => {
  const [, sheet, moved] = LAYER_CHECK_CSS.match(/body\.mobile-shell\[data-mobile-sheet="(\w+)"\] :is\(([^)]*)\)\{translate:0 calc\(var\(--mobile-sheet-cover,0px\)\/-2\)\}/);
  assert.equal(sheet, 'context', 'opening the Layers list must not move the map');
  // the engine's own lift of a followed thing, as built, must be off for every sheet height, or it is lifted twice
  const lift = new Function('A', 'e', 'document', rebrand('{return e>0&&e<=A?e/2:0}').slice(1, -1));
  const on = (mobileSheet) => ({ body: { dataset: { mobileSheet } } });
  for (const cover of [0, 0.3, 0.55, 0.75, 0.9]) {
    assert.equal(lift(0.75, cover, on('context')), 0);
    assert.equal(lift(0.75, cover, on('layers')), cover > 0 && cover <= 0.75 ? cover / 2 : 0, 'the engine keeps its own lift where the map does not slide');
  }
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  // the engine draws the map in one box and the labels in another beside it: both must move, or a label leaves its bus
  const labels = gev('src/overlays/worldOverlay.js').match(/const ROOT_ID = '([\w-]+)'/)[1], map = gev('src/app/scene.js').match(/getElementById\('(\w+)'\)/)[1];
  assert.deepEqual(moved.split(',').sort(), ['#' + map, '#' + labels].sort());
  assert.match(gev('src/ui/followAboveSheet.js'), /return cover > 0 && cover <= MAX_COVER \? cover \/ 2 : 0;/);
  assert.match(gev('src/ui/mobileShell.js'), /writeVar\('--mobile-sheet-cover', `\$\{Math\.round\(cover\)\}px`\)/);
});

test('with a card open no label is lost: never under Close or Privacy, and on a sideways phone beside its thing, not off the top', async () => {
  const { PHONE_HELP_JS, PRIVACY_LINK } = await import('../../ops/deploy/rebrand-dist.mjs');
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  // the engine keeps labels off anything with this mark
  const made = [], document = { addEventListener() {}, body: { appendChild: (e) => made.push(e) }, createElement: () => ({ dataset: {}, addEventListener() {} }) };
  new Function('location', 'document', 'sessionStorage', 'Cesium', PHONE_HELP_JS)({ search: '' }, document, { setItem() {} }, {});
  assert.ok('worldOverlayOccluder' in made.find((e) => e.id === 'ga-close').dataset);
  assert.match(PRIVACY_LINK, / data-world-overlay-occluder /);
  assert.match((await import('../../ops/deploy/rebrand-dist.mjs')).ABOUT_LINK, / data-world-overlay-occluder /);
  // the engine's choice of sides, as built
  const sides = new Function('t', 'c', 'r', 'l', 'p', 'a', 'document', rebrand('return (function({anchorX:e,viewportHeight:a,gap:o=12,verticalOnly:p=!1},h=[]){let g=t-c-r>=4?`above`:`below`,_=p?V:Q,v=_[l]||_[g],y=1;return v})({viewportHeight:a,verticalOnly:p})').replace('_=p?V:Q', '_=p?{above:["above","below"]}:{}'));
  const at = (height, mobileSheet) => sides(300, 10, 100, 'auto', true, height, { body: { dataset: { mobileSheet } } });
  assert.deepEqual(at(390, 'context'), ['right', 'left']);
  assert.deepEqual([at(390, undefined), at(390, 'layers'), at(844, 'context')], Array(3).fill(['above', 'below']), 'everywhere else the engine decides');
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(m.PHONE_HELP_CSS, /@media \(max-height:500px\)\{body\.mobile-shell\[data-mobile-sheet\] #ga-close\{left:auto;right:12px;top:4px\}\}/, 'Close leaves the middle, where the tapped thing is');
  for (const [name, css] of Object.entries(m)) if (typeof css === 'string' && name.endsWith('_CSS') && name !== 'PHONE_HELP_CSS') assert.doesNotMatch(css, /#ga-close[^{}]*\{[^}]*(left|right|top):/, name + ' places Close a second time');
  assert.ok(gev('src/overlays/worldOverlayChrome.js').includes("HOST_OCCLUDER_SELECTOR = '[data-world-overlay-occluder]'"), 'the engine still knows that mark');
});

test('a tapped animal keeps its card: the click that ends the tap, or one in the panel, a tab or the layer list, does not close it; the X and any other click do', () => {
  // the engine's outside-click rule, as built
  const built = '(P=>{var q;if(!l.value||c.contains(P.target))return;const B=In(n);B&&(P.target===B||(q=B.contains)!=null&&q.call(B,P.target))||e.clearSightingSelection()})';
  const run = (code, nearest) => {
    let closed = false;
    const target = { closest: (sel) => (nearest && sel.split(',').includes(nearest) ? { id: nearest[0] === '#' ? nearest.slice(1) : '' } : null) };
    new Function('l', 'c', 'In', 'n', 'e', 'return ' + code)({ value: {} }, { contains: () => false }, () => null, null, { clearSightingSelection: () => { closed = true; } })({ target });
    return closed;
  };
  assert.equal(run(built, '#mobile-sheet-backdrop'), true); // the engine's fault
  const ours = rebrand(built);
  assert.equal(run(ours, '#mobile-sheet-backdrop'), false);
  for (const kept of ['#right-context-rail', '#mobile-tab-bar', '#left-panel-stack']) { assert.equal(run(built, kept), true); assert.equal(run(ours, kept), false, kept); }
  assert.equal(run(ours, '.entity-card__close'), true);
  assert.equal(run(ours, null), true);
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(gev('src/ui/wildlifeSightingCard.js'), /if \(!selected\.value \|\| host\.contains\(event\.target\)\) return;/);
  assert.match(gev('src/ui/mobileShell.js'), /target\?\.id === 'mobile-sheet-backdrop'/);
  assert.match(gev('src/ui/views/panels/PhoneTabBar.vue'), /<nav id="mobile-tab-bar"/);
  assert.match(gev('src/ui/mobileShell.js'), /'left-panel-stack', 'right-context-rail'/);
  assert.match(gev('src/ui/views/panels/EntityCard.vue'), /class="entity-card__close"/);
});

test('on a phone Radio and Space Missions leave the Layers list open; from the search box, or on a desktop, their panel still opens', () => {
  // the engine's two callers, as built
  const radio = '{var o,s,c;this.actions.setPanelCollapsed(`global-context-panel`,!1,{explicit:!0}),(o=(s=this.actions).revealPanel)==null||o.call(s,`global-context-panel`),(c=globalThis.document)==null||c.dispatchEvent(new CustomEvent(`gev:radio-show-stations`))}';
  const missions = '({showMissions:e=>{var t,n;this.setPanelCollapsed(`global-context-panel`,!1,{explicit:!0}),this.revealPanel(`global-context-panel`),(t=globalThis.document)==null||(n=t.dispatchEvent)==null||n.call(t,new CustomEvent(`gev:context-missions`,{detail:e}))}})';
  const opens = (code, sheet, detail) => {
    let opened = false, told = false;
    const revealPanel = () => { opened = true; }, setPanelCollapsed = () => {}, document = { body: { dataset: { mobileSheet: sheet } }, dispatchEvent: () => { told = true; } };
    const self = { actions: { setPanelCollapsed, revealPanel }, setPanelCollapsed, revealPanel };
    const made = new Function('document', 'globalThis', 'CustomEvent', code[0] === '(' ? 'return ' + code : code).call(self, document, { document }, class {});
    made?.showMissions(detail);
    assert.ok(told, 'the panel is still told what to show');
    return opened;
  };
  assert.equal(opens(radio, 'layers'), true); // the engine's fault
  assert.equal(opens(missions, 'layers', { keepFollow: true }), true);
  for (const code of [radio, missions]) {
    assert.equal(opens(rebrand(code), 'layers', { keepFollow: true }), false);
    assert.equal(opens(rebrand(code), undefined, { keepFollow: true }), true);
  }
  assert.equal(opens(rebrand(missions), 'layers', { keepFollow: false }), true, 'a launch tapped on the globe opens its card');
});

test('on a phone the panel opens at the playing station or the missions, not at flight counts above them', () => {
  const heard = {}, asked = [], scrolled = [];
  const document = { addEventListener: (type, f) => { heard[type] = f; }, body: { appendChild() {} }, createElement: () => ({ dataset: {}, addEventListener() {} }), querySelector: (q) => { asked.push(q); return { scrollIntoView: (o) => scrolled.push(o.block) }; } };
  new Function('location', 'document', 'sessionStorage', 'setTimeout', 'globalThis', 'Cesium', PHONE_HELP_JS)({ search: '' }, document, { setItem() {} }, (f) => f(), {}, {});
  for (const event of ['gev:radio-selected', 'gev:radio-show-stations', 'gev:context-missions']) heard[event]();
  assert.deepEqual(scrolled, ['start', 'start', 'start']);
  assert.deepEqual(asked.map((q) => q.split(' ').pop()), ['.radio-stations', '.radio-stations', '.nearby-missions']);
  assert.ok(asked.every((q) => q.startsWith('body.mobile-shell[data-mobile-sheet="context"] ')), 'never on a desktop, nor under the Layers list');
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(gev('src/layers/radio/interaction.js'), /'gev:radio-selected'/);
  assert.match(gev('src/ui/contextLayerChanges.js'), /'gev:radio-show-stations'/);
  assert.match(gev('src/ui/contextEvents.js'), /'gev:context-missions'/);
  assert.match(gev('src/ui/views/panels/RadioStations.vue'), /class="radio-stations"/);
  assert.match(gev('src/ui/views/panels/NearbyMissions.vue'), /class="nearby-missions"/);
});

test('wildlife from far out says zoom in, not "84,923 sightings in view" over a globe with one pin; closer the count stays', () => {
  // the engine's far-out rule, as built
  const built = 'return!e.error&&!e.query&&aj(e.viewer)>4e5?(c.status=`zoom-in`,c.statusMessage=H(`Zoom in for local sightings`)):0,c';
  const row = (code, band, km, query = {}) => new Function('e', 'aj', 'H', 'c', code)({ error: null, query, band, viewer: km * 1000 }, (m) => m, (s) => s, { countLabel: '84,923 sightings in view' });
  assert.equal(row(built, 'global', 23000).status, undefined); // the engine's fault
  assert.deepEqual(row(rebrand(built), 'global', 23000), { countLabel: '', status: 'zoom-in', statusMessage: 'Zoom in for local sightings' });
  assert.equal(row(rebrand(built), 'cells', 2000).countLabel, '84,923 sightings in view');
  assert.equal(row(rebrand(built), 'cards', 9).status, undefined);
  assert.equal(row(rebrand(built), 'cells', 2000, null).status, 'zoom-in'); // the engine's own case
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(gev('src/layers/wildlifeSightings/controls.js'), /!state\.query &&\s+wildlifeEyeHeight\(state\.viewer\) > WILDLIFE_GRID_HEIGHT_METERS/);
  assert.match(gev('src/layers/wildlifeSightings/lifecycle.js'), /state\.band === 'global' \|\|/);
});

test('air quality from far out says zoom in, not Worldwide over a globe with one dot; closer the row is the engine\'s', () => {
  const built = 'z.map(e=>e.sourceLabel||e.network).join(` · `)'; // as built in the map of 12-31
  const aq = [{ network: 'OpenAQ', sourceLabel: 'OpenAQ · Worldwide', worldwide: true }];
  const row = (code, km, z = aq) => { globalThis.__godsEyeView = km && { viewer: { camera: { positionCartographic: { height: km * 1000 } } } }; try { return new Function('z', 'return ' + code)(z); } finally { delete globalThis.__godsEyeView; } };
  assert.equal(row(built, 23000), 'OpenAQ · Worldwide'); // the engine's fault
  assert.equal(row(rebrand(built), 23000), 'OpenAQ · Coverage limited — zoom in');
  assert.equal(row(rebrand(built), 300), 'OpenAQ · Worldwide');
  assert.equal(row(rebrand(built), 2900), 'OpenAQ · Worldwide');
  assert.equal(row(rebrand(built), 3100), 'OpenAQ · Coverage limited — zoom in');
  assert.equal(row(rebrand(built), null), 'OpenAQ · Worldwide'); // before the map is up
  assert.equal(row(rebrand(built), 23000, [{ network: 'National' }]), 'National');
});
test('the engine still names air quality Worldwide, and has the words we show instead in every language', () => {
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('layers/airQuality/providers.js'), /sourceLabel: 'OpenAQ · Worldwide'/);
  assert.match(gev('layers/airQuality/index.js'), /\.map\(\(entry\) => entry\.sourceLabel \|\| entry\.network\)/);
  for (const lang of ['ar', 'de', 'es', 'fr', 'he', 'it', 'ja', 'pt', 'ru', 'sv', 'uk', 'zh-CN', 'zh-Hant']) assert.ok(JSON.parse(gev(`i18n/locales/${lang}.json`))['Coverage limited — zoom in'], lang);
});

test('a tap on a name on the map opens the thing with that name, not whatever is drawn behind the name', () => {
  // the engine's three pieces, as built: a label painted from an anchor, a plane plate, and the click every layer reads
  const built = 'function put(e){let{record:t,placement:n}=e,r=$u[sd]||($u[sd]=new J);sd++,r.anchorX=n.anchorX,r.anchorY=n.anchorY,r.x=n.x,r.y=n.y,r.w=9,r.h=9,r.entryId=t.entry.id,r.entry=t.entry,r.key=t.key,r.stamp=Yl,ed(t.key,r)}'
    + 'function plates(){for(let n=0;n<S9;n++){let r=x9[n];elt(r,r.cardEntryId===``?0:1)}}'
    + 'function click(e,t,n,r){let i=yt(e),a=Q(e,n,i),o=a?{x:n.x,y:n.y}:Lo(e,n,i),{x:s,y:c}=o,l=new Map,u=(e,t)=>(l.has(e)||l.set(e,t()),l.get(e));return{position:o,top:()=>u(`top`,()=>t().pick(s,c))}}';
  const world = (code) => new Function('icons', `delete globalThis.gaCards; delete globalThis.gaCallouts; let $u=[],sd=0,Yl=1,S9=1,x9=[{x:50,y:50,w:9,h:9,anchorX:10,anchorY:10,sourceId:'a1',cardEntryId:'',paintAlpha:1}];
    const J=Object,ed=()=>{},elt=()=>{},yt=()=>0,Lo=(e,p)=>p,near=(x,y,d)=>icons.filter((i)=>Math.abs(i.x-x)<=d&&Math.abs(i.y-y)<=d),q=()=>({pick:(x,y)=>near(x,y,2)[0]??null,drillPick:(x,y,o)=>near(x,y,o.width/2)});let Q=()=>false;
    ${code};return{put,plates,tap:(x,y,masked=false)=>{Q=()=>masked;return click({},q,{x,y},{}).top()?.id},invalidate:()=>{sd=0},frame:()=>{Yl++;sd=0}}`);
  const icons = [{ set: 'air', id: 'zz', x: 54, y: 54 }, { set: 'air', id: 'b2', x: 10, y: 10 }, { set: 'air', id: 'a1', x: 11, y: 10 }, { set: 'dams', id: '7', x: 30, y: 30 }, { set: 'fires', id: 'card', x: 31, y: 31 }];
  const label = (id, x, y, interactive = false) => ({ record: { key: id, entry: { id, interactive } }, placement: { anchorX: 30, anchorY: 30, x, y } });
  const show = (code) => { const w = world(code)(icons); w.put(label('7', 80, 80)); w.put(label('card', 120, 120, true)); w.put(label('gone', 50, 200)); w.plates(); return w; };
  const engine = show(built);
  assert.equal(engine.tap(54, 54), 'zz'); // the engine's fault: a plane's name opens the plane behind it
  assert.equal(engine.tap(84, 84), undefined); // and a dam's name nothing
  const ours = show(rebrand(built));
  assert.equal(ours.tap(54, 54), 'a1', 'its own plane, also with another one drawn on top of it');
  assert.equal(ours.tap(84, 84), '7');
  assert.equal(ours.tap(124, 124), undefined, 'a card with its own click keeps it');
  assert.equal(ours.tap(54, 204), undefined, 'a name whose thing is not drawn leaves the tap to the engine');
  assert.equal(ours.tap(10, 10), 'b2', 'a tap on an icon is the engine\'s');
  assert.equal(ours.tap(54, 54, true), 'zz', 'where the engine masks the click (outside a night-vision tube) nothing changes');
  ours.invalidate();
  assert.equal(ours.tap(84, 84), '7', 'between two frames the name is still on the screen');
  ours.frame();
  ours.put(label('other', 0, 0));
  ours.put(label('7', 80, 80)); // in the second place, so the next frame's one label does not overwrite it
  ours.frame();
  ours.put(label('other', 0, 0));
  assert.equal(ours.tap(84, 84), undefined, 'a name no longer painted takes no tap');
  delete globalThis.gaCards; delete globalThis.gaCallouts;
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('input/dispatcher.js'), /: sensorPickPosition\(viewer, at, canvas\);\s+const \{ x, y \} = position;\s+const memo = new Map\(\);/);
  assert.match(gev('overlays/worldOverlay.js'), /rect\.anchorX = placement\.anchorX;/);
  assert.match(gev('data/detection.js'), /row\.anchorX = candidate\.screenX;/);
});

test('on a phone Privacy and Contact show in the More panel only, side by side, never over the map or a card', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(m.PRIVACY_CSS, /body\.mobile-shell:not\(\[data-mobile-sheet="more"\]\) :is\(#ga-privacy,#ga-about\)\{display:none!important\}/);
  // one place for both: no other phone rule of ours may put one of them back on the map
  for (const name of ['ABOUT_CSS', 'PHONE_CUTS', 'PHONE_HELP_CSS', 'LAYER_CHECK_CSS']) assert.doesNotMatch(m[name], /mobile-shell[^{}]*#ga-(privacy|about)/, name);
});

test('every style of ours is in the page, and Contact stands clear of Privacy upright and sideways', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const d = mkdtempSync(join(tmpdir(), 'css-'));
  try {
    writeFileSync(join(d, 'index.html'), '<html><head></head><body></body></html>');
    rebrandDist(d);
    const style = /<style id="ga-no-voice">([\s\S]*?)<\/style>/.exec(readFileSync(join(d, 'index.html'), 'utf8'))[1];
    const ours = Object.entries(m).filter(([name, v]) => typeof v === 'string' && !name.endsWith('_JS') && !v.includes('<') && /\{[^{}]*:[^{}]*\}/.test(v));
    for (const name of ['PRIVACY_CSS', 'ABOUT_CSS', 'PHONE_HELP_CSS', 'PHONE_CUTS', 'OUR_MARK', 'TOUR_CSS']) assert.ok(ours.some(([n]) => n === name), name);
    for (const [name, css] of ours) assert.ok(style.includes(css), `${name} is not in the page`);
  } finally { rmSync(d, { recursive: true, force: true }); }
  // Privacy is 58 px wide on a phone (measured in Chrome 12-31); Contact's own place comes after the one both share, or it would not count
  const [, both, contact, privacySide, contactSide] = /inset-inline:(\d+)px auto;[^}]*\}body\.mobile-shell #ga-about\{inset-inline-start:(\d+)px\}@media \(max-height:500px\)\{body\.mobile-shell #ga-privacy\{top:4px;left:auto;right:(\d+)px\}body\.mobile-shell #ga-about\{top:4px;left:auto;right:(\d+)px\}\}/.exec(m.PRIVACY_CSS).map(Number);
  assert.ok(contact - both >= 58 && contactSide - privacySide >= 58);
});

test('the ship bridge view keeps the map credit on the bottom edge, off the ship name and details', async () => {
  const { PHONE_BRIDGE } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(/cockpit-bridge #gev-credits\{([^}]*)\}/.exec(PHONE_BRIDGE)[1], 'bottom:max(6px,env(safe-area-inset-bottom))!important');
});

test('a card map keeps the engine height; only a satellite one, whose credit the engine cuts off, takes the full width', () => {
  assert.doesNotMatch(LAYER_CHECK_CSS, /(entity-hero|close-up-map)[^{}]*\{[^}]*height:/);
  assert.doesNotMatch(LAYER_CHECK_CSS, /:has\([^)]*\.close-up-map\)/);
  assert.match(LAYER_CHECK_CSS, /#entity-card:has\(\.close-up-map__credit--imagery\)>:is\(\.entity-hero,\.entity-card__head\)\{grid-column:1\/-1!important\}/);
  assert.match(LAYER_CHECK_CSS, /\.close-up-map__credit--imagery\{white-space:normal!important\}/);
});

test('the engine still names the More panel and still cuts off the satellite credit; gone upstream = delete or fix ours the same day', () => {
  const engine = (p) => readFileSync(new URL('../../gev/src/ui/' + p, import.meta.url), 'utf8');
  assert.match(engine('mobileShell.js'), /sheet: 'more', label: msg\('More'\)/);
  assert.match(engine('views/panels/CloseUpMap.vue'), /\.close-up-map__credit--imagery \{[^}]*white-space: nowrap;/);
});

test('Close appears a moment after a phone card opens, so the tap that opened it cannot press it', async () => {
  const { PHONE_HELP_CSS } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(PHONE_HELP_CSS, /@keyframes ga-late\{from,to\{visibility:hidden\}\}body\.mobile-shell\[data-mobile-sheet\] #ga-close\{animation:ga-late \.4s\}/);
  // nothing later in our own styles may switch that animation off again
  const css = readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /#ga-close[^{}]*\{[^{}]*animation:(?!ga-late)/);
});

test('Directions from the search opens its form, and on a phone the tap on the map sets the point instead of closing the form', () => {
  // the engine's rule for the layer switched on with no route to hold it, as built
  const built = 'e.enabled&&!f.liveRun(`directions`)&&(h().catch(()=>{}),e.origin===`voice`&&(o==null||o()))';
  const opens = (code, origin, run = null) => { let n = 0; new Function('e', 'f', 'h', 'o', code)({ enabled: true, origin }, { liveRun: () => run }, async () => {}, () => { n++; }); return n; };
  assert.equal(opens(built, 'user'), 0); // the engine's fault
  assert.deepEqual(['user', 'voice', 'share-restore', 'programmatic', undefined].map((origin) => opens(rebrand(built), origin)), [1, 1, 0, 0, 0]);
  assert.equal(opens(rebrand(built), 'user', {}), 0, 'a route being made must not reopen the form');
  // only while a pick waits, only over the form's own sheet, and the cover returns late: the click that ends the last tap must not close the route
  assert.match(LAYER_CHECK_CSS, /body\.mobile-shell #mobile-sheet-backdrop\{transition:visibility 0s \.4s\}body\.mobile-shell\[data-mobile-sheet="context"\]:has\(\[data-place-picking\]\) #mobile-sheet-backdrop\{visibility:hidden;transition:none\}/);
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('app/directionsWorkflow.js'), /if \(change\.origin === 'voice'\) openSetup\?\.\(\);/);
  assert.match(gev('ui/views/panels/SetupPlace.vue'), /<p v-if="picking"[^>]* data-place-picking>/);
  assert.match(gev('ui/mobileShell.js'), /target\?\.id === 'mobile-sheet-backdrop'/);
});

test('made-up street traffic never switches itself on; its own row still does, and every other layer keeps the engine rule', () => {
  const built = 'x={rail:Object.freeze({costMb:8,dwell:`short`,constrained:!0,roles:Object.freeze([null,null,null,`on`,`on`,`on`,`on`])}),traffic:Object.freeze({costMb:10.5,dwell:`short`,constrained:!0,roles:Object.freeze([null,null,null,null,null,null,`on`])})}';
  const roles = (code) => { const x = new Function('let ' + code + ';return x')(); return [x.traffic.roles.includes('on'), x.traffic.roles.length, x.rail.roles[6]]; };
  assert.deepEqual(roles(built), [true, 7, 'on']); // the engine's rule
  assert.deepEqual(roles(rebrand(built)), [false, 7, 'on']);
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(gev('src/smartLayers/policy.js'), /traffic: Object\.freeze\(\{\s+costMb: 10\.5,\s+dwell: 'short',\s+constrained: true,\s+roles: Object\.freeze\(\[null, null, null, null, null, null, 'on'\]\)/);
});

test('a plane with no known type is called Aircraft on its card, not Airliner; a known type, or a feed that says airliner, stays', () => {
  const built = 'let l={kind:`aircraft`},V=(s)=>s?String(s):"",j=l.kind===`aircraft`&&V(c==null?void 0:c.aircraftClass)||null;return j';
  const card = (code, c) => new Function('c', code)(c);
  const untyped = { aircraftClass: 'airliner', typeCode: null, category: 0 };
  assert.equal(card(built, untyped), 'airliner'); // the engine's fault
  const ours = rebrand(built);
  assert.equal(card(ours, untyped), 'unknown');
  assert.equal(card(ours, { aircraftClass: 'airliner' }), 'unknown');
  assert.equal(card(ours, { ...untyped, typeCode: 'A320' }), 'airliner');
  for (const category of [3, 4, 5, 'A3', 'A4']) assert.equal(card(ours, { ...untyped, category }), 'airliner');
  assert.equal(card(ours, { aircraftClass: 'helicopter', category: 8 }), 'helicopter');
  assert.equal(card(ours, null), null);
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(gev('src/data/aircraftClass.js'), /return fromCategory \|\| 'airliner';/);
  assert.match(gev('src/ui/views/panels/EntityCard.vue'), /cls === 'unknown'\s+\? t\('Aircraft', \{ context: 'aircraft class' \}\)/);
});

test('a tap on several fires takes the strongest, keeps the height, and FLY TO on a wreck stops where the coast is in view', () => {
  // the engine's click rule, as built: the hit drawn on top decides
  const built = 'function _(t){let a;c({kind:`fire`,id:t.id,position:n.model.firePosition(t),...Number.isFinite(a)&&a>0?{rangeM:a}:{}})}function v(t){return!t||!e._icons||t.set!==e._icons.id?null:e._pickIndexById.get(t.id)??null}let click=(t=>{let i=other,c=e._standIn?null:v(t.drawHit);c?_(c):i||T()});return click';
  const tap = (code, fires, hit, other = false) => {
    let got = 'untouched';
    const e = { _icons: { id: 'glow' }, _pickIndexById: new Map(fires.map((f) => [f.id, f])) };
    const n = { model: { firePosition: (f) => f, fireCullPosition: (f) => f }, rendering: { scenePorts: () => ({ query: { project: (f) => (f.behind ? null : { x: f.x, y: 0 }), isOccluded: (f) => !!f.far } }) } };
    new Function('e', 'n', 'c', 'T', 'other', code)(e, n, (x) => { got = x.id; }, () => { got = 'cleared'; }, other)({ position: { x: 0, y: 0 }, drawHit: hit && { set: 'glow', id: hit } });
    return got;
  };
  const ours = rebrand(built), pile = [{ id: 'small', frp: 14, x: 1 }, { id: 'big', frp: 105, x: 6 }, { id: 'neighbour', frp: 700, x: 20 }, { id: 'other side of the globe', frp: 900, x: 0, far: true }, { id: 'behind the camera', frp: 900, behind: true }, { id: 'no reading', frp: null, x: 0 }];
  assert.equal(tap(built, pile, 'small'), 'small'); // the engine's fault
  assert.equal(tap(ours, pile, 'small'), 'big');
  assert.equal(tap(ours, pile, 'no reading'), 'big');
  assert.equal(tap(ours, [pile[5]], 'no reading'), 'no reading', 'a fire with no power reading can still be tapped');
  assert.equal(tap(ours, pile, null), 'cleared');
  assert.equal(tap(ours, pile, null, true), 'untouched', 'a plane on top keeps its own tap');
  assert.match(rebrand('c({kind:`fire`,id:vD(t)})'), /^c\(\{kind:`fire`,keepView:!0/);
  const range = (code) => new Function('return ' + code)().shipwreck;
  assert.equal(range('{sighting:5e3,shipwreck:4e3,x:1}'), 4000);
  assert.equal(range(rebrand('{sighting:5e3,shipwreck:4e3,x:1}')), 120000);
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(gev('src/layers/firms/selection.js'), /: pickedFire\(event\.drawHit\);\s+if \(fire\)/);
  assert.match(gev('src/layers/firms/cards.js'), /components\.rendering\.scenePorts\(\)[\s\S]*query\.isOccluded\(position\)[\s\S]*components\.model\.fireCullPosition\(/);
  assert.match(gev('src/layers/firms/selection.js'), /requestWorldFocus\(\{\s+kind: 'fire',\s+id:/);
  assert.match(gev('src/worldFocus.js'), /target\.keepView &&\s+flyKeepingView\(/);
  assert.match(gev('src/ui/entityContextBridge.js'), /sighting: 5_000,\s+shipwreck: 4_000,/);
});

test('a ride opens on Live Signals, never on the empty News or Local page, and the arrows still reach Live Video', async () => {
  const { EMPTY_BRIEF } = await import('../../ops/deploy/rebrand-dist.mjs');
  // the engine's page turner as it is built (live site 12-31): r pages, three or, with a video, four
  const built = 'this.briefPageIndex=(Number(e)%r+r)%r;';
  const turn = (code, to, count) => new Function('e', 'r', `${code}return this.briefPageIndex`).call({}, to, count);
  assert.equal(turn(built, 2, 3), 2); // the engine opens every ride on Local, page 2
  const ours = rebrand(built);
  for (const count of [3, 4]) assert.equal(turn(ours, 2, count), 0, 'a ride opens on Live Signals');
  assert.deepEqual([0 + 1, 0 - 1, 3 + 1, 3 - 1, 3].map((to) => turn(ours, to, 4)), [3, 3, 0, 0, 3], 'next and previous from Live Signals, then from Live Video, then its tab');
  assert.deepEqual([0, 1, -1].map((to) => turn(ours, to, 3)), [0, 0, 0], 'without a video there is one page');
  // the arrows are hidden only while there is no video: on a phone held sideways DISPLAY covers the LIVE tab, so they are the way in
  const [always, noVideo] = EMPTY_BRIEF.split(',#cockpit-signal-stream:has([data-cockpit-brief-index="3"][hidden])');
  for (const s of ['#cockpit-brief-auto', '[data-cockpit-brief-index="1"]', '[data-cockpit-brief-index="2"]']) assert.ok(always.includes(s), s);
  assert.doesNotMatch(always, /previous|next|index="[03]"/);
  assert.match(noVideo, /^ :is\(#cockpit-brief-previous,#cockpit-brief-next\)\{display:none!important\}$/);
  assert.ok(readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8').includes('${EMPTY_BRIEF}'));
  assert.match(readFileSync(new URL('../../gev/src/ui/views/panels/CockpitBriefing.vue', import.meta.url), 'utf8'), /data-cockpit-brief-index="3" :hidden="!live"/);
});

test('a plane first seen flies from its first moment, and a military plane is dated by its report, not by when our shared copy arrived', () => {
  // the engine's limit, as built: drawn 116 s behind a fresh report (a delay measured live), 60 s back is not far enough
  const limit = (code) => new Function('i', code + ';return i')({}).minDt, back = (min) => Math.max(min, -116);
  const built = 'i.turnRateDps=0,i.minDt=-60,i.maxDt=1';
  assert.equal(back(limit(built)), -60); // the engine's fault: it waits there until the clock catches up
  assert.equal(back(limit(rebrand(built))), -116);
  // one copy of the military list read twice, 15 s apart: the same report must keep its time, or the plane stands at 0 knots and then dashes
  const list = 'return{...G0n(a,{source:uvn(i,`Military aircraft`),observedAtMs:t()-(o!=null&&o>0?o:0),now:t(),stale:!1}),status:200}';
  const read = (code, at, a) => new Function('G0n', 'uvn', 'a', 'i', 't', 'o', code)((p, x) => x, () => 'adsb.lol', a, {}, () => at, 7000).observedAtMs;
  const copy = { now: 1798697025500 }, at = 1798697100000;
  assert.equal(read(list, at + 15000, copy) - read(list, at, copy), 15000);
  assert.equal(read(rebrand(list), at, copy), copy.now);
  assert.equal(read(rebrand(list), at + 15000, copy), copy.now);
  assert.equal(read(rebrand(list), at, {}), at - 7000); // no clock in the feed: the engine's own way
  assert.equal(read(rebrand(list), at, { now: 1798697025 }), at - 7000); // a clock in seconds is not taken for 1970
});

test('phone full-screen views: no keyboard help, the exit buttons and the credit clear of each other, the replay caption cannot widen the page', async () => {
  const { PHONE_BRIDGE } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(PHONE_BRIDGE, /body\.mobile-shell #cesiumContainer\{overflow:clip\}/);
  assert.match(PHONE_BRIDGE, /body\.cockpit-mode \.cockpit-help\{display:none!important\}/);
  // the buttons end 34 px above the bottom, the one-line credit starts at 6: they cannot meet
  assert.match(PHONE_BRIDGE, /body\.cockpit-mode:not\(\.cockpit-bridge\) #view-switcher\{left:12px;bottom:34px;transform:none\}/);
  assert.match(PHONE_BRIDGE, /body\.cockpit-mode:not\(\.cockpit-bridge\) #gev-credits\{bottom:max\(6px,env\(safe-area-inset-bottom\)\)!important\}/);
});

test('the engine still has the cockpit and replay faults we work around; gone upstream = delete ours the same day', () => {
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('data/aircraftMotionRegime.js'), /result\.minDt = -60;/);
  assert.match(gev('data/displayDelay.js'), /DISPLAY_DELAY_CAP_MS = 300_000;/); // ours equals the engine's longest delay
  assert.match(gev('sources/live/standalone.js'), /source: feedSource\(response, 'Military aircraft'\),\s+observedAtMs: now\(\) - /);
  assert.match(gev('ui/styles/layers.css'), /\.mission-replay-overlay-callout \{[^}]*white-space: nowrap;/);
});

// 12-30. Both strings below are copied from the built script on the live site.
test('"hospitals in London" asks the place service for London\'s own; every other search goes as typed', () => {
  const asked = (q) => new Function('e', 'u', `let i=new URL(u);${rebrand('i.searchParams.set(`q`,String(e??``))')};return i.searchParams.get('q')`)(q, 'https://photon.example/api/');
  assert.equal(asked('hospitals in London'), 'hospital London');
  assert.equal(asked('Hospitals in Paris, Texas'), 'hospital Paris, Texas');
  for (const q of ['Paris in Texas', 'hotels in Paris', 'St Martin in the Fields', 'London', 'hospitals in ', 'hospitals', 'Royal hospitals in London']) assert.equal(asked(q), q);
});

test('on a phone the layer search does not count the hidden USB-radio row as a match; on a desktop the row stays', () => {
  const body = 'let a=t.trim().toLocaleLowerCase(),o=new Set,s=[],c=``,l=0;for(let t of e)t.heading?(c=t.key,s.push({key:c,label:t.heading}),o.add(c)):r&&r!==c||i.length&&!i.includes(t.id)||n!==`all`&&n===`on`!==t.toggle.classes.active||a&&![t.name,t.englishName].join(` `).toLocaleLowerCase().includes(a)?o.add(t.key):(o.delete(c),l++);return{filtered:o,groups:s,shown:l}';
  const search = (phone, query) => new Function('document', 'e', '{query:t,show:n,category:r,picked:i}', rebrand(body))(
    { body: { classList: { contains: (c) => phone && c === 'mobile-shell' } } },
    [{ heading: 'Movement', key: 'g' }, ...[['flights', 'Live Flights'], ['local-adsb', 'Local ADS-B']].map(([id, name]) => ({ id, key: id, name, englishName: name, toggle: { classes: {} } }))],
    { query, show: 'all', category: '', picked: [] });
  assert.deepEqual([search(true, 'ads-b').shown, search(true, 'ads-b').filtered.has('g')], [0, true], 'no match, no heading');
  assert.equal(search(true, '').filtered.has('local-adsb'), true);
  assert.deepEqual([search(true, 'flights').shown, search(false, 'ads-b').shown], [1, 1]);
});

test('GNSS Integrity says in its row what red means and where to look; translations still find their line', () => {
  const old = 'Regional sample · 250 nm radius · cells from visited views over {minutes} min';
  const line = new Function('t', 'return ' + rebrand('t(`' + old + '`,{minutes:`47`})'))((s, v) => s.replace('{minutes}', v.minutes));
  for (const says of [/^Red: .*poor GPS, possible jamming/, /Baltic Sea/, /open Context for its score/, /250 nautical miles .*last 47 min\.$/]) assert.match(line, says);
  const german = new Function('return ' + rebrand('{"' + old + '":`Regionale Stichprobe {minutes}`}'))();
  assert.equal(german[rebrand(old)], 'Regionale Stichprobe {minutes}');
});
test('the engine still has the GNSS line, its 10% red band, and patches nobody can tap', () => {
  const gev = readFileSync(new URL('../../gev/src/layers/gnss/index.js', import.meta.url), 'utf8');
  assert.ok(gev.includes('Regional sample · 250 nm radius · cells from visited views over {minutes} min'));
  assert.match(gev, /high: msg\('Low-accuracy score > 10%'\)/);
  assert.match(gev, /pickable: false/); // tappable patches upstream = take our line out
});

// the engine's time bar store, as built in the map of 12-31
const TIME_BAR = '({time:s,togglePlay(){let{playing:t,live:n,timeMs:r,span:i}=s.value;if(t)return br.pause();if(n)return;let a=e();i&&a&&r>=a.end&&br.seek(i.start),br.play({continuous:!0})},speed:l,setSpeed(e){if(!Object.hasOwn(sB,e))return;l.value=e,br.setRate(sB[e])}})';
const HOUR = 36e5, NOW = 1000 * HOUR;
function timeBar(code, { live, timeMs, start = NOW - 18 * HOUR, end = NOW, radar = false }) {
  const world = { log: [], rate: 1, listeners: new Set(), wallNow: () => NOW, getRate: () => world.rate, setRate: (r) => { world.rate = r; }, follows: (id) => radar && id === 'weather-radar',
    seek: (ms) => world.log.push(['seek', (ms - NOW) / HOUR]), play: () => world.log.push(['play', world.rate]), pause: () => world.log.push(['pause']), goLive: () => world.log.push(['live']),
    subscribe: (f) => { world.listeners.add(f); return () => world.listeners.delete(f); }, tell: (state) => [...world.listeners].forEach((f) => f(state)) };
  const store = new Function('br', 's', 'e', 'l', 'sB', 'return ' + code)(world, { value: { playing: false, live, timeMs, span: { start, end } } }, () => ({ start, end }), {}, { real: 1, minute: 60, hour: 3600 });
  return { world, store };
}

test('Play on the time bar replays the last hours from live and comes back to live; in the past it runs at a speed that shows', () => {
  const play = (code, at) => { const t = timeBar(code, at); t.store.togglePlay(); return t; };
  assert.deepEqual(play(TIME_BAR, { live: true, timeMs: NOW }).world.log, []); // the engine's fault: a dead button
  assert.deepEqual(play(TIME_BAR, { live: false, timeMs: NOW - HOUR }).world.log, [['play', 1]]); // and one second a second
  const ours = rebrand(TIME_BAR);
  const { world } = play(ours, { live: true, timeMs: NOW });
  assert.deepEqual(world.log, [['seek', -6], ['play', 3600]]);
  world.tell({ playing: true, timeMs: NOW - 1 });
  assert.equal(world.log.length, 2);
  world.tell({ playing: true, timeMs: NOW });
  world.tell({ playing: true, timeMs: NOW + 1 });
  assert.deepEqual(world.log.slice(2), [['live']]); // once
  assert.deepEqual(play(ours, { live: true, timeMs: NOW, radar: true }).world.log[0], ['seek', -1]); // the radar has one hour
  assert.deepEqual(play(ours, { live: true, timeMs: NOW, start: NOW - 0.5 * HOUR }).world.log[0], ['seek', -0.5]);
  const stopped = play(ours, { live: true, timeMs: NOW }).world; // the visitor pauses or drags: never pulled back to live
  stopped.tell({ playing: false, timeMs: NOW - HOUR });
  stopped.tell({ playing: true, timeMs: NOW + HOUR });
  assert.equal(stopped.log.length, 2);
  const future = play(ours, { live: true, timeMs: NOW, start: NOW, end: NOW + 9 * HOUR }).world; // only time ahead to show: play on into it
  future.tell({ playing: true, timeMs: NOW + 1 });
  assert.deepEqual(future.log, [['seek', 0], ['play', 3600]]);
  assert.deepEqual(play(ours, { live: false, timeMs: NOW - HOUR }).world.log, [['play', 3600]]);
  assert.deepEqual(play(ours, { live: false, timeMs: NOW }).world.log, [['seek', -18], ['play', 3600]]); // the engine's own: from the top at the end
  const noSpan = new Function('br', 's', 'e', 'l', 'sB', 'return ' + ours)({ wallNow: () => NOW }, { value: { playing: false, live: true, timeMs: NOW } }, () => null, {}, {});
  assert.doesNotThrow(() => noSpan.togglePlay()); // the bar has no hours yet
  const picked = timeBar(ours, { live: false, timeMs: NOW - HOUR }); // a speed the visitor chose wins, Real-time too
  picked.store.setSpeed('real'); picked.store.togglePlay();
  assert.deepEqual(picked.world.log, [['play', 1]]);
});

test('the rain radar says US, stays on in the past, and is not faint from far up when switched on by hand', () => {
  const names = new Function('W', 'return ' + rebrand('{"local-firms":W(`Active Fires`),"alpr-cameras":W(`Mapped ALPR Cameras`)}'))((s) => s);
  assert.deepEqual(names, { 'local-firms': 'Active Fires', 'weather-radar': 'Rain radar · US', 'alpr-cameras': 'Mapped ALPR Cameras' });
  assert.equal(new Function('return ' + rebrand('{"alpr-cameras":"Mapped ALPR Cameras"}'))()['weather-radar'], 'Rain radar · US'); // the other built form
  for (const built of ['(({timeCapable:p=e=>e===`satellites`,x:h}={})=>p)', '((u)=>({timeCapable:e=>typeof(u==null?void 0:u.timeCapable)==`function`?!!u.timeCapable(e):e===`satellites`,c:1}).timeCapable)']) {
    const stays = (code) => ['satellites', 'weather-radar', 'flights', 'weather-lightning'].map((id) => new Function('return ' + code)()(undefined)(id));
    assert.deepEqual(stays(built), [true, false, false, false]); // the engine's fault
    assert.deepEqual(stays(rebrand(built)), [true, true, false, false]);
  }
  const floor = (code, km, auto) => new Function('re', 't', 'C', 'l', 'f', 'S', 'return ' + code)(() => km * 1000, auto ? 0 : 0.55, (_, o) => o.manualFloor, true, 'radar');
  const built = 'l?C(re(),{manualFloor:t}):f===`lightning`?S(re(),{manualFloor:t}):1';
  assert.equal(floor(built, 11736, false), 0.55); // the engine's fault
  assert.deepEqual([[11736, false], [11736, true], [2000, false], [20, false]].map(([km, auto]) => floor(rebrand(built), km, auto)), [1, 0, 0.55, 0.55]);
});

test('the engine still has the time bar and radar rules those two repairs replace', () => {
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('ui/stores/worldTime.js'), /if \(playing\) return worldClock\.pause\(\);\s+if \(live\) return;/);
  assert.match(gev('smartLayers/policy.js'), /timeCapable = \(id\) => id === 'satellites'/);
  assert.match(gev('smartLayers/controller.js'), /: id === 'satellites',/);
  assert.match(gev('ui/layerNames.js'), /'weather-radar': msg\('Rain radar'\)/);
  assert.match(gev('layers/weather/index.js'), /RADAR_MANUAL_ALTITUDE_FLOOR = 0\.55;/);
});

test('satellite clouds: Clouds only shows ordinary cloud and no ground, Full lets the Earth show through', () => {
  // the engine's cloud key, as built
  const built = 'var o=.4,s=new Float64Array(256);for(let e=0;e<256;e++){let t=(e/255)**2.2,n=Math.max(0,Math.min(1,(t-o)/.29999999999999993));s[e]=n*n*(3-2*n)}function d(e){return Number.isFinite(e)?Math.max(0,Math.min(100,e))/100:1}';
  const drawn = (code) => new Function(code + ';return(light,filter)=>1-d(filter)+s[light]*d(filter)')();
  const cloud = 186, ground = 117; // NOAA global picture, 12-31 06:00 UTC: brightest 5% and the middle value
  const theirs = drawn(built), ours = drawn(rebrand(built));
  assert.ok(theirs(cloud, 100) < 0.3 && theirs(ground, 0) === 1); // the engine's two faults
  assert.ok(ours(cloud, 100) > 0.8);
  assert.equal(ours(ground, 100), 0);
  assert.ok(ours(ground, 0) > 0.1 && ours(ground, 0) < 0.3);
  assert.ok(ours(cloud, 0) > 0.8);
  assert.ok(ours(ground, 0) > ours(ground, 50) && ours(ground, 50) > ours(ground, 100), 'the filter slider still works');
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  const key = gev('src/layers/weather/infraredAlpha.js');
  assert.match(key, /INFRARED_ALPHA_T0 = 0\.4;\s+export const INFRARED_ALPHA_T1 = 0\.7;/);
  assert.match(key, /\? Math\.max\(0, Math\.min\(100, strength\)\) \/ 100\s+: 1;/);
});

test('the lightning button shows both Americas, not the open ocean', () => {
  const view = (code) => new Function('return ' + code)(), middle = ({ west, east }) => (west + (east < west ? east + 360 : east)) / 2;
  const built = '{west:110,south:-25,east:0,north:80}';
  assert.equal(middle(view(built)) - 360, -125); // the engine's fault: off Mexico
  const ours = view(rebrand(built));
  assert.equal(middle(ours), -75);
  assert.ok(ours.south <= -40 && ours.north >= 50);
  assert.match(readFileSync(new URL('../../gev/src/layers/weather/index.js', import.meta.url), 'utf8'), /\? \{ west: 110, south: -25, east: 0, north: 80 \}/);
});

test('a tapped news pin opens on the News tab, where its link is; every other tapped thing stays on Inspect', async () => {
  const built = 'const Un=(e)=>{let o=e.id,i,a;if(w.card===e.id)i=1;else w.select({layerId:e.layerId,id:o,...a?{vesselId:String(a)}:{},label:e.label||((i=e.properties)==null?void 0:i.name),lat:e.latitude,lon:e.longitude})};return Un';
  const seen = [], tabs = [], hear = (e) => { if (e.type === 'gev:context-show-view') tabs.push(e.detail.list); }, settle = () => new Promise((r) => setTimeout(r, 5));
  const tap = new Function('w', rebrand(built))({ async select(x) { seen.push(x.layerId); for (let i = 0; i < 5; i++) await null; tabs.push('inspect'); } }); // the engine opens Inspect a few microtasks after a pick (ContextView.vue)
  globalThis.addEventListener ??= () => {};
  const real = globalThis.dispatchEvent; globalThis.dispatchEvent = hear;
  try { tap({ layerId: 'flights', id: 1 }); await settle(); assert.deepEqual(tabs, ['inspect']);
    tap({ layerId: 'news', id: 2 }); assert.deepEqual(tabs, ['inspect'], 'nothing in the same breath as the tap'); await settle(); } finally { if (real) globalThis.dispatchEvent = real; else delete globalThis.dispatchEvent; }
  assert.deepEqual(seen, ['flights', 'news']); // the card itself still opens, one tab away
  assert.deepEqual(tabs, ['inspect', 'inspect', 'news']); // News has the last word, or Inspect would take the tab back
  assert.match(readFileSync(new URL('../../gev/src/ui/contextEvents.js', import.meta.url), 'utf8'), /CONTEXT_SHOW_VIEW_EVENT = 'gev:context-show-view'/); // the engine still listens for this name
});

test('news known only to a state or country says "Somewhere in"; a town keeps its name', () => {
  const geo = new Function('H', 'return (e)=>({' + rebrand('place:H(e.place,80),precision:H(e.precision,16)||"city"') + '})')((v) => v || null);
  assert.equal(geo({ place: 'Kansas, United States of America', precision: 'region' }).place, 'Somewhere in Kansas, United States of America');
  assert.equal(geo({ place: 'Iran', precision: 'country' }).place, 'Somewhere in Iran');
  assert.equal(geo({ place: 'Esparto, United States of America', precision: 'city' }).place, 'Esparto, United States of America');
  assert.equal(geo({ precision: 'country' }).place, null);
});

test('GDELT war labels need a war word in the headline; other sources and other categories are left alone', () => {
  const kind = (category, title, from = 'gdelt') => new Function('e', 'C', 'return {' + rebrand('category:typeof e.category==`string`&&C.test(e.category)?e.category:`other`,publishedAt:1') + '}')({ category, title, kind: from }, /^[a-z][a-z-]{1,31}$/).category;
  for (const [c, t] of [['strike', 'All seven Esparto victims families have now sued over deadly fireworks blast'], ['strike', 'Woolworths: Australian supermarket giant announces losses after cyber-attack'], ['ground', 'Two women charged with assaulting police'], ['ground', 'Firefighters battle New Zealand wildfire as strong winds loom'], ['air-defence', 'Patriot museum opens to visitors']]) assert.equal(kind(c, t), 'other', t);
  for (const [c, t] of [['strike', 'Al Jazeera cameraman killed in drone strike on hotel in eastern Sudan'], ['ground', 'Troops kill five terrorists in borno'], ['strike', 'Yemens houthis say saudi airstrikes kill 26'], ['casualties', 'Man killed in crash'], ['political', 'Leaders meet']]) assert.equal(kind(c, t), c, t);
  // 12-31: real attacks our first list turned into Other; the label is the engine's own reading of the headline
  for (const [c, t] of [['strike', 'Suicide bomber kills 12 in Peshawar mosque'], ['strike', 'Car bomb kills five in Mogadishu'], ['strike', 'Russian attack on Odesa kills three'], ['strike', 'Kyiv bombed overnight, four dead'], ['strike', 'Israel bombs Beirut suburb'], ['strike', 'Grenade attack kills four in Goma'], ['strike', 'Explosion rocks Damascus'], ['ground', 'Fighting erupts in eastern Congo city'], ['ground', 'Battle for Pokrovsk rages'], ['ground', 'Sudan: Ukraine helped genocidal paramilitaries capture el-Fasher, report reveals'], ['ground', 'Russia opens new offensive near Kharkiv'], ['air-defence', 'Air defences shoot down targets over Moscow'], ['strike', 'Ataque ruso con misiles mata a tres en Kiev'], ['strike', 'Взрыв в Белгороде'], ['strike', 'انفجار في دمشق']]) {
    assert.equal(categorizeText({ title: t }).category, c, t);
    assert.equal(kind(c, t), c, t);
  }
  // peaceful, though the engine or GDELT may call them war
  for (const t of ['Fireworks factory explosion kills nine', 'Explosion at fireworks warehouse', 'Ransomware attack shuts hospital', 'Swimmer survives shark attack', 'Man dies of heart attack at match', 'Crews battle blaze at warehouse', 'Bomb cyclone nears California', 'Bombshell report on mayor', 'Court battle over will ends', "New 'mog battle' advertised in Birmingham after TikTok video shows teens face off in city", "UK police issue warning as viral 'mog battles' descend on Britain's high streets"]) assert.equal(kind('strike', t), 'other', t);
  // 12-31: one headline per word, that word the only war word in it, so no word can be lost unseen
  const WAR = 'airstrike,airstrikes,air-strike,strike,strikes,missile,missiles,rocket,rockets,drone,drones,shelling,shelled,artillery,air raid,air raids,airraid,air-raid,war,army,military,troops,soldier,soldiers,forces,militant,militants,militia,militias,rebel,rebels,insurgent,insurgents,jihad,jihadists,terror,terrorists,terrorism,ceasefire,truce,houthi,houthis,hezbollah,hamas,gunmen,ambush,ambushed,bomb,bombs,bombed,bomber,bombers,bombing,bombings,bombard,bombardment,invasion,frontline,front line,front lines,clash,clashes,attack,attacks,attacked,attacker,attackers,attacking,explosion,explosions,blast,blasts,grenade,grenades,landmine,landmines,warplane,warplanes,fighting,battle for,battle in,battle near,battles around,battle rages,battle raged,battle raging,battle rage,heavy battle,fierce battles,pitched battle,gun battle,paramilitary,paramilitaries,invade,invades,invaded,invading,offensive,offensives,counteroffensive,counter-offensive,air defence,air defense,air defences,air-defence,airdefence,antiaircraft,anti-aircraft,shot down,shoot down,shoots down,shooting down,ataque,ataques,attaque,attaques,attacchi,attacco,angriff,angriffe,misil,misiles,missil,missili,explosion,explosión,combate,combates,combats,guerra,guerre,חיפה'.split(',');
  for (const w of WAR) assert.equal(kind('strike', `Capital: ${w} overnight`), 'strike', w);
  assert.equal(kind('strike', 'Capital: overnight'), 'other');
  assert.equal(kind('strike', 'Trump Weighs Fresh Round of Iran Strikes'), 'strike');
  // and one per peaceful phrase, each with a war word that only the phrase takes away
  const PEACE = 'cyber attack,cyberattacks,ransomware attack,hacking attack,heart attack,panic attack,asthma attack,shark attack,dog attack,bear attack,knife attack,stabbing attack,sex attack,sexual attack,acid attack,arson attack,fireworks blast,firework shop explosions,blast at fireworks shop,explosions near firework shop,gas blast,gas explosions,boiler explosion,bomb cyclone,bomb cyclones,firefighters fighting smoke,fire fighter fighting smoke,crew fighting smoke,crews battle for hours,crews hear blasts and battled smoke,crews hear blasts and battles go on,crews hear blasts while battling smoke,fighting wildfires,fighting a bushfire,fighting the big blaze,fighting flames,fighting floods,fighting cancer,fighting disease,fighting crime,fighting corruption,fighting poverty,battle in cancer ward,battles war-linked cancer,battled war-linked cancer,battling war-linked cancer,legal battle for estate,court battles for estate,custody battle for son,election battle for mayor,political battle for votes,cancer battle in public,court fighting,offensive remark,offensive online comments,offensive post,offensive tweets,offensive joke,offensive language,offensive message'.split(',');
  for (const p of PEACE) assert.equal(kind('strike', `Capital: ${p} overnight`), 'other', p);
  assert.equal(kind('strike', 'Missile attack after cyber-attack on Kyiv'), 'strike'); // the peaceful phrase goes, the war word stays
  assert.equal(kind('strike', 'Leaders meet', 'rss'), 'strike'); // no war word: only GDELT's labels are doubted
  assert.equal(kind(7, 'x'), 'other');
});

test('Sea Marks, Ski Pistes and Cyclones say in their row why nothing shows, in the words the engine already translates (12-31)', () => {
  const row = (viewer, on) => new Function('globalThis', 'on', `const Z=()=>null,R=6e4,mk=(e)=>{let a=!1,o='globe';return ${rebrand('{zoomHint:e.zoomHint,zoomHintAboveM:R,updateInterval:0,enable(){a=!0},getStats(){return{count:+!!a,error:Z(a,o)}}}')}};const l=mk({zoomHint:'zoom in',what:'buoys'});if(on)l.enable();return l.getStats()`)({ __godsEyeView: { viewer } }, on);
  const at = (height) => ({ camera: { positionCartographic: { height } } });
  assert.deepEqual(row(at(2e7), true), { count: 0, status: 'zoom-in', statusMessage: 'zoom in', error: null });
  assert.deepEqual(row(at(9e3), true), { count: 0, loadingLabel: 'buoys', error: null });
  assert.deepEqual(row(null, false), { count: 0, error: null });
  const storms = (l) => new Function('l', `return ${rebrand('{empty:!(!l||l.unavailable||l.storms.length)}')}`)(l).loadingLabel;
  assert.equal(storms({ storms: [] }), 'No active tropical cyclone warnings');
  for (const l of [null, { unavailable: true, storms: [] }, { storms: [{}] }]) assert.equal(storms(l), '');
});

test('Stories: the first tap on the PLAY button of a story picked from the list plays it; a tap on another pin still picks', () => {
  // the engine's handler as it is built, once per quote style
  for (const q of ['"', '`']) {
    const built = `let G=null;function He(t,e){E.value===e&&G===e?N(e,t.currentTarget.querySelector(${q}.pin-thumb${q})):(G=e,E.value!==e&&O(e))}return He`;
    const tap = (code, picked, id) => { const did = []; new Function('E', 'N', 'O', code)({ value: picked }, (x) => did.push('play ' + x), (x) => did.push('pick ' + x))({ currentTarget: { querySelector: () => null } }, id); return did; };
    assert.deepEqual(tap(built, 'nepal', 'nepal'), [], 'the engine: the first tap does nothing');
    assert.deepEqual(tap(rebrand(built), 'nepal', 'nepal'), ['play nepal']);
    assert.deepEqual(tap(rebrand(built), 'nepal', 'radar'), ['pick radar']);
  }
});

test('Stories on a phone: no loose credit shade over the map, and the shot read-out steps aside only while a video card shows', () => {
  const root = mkdtempSync(join(tmpdir(), 'ga-stories-'));
  try {
    writeFileSync(join(root, 'index.html'), '<html><head></head><body></body></html>');
    rebrandDist(root);
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    assert.ok(html.includes('body.stories-mode #gev-credits::before{content:none!important}'));
    assert.ok(html.includes('body.mobile-shell:has(.bhote-embedded-callout:not([hidden])) #ovClock{visibility:hidden}'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('coordinates typed in the Directions form are a point, never an address in another country; a name still goes to the place service', async () => {
  // the engine's coordinate reader (its first lines) and its place service, as built on 12-31
  const built = 'function S(e){return e}function C(e){var t;if(typeof e!=`string`)return null;let n=e.trim(),r=/^geo:/i.test(n)?0:n.split(`,`).map(Number);return r.length===2&&r.every(Number.isFinite)?{lat:r[0],lon:r[1],label:`${r[0]}° N, ${r[1]}° E`}:null}'
    + 'let made={async suggest(a,{signal:o}={}){var s;asked.push(a);return[{name:`Taipei`,latitude:25,longitude:121}]}};return made.suggest(q,{})';
  const ask = async (code, q) => { const asked = []; const found = await new Function('q', 'asked', code)(q, asked); return [found[0].latitude, found[0].longitude, asked.length]; };
  try {
    assert.deepEqual(await ask(built, '51.12, 1.31'), [25, 121, 1]); // the engine's fault
    assert.deepEqual(await ask(rebrand(built), '51.12, 1.31'), [51.12, 1.31, 0]);
    assert.deepEqual(await ask(rebrand(built), 'Dover, UK'), [25, 121, 1]);
  } finally { delete globalThis.gaPoint; }
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('search/coordinateParser.js'), /export function parseCoordinateQuery\(query\) \{\s+if \(typeof query !== 'string'\) return null;\s+const text = query\.trim\(\);\s+const parts = \/\^geo:\/i\.test\(text\)/);
  assert.match(gev('ui/views/panels/RunSetup.vue'), /const found = \(await suggester\.suggest\(text\)/);
  assert.doesNotMatch(gev('ui/views/panels/SetupPlace.vue') + gev('search/placeSuggestions.js'), /parseCoordinateQuery/, 'the engine reads coordinates here itself now: delete ours');
});

test('a route is framed so that both ends lie between the panels, and between the edges of an upright phone', () => {
  const built = 'let o=0,K=111.32;if(r){o=Math.max((r.north-r.south)*K,e*K*t)}else{o=1}return o';
  // the camera stands 1,600 m off per km, tilted 35 degrees, 60 degrees wide on the longer side: where do the ends of the near edge land?
  // a panel is [its inner edge, collapsed]; the page answers a selector as a browser does
  const far = (code, [w, h], panels, [wide, high], phone = !panels) => {
    globalThis.innerWidth = w; globalThis.innerHeight = h;
    globalThis.document = { body: { classList: { contains: (c) => c === 'mobile-shell' && phone } }, querySelector: (s) => { const [x, shut] = panels?.[s.includes('#left-panel-stack') ? 0 : s.includes('#global-context-panel') ? 1 : 2] ?? []; return x == null || (shut && s.includes(':not(.collapsed)')) ? null : { getBoundingClientRect: () => ({ left: x, right: x }) }; } };
    try { const range = 1.6 * new Function('r', 'e', 't', code)({ north: high / 111.32, south: 0 }, wide / 111.32, 1); return { range, half: (wide / 2) / (range - 0.41 * high) / Math.tan(Math.PI / 6) * Math.max(w, h) / 2 }; }
    finally { delete globalThis.document; delete globalThis.innerWidth; delete globalThis.innerHeight; }
  };
  const ours = rebrand(built), desk = [[1366, 768], [[395], [984]]], phone = [[390, 844], null], calais = [38.5, 19.2];
  assert.ok(far(built, ...desk, calais).half > 288 && far(built, ...phone, calais).half > 195); // the engine's fault: behind the panel, past the edge
  for (const place of [calais, [100, 1], [106, 115], [20, 100]]) {
    assert.ok(far(ours, ...desk, place).half < 275, `desk ${place}`);
    assert.ok(far(ours, ...phone, place).half < 185, `phone ${place}`);
    assert.ok(far(ours, desk[0], [null, [984]], place).half < 275, `only Context open ${place}`);
    assert.ok(far(ours, desk[0], [[395], null], place).half < 275, `only the layers open ${place}`);
    assert.equal(far(ours, phone[0], [[390], [0]], place, true).range, far(ours, ...phone, place).range, `on a phone the panels are sheets, not sides ${place}`);
  }
  const free = far(ours, desk[0], [null, null], calais).range;
  assert.ok(far(ours, ...desk, calais).range > free);
  for (const [name, panels] of [['Context', [null, [984, true]]], ['layers', [[395, true], null]]]) assert.equal(far(ours, desk[0], panels, calais).range, free, `${name} folded away takes no room`);
  assert.equal(far(ours, [1920, 1080], [null, null], [100, 1]).range, far(built, [1920, 1080], [null, null], [100, 1]).range, 'no panel open: as the engine frames it');
  assert.equal(new Function('r', 'e', 't', ours)({ north: 1, south: 0 }, 1, 1), 111.32, 'without a page it is the engine again');
  const gev = readFileSync(new URL('../../gev/src/app/workflows.js', import.meta.url), 'utf8');
  assert.match(gev, /spanKm = Math\.max\(\s+\(box\.north - box\.south\) \* KM_PER_DEG,\s+width \* KM_PER_DEG \* cos,\s+\);/);
  const view = (f) => readFileSync(new URL('../../gev/src/ui/views/' + f, import.meta.url), 'utf8'); // the two panels it measures
  assert.ok(view('ContextView.vue').includes('id="global-context-panel"') && view('LayerPanelsView.vue').includes('id="left-panel-stack"'));
  assert.match(gev, /rangeM = Math\.max\(PLACE_MIN_RANGE_M, spanKm \* 1_600\)/);
});

// 12-31, Stories (built text as on the live site)
test('a shipped story looks straight down from above 1,000 km, also from the copy saved in a browser; low shots and a visitor\'s own views keep their tilt', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  const shipped = new Function('n', 'return ' + rebrand('{camera:{lat:n.lat,lon:n.lon,alt:n.alt,heading:n.heading||0,pitch:n.pitch||-40,roll:n.roll||0},visual:1}').replace(/^\{camera:/, '').replace(/,visual:1\}$/, ''));
  const saved = new Function('e', 'let r=e.camera;return ' + rebrand('{lat:Number(r.lat)||0,alt:Number(r.alt),heading:Number(r.heading)||0,pitch:Number.isFinite(Number(r.pitch))?Number(r.pitch):-35,roll:Number(r.roll)||0,...r.altitudeReference||e!=null&&e.move?{altitudeReference:1}:{}}'));
  const look = ({ heading, pitch }) => [heading, pitch], europe = { lat: 46, lon: 2, alt: 8e6, heading: 40, pitch: -52 }, city = { ...europe, alt: 55e4 };
  assert.deepEqual(look(shipped(europe)), [0, -90]);
  assert.deepEqual(look(shipped(city)), [40, -52]);
  assert.deepEqual(look(saved({ camera: europe, sourcePackId: 'flights-radar' })), [0, -90]);
  for (const own of [{ camera: europe }, { camera: city, sourcePackId: 'x' }, { camera: { ...europe, alt: 8012345.6 }, sourcePackId: 'x' }]) assert.deepEqual(look(saved(own)), [40, -52]);
});

test('Stories: coordinates and chapter are left alone by page translation, and the Reload message is not hidden', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  for (const props of ['{class:`pos`}', '{id:`tlHeadCh`}']) assert.equal(new Function('return ' + rebrand(props))().translate, 'no');
  assert.equal(rebrand('body.stories-mode .gev-view>:not(#cesiumContainer):not(#gev-stories) *{}'), 'body.stories-mode .gev-view>:not(#cesiumContainer):not(#gev-stories,#render-failure) *{}');
});

// 12-31. As Vite 8 built them; seen on the live site translated into Turkish by Google.
test('a page translated by the browser keeps its icons and the ON/OFF, AUTO and count of a layer row', () => {
  for (const [built, out] of [
    ['Y(`span`,{class:`material-symbols-outlined`,"aria-hidden":`true`},`search`)', '{class:`material-symbols-outlined notranslate`,'],
    ['J(`span`,{class:`ui-icon material-symbols-outlined`,style:', '{class:`ui-icon material-symbols-outlined notranslate`,'],
    ['X(wM,{class:Ef([`data-toggle-btn`,t.toggle.classes])', 'Ef([`data-toggle-btn notranslate`,t.toggle.classes])'],
    ['{key:0,class:`data-auto-chip`,title:', 'class:`data-auto-chip notranslate`,'],
    ['{key:1,class:Ef([`data-count`,{"data-count-empty":', 'Ef([`data-count notranslate`,{"data-count-empty":'],
  ]) assert.ok(rebrand(built).includes(out), built);
  for (const lookup of ['d.querySelector(`.data-toggle-btn`)', 'e.closest(`.material-symbols-outlined`)', '{class:`data-count-line`}']) assert.equal(rebrand(lookup), lookup);
});

test('a temperature just below freezing reads 0, not -0; every other number stays', () => {
  const di = new Function('ui', rebrand('function di(e,t){return ui(`number`,Intl.NumberFormat,t).format(e)}') + 'return di')((_, F, o) => new F('en', o));
  assert.equal(di(Math.round(-0.3)), '0');
  for (const [n, text] of [[-1, '-1'], [0, '0'], [1234.5, '1,234.5']]) assert.equal(di(n), text);
});

test('the scale of a weather layer wraps inside its box, and a ride\'s VIEW lines stand above its clock', async () => {
  const { SCALE_FITS, RIDE_CORNER } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(SCALE_FITS, /-foot small\{white-space:normal!important/); // the engine: nowrap
  assert.match(RIDE_CORNER, /min-width:1200px\)\{body\.cockpit-mode:has\(\.cockpit-position-readout\) #intel-hud \.hud-bottom-right\{bottom:max\((\d+)px/);
  assert.ok(Number(/max\((\d+)px/.exec(RIDE_CORNER)[1]) >= 56 + 30, 'the clock and position end 86 px above the bottom');
  const src = readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8');
  assert.ok(src.includes('${SCALE_FITS}${RIDE_CORNER}${TOUR_CSS}</style>'), 'both are in the page');
});

test('a Space Missions link opened in an open map keeps its place; switched on by hand the layer still shows the whole globe', () => {
  // the engine as it is built (live site 12-31)
  const built = '(i||(t=e._holdEntryFlight)!=null&&t.call(e)||!n.selection.focusFullGlobe(e._viewer,{}))&&(e._entryCameraView=null)';
  const flies = (code, opening, { following = false, card = false } = {}) => {
    let flown = false;
    globalThis.__godsEyeView = { styleManager: { shareLinkManager: { _initialRestorePending: opening } } };
    try { new Function('i', 'e', 'n', `var t;${code}`)(following, { _holdEntryFlight: () => card }, { selection: { focusFullGlobe: () => (flown = true) } }); } finally { delete globalThis.__godsEyeView; }
    return flown;
  };
  const ours = rebrand(built);
  assert.equal(flies(built, true), true); // the engine's fault: the layer takes the camera from the link
  assert.equal(flies(ours, true), false);
  assert.equal(flies(ours, false), true);
  assert.equal(flies(ours, false, { following: true }), false);
  assert.equal(flies(ours, false, { card: true }), false);
  assert.doesNotThrow(() => new Function('i', 'e', 'n', `var t;${ours}`)(false, {}, { selection: { focusFullGlobe: () => true } }), 'before the map is ready');
});

test('a file that cannot be read says so on the map; a good or cancelled one does not', () => {
  // the engine as it is built (live site 12-31)
  const built = 'function end(o,i=0){return v||E(FVr(o)),o}function me(e){return he()?new Promise(t=>{S={overLimit:e,resolve:t},E(``),F()}):Promise.resolve(MVr)}function he(){var e,t;i==null||(e=i.setPanelCollapsed)==null||e.call(i,x)}';
  const told = (code, files, closed = false) => {
    const said = [], hints = [], given = new Function('v', 'E', 'FVr', 'i', `${code};return end`)(closed, (s) => hints.push(s), (o) => o.map((f) => f.name).join(), { _feedback: { _toast: { show: (s, o) => said.push([s, o.durationMs]) } } })(files);
    assert.equal(given, files);
    assert.equal(hints.length, closed ? 0 : 1, 'the line under Import stays');
    return said;
  };
  const ours = rebrand(built), bad = { name: 'bad.geojson', ok: false };
  assert.deepEqual(told(built, [bad]), []); // the engine's fault
  assert.deepEqual(told(ours, [bad]), [['bad.geojson', 6000]]);
  assert.deepEqual(told(ours, [{ name: 'good.kml', ok: true }, bad]), [['good.kml,bad.geojson', 6000]]);
  assert.deepEqual(told(ours, [{ name: 'good.kml', ok: true }]), []);
  assert.deepEqual(told(ours, [{ name: 'big.kml', ok: false, cancelled: true }]), []);
  assert.deepEqual(told(ours, [bad], true), []);
});
