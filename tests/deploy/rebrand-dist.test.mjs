// A rebranded asset must get a new name, or Cloudflare keeps serving the old copy for a year (12-13 ships credit).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync as makeTemp, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { rebrandDist, shipLicence, BRAND, sidewaysPhone, sharpGlobe, rebrand, LAYER_CHECK_CSS, PHONE_HELP_JS, HIDE_NEWS_SECTIONS } from '../../ops/deploy/rebrand-dist.mjs';
// every folder goes when the run ends: 18,640 of them had piled up by 12-31
const mkdtempSync = (at) => { const d = makeTemp(at); process.on('exit', () => rmSync(d, { recursive: true, force: true })); return d; };
process.setMaxListeners(0);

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
  assert.match(html, /#gev-voice-button,#gev-chat-button,\.entity-card__action--ask-icon,#gev-stories \.cx-ic\[disabled\]\{display:none!important\}/);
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
  for (const zoom of ['@media (max-width: 720px) {\n  .cockpit-orbital-optics {', '@media (max-width:720px){.cockpit-orbital-optics{']) assert.equal(sidewaysPhone(zoom), zoom, 'the ZOOM box of a station ride stays a box sideways');
  assert.match(readFileSync(new URL('../../gev/src/ui/styles/cockpitOrbital.css', import.meta.url), 'utf8'), /@media \(max-width: 720px\) \{\s*\.cockpit-orbital-optics \{[^}]*width: calc\(100vw - 32px\);/);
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

test('on an upright phone the search hint stops before "> for commands", in every language; on a wider screen it is whole', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  const hint = (words, narrow) => new Function('K', 'U', 'matchMedia', 'return {' + rebrand('placeholder:K(U)(`Search places, layers, flights… or ask GEV  ·  > for commands`)') + '}.placeholder')(() => () => words, 0, (q) => ({ matches: narrow && q === '(max-width:480px),(max-height:500px) and (pointer:coarse)' }));
  const english = 'Search places, layers, flights…  ·  > for commands';
  assert.deepEqual([hint(english, true), hint(english, false)], ['Search places, layers, flights…', english]);
  const dir = new URL('../../gev/src/i18n/locales/', import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    const words = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))['Search places, layers, flights… or ask GEV  ·  > for commands'];
    assert.doesNotMatch(hint(words, true), />|·/, f); assert.equal(hint(words, false), words, f);
  }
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
    const own = { 'Live flights, ships, satellites, cameras and weather on one 3D globe. Loading...': 'LOADING LIVE DATA', 'Loading the map...': 'LOADING LIVE DATA', 'SIMULATED — no live traffic data': 'Simulated', 'Simulated (no live traffic data)': 'Simulated (no live flow on this road)', 'Road traffic, simulated.': 'Simulated' };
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

test('no line of the built-map check goes away unnoticed: change a number here only together with the entry', async () => {
  const m = await import('../../ops/deploy/check-built-map.mjs');
  assert.deepEqual([m.MUST, m.MUST_MATCH, m.MUST_NOT, m.TARGETS, m.ONCE].map((list) => list.length), [56, 95, 11, 44, 73]);
});

const LANDED = '/*ga-fresh-aim*/ /*ga-cities*/ /*ga-city-point*/ /*ga-city-box*/ /*ga-zoom-area*/ /*ga-no-equator*/ /*ga-from-level*/ /*ga-draped-far*/ /*ga-field-names*/ /*ga-no-badge*/ /*ga-from-middle*/ /*ga-one-road-source*/ /*ga-no-nearby*/ /*ga-can-be-had*/ /*ga-no-tomtom*/ /*ga-airspace-us*/ /*ga-replay-height*/ /*ga-mission-name*/ /*ga-split-arrow*/ /*ga-keep-a*/ /*ga-no-minus-zero*/ /*ga-street-time*/ /*ga-late*/ /*ga-late-badge*/ /*ga-late-words*/ /*ga-late-docked*/ /*ga-words*/ /*ga-list-words*/ /*ga-no-fire-walk*/ /*ga-no-fire-wall*/ /*ga-clouds-global*/ /*ga-clouds-links*/ /*ga-plain-line*/ /*ga-plain-rail-line*/ /*ga-plain-train*/ /*ga-plain-id*/ /*ga-no-stop-number*/ /*ga-one-heading*/ /*ga-typed-range*/ /*ga-iss-off*/ /*ga-airlines*/ /*ga-airline*/ /*ga-no-blue-card*/ /*ga-cctv-source*/ /*ga-trains*/ /*ga-line-or-vehicle*/ /*ga-line-or-train*/ /*ga-city-state*/ /*ga-city-edge*/ /*ga-layer-first*/ /*ga-layer-runs*/ /*ga-continent*/ /*ga-continent-size*/ /*ga-counted-size*/ /*ga-draw-sheet*/ /*ga-small-country*/ /*ga-iss*/ /*ga-exact-name*/ /*ga-geoid*/ /*ga-sea-level*/ /*ga-no-world-heights*/ /*ga-count-words*/ /*ga-altitude-up*/ /*ga-maker-once*/ /*ga-space*/ /*ga-count-line*/ /*ga-train-speed*/ /*ga-rain*/ /*ga-plain-title*/ /*ga-plain-rail-title*/ /*ga-iss-ride*/ /*ga-known-line*/ /*ga-animal-view*/ /*ga-tiangong*/ /*ga-blank-name*/ /*ga-overlay-row*/ /*ga-docked-photo*/ Tiangong model: made by the open-source project /*ga-simulated-stays*/ /*ga-place-range*/ ga-place-pin /*ga-plane-in-view*/ &&Math.abs(a-s.h)<40/*ga-train-ground*/ /*ga-docked-still*/ e.value==="live"&&!C.value?"still" body.scene-playback-mode:not(.x) #scene-stop-btn{visibility:visible #ga-draw{ id = \'ga-draw\' /*ga-no-throw*/ ga-alpr-empty class:`title-accent`},`ATLAS` role:`group` "aria-level":`2` /*ga-hospitals-in*/ /*ga-no-usb-row*/ urlTemplate,tileSize:128, gaCards||= gaCallouts||= /*ga-label-tap*/ k(e)?2:Math.min(t,Math.max(2,Number( /*ga-news-link*/ /*ga-news-near*/ /*ga-news-place*/ /*ga-label-beside*/ id="ga-above" /*ga-tapped-spot*/ /*ga-tapped-y*/ /*ga-station-y*/ /*ga-open-card*/ /*ga-news-pins*/ .news-readout__field:has(>.news-readout__sections){display:none /*ga-reading*/ /*ga-gauge-words*/ i.minDt=-300/*ga-no-standstill*/ a.now>1e12?a.now:/*ga-mil-time*/ /*ga-radar-us*/ /*ga-radar-past*/ /*ga-play*/ /*ga-ghost-undated*/ /*ga-ghost-old*/ /*ga-no-welcome*/ /*ga-animal-kept*/ /*ga-list-stays-radio*/ /*ga-list-stays-missions*/ ga-in-sight /*ga-wild-zoom*/ /*ga-cloud-cut*/ /*ga-cloud-veil*/ /*ga-cloud-edge*/ /*ga-lightning-view*/ /*ga-failed-names*/ /*ga-aq-near*/ /*ga-hint-fits*/ /*ga-map-above-sheet*/ inline:!0}/*ga-osm-inline*/ /*ga-directions-form*/ globalThis.gaPoint= /*ga-coordinates*/ /*ga-route-in-view*/ /*ga-no-fake-cars*/ /*ga-no-type*/ /*ga-fire-spot*/ /*ga-fire-strongest*/ /*ga-fire-view*/ /*ga-wreck-coast*/ /*ga-no-storms*/ /*ga-no-empty-brief*/ /*ga-play-first-tap*/ /*ga-story-down*/ /*ga-story-down-saved*/ :not(#gev-stories,#render-failure) /*ga-sat-range*/ /*ga-air-card*/ globalThis.gaCard= Math.max(.05/*ga-air-group*/ /*ga-air-closer*/ ga-news-source ga-map-tap /*ga-ghost-safe*/ /*ga-ghost-no-file*/ /*ga-no-code-title*/ ===`NO FIX`?`a`/*ga-one-report*/ /*ga-whole-lines*/ /*ga-vehicle-number*/ ui-icon material-symbols-outlined notranslate data-toggle-btn notranslate data-auto-chip notranslate data-count notranslate /*ga-import-error*/';

// the three pieces below are the engine's own, copied from the built script of 12-31
test('a tapped launch: the whole orbit just fits, so the Earth stays big', () => {
  const range = new Function('i', 'a', 'c', `const B=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);let l=18e6;${rebrand('u=i.reduce((e,t)=>Math.max(e,B(a,t)),0);l=Math.max(u/Math.max(Math.sin(c),.1),18e6)').replace('u=', 'let u=')};return l`);
  const pad = { x: 6378e3, y: 0, z: 0 }, ring = (r) => Array.from({ length: 361 }, (_, d) => ({ x: r * Math.cos(d * Math.PI / 180), y: r * Math.sin(d * Math.PI / 180), z: 0 }));
  for (const [half, most] of [[11.2, 31e6], [9.3, 38e6]]) for (const orbit of [6928e3, 26560e3]) { // desktop and phone; 550 km up, and as high as GPS
    const angle = half * Math.PI / 180, far = range(ring(orbit), pad, angle);
    if (orbit < 7e6) assert.ok(far < most, `${half}: ${Math.round(far / 1e3)} km`);
    const widest = Math.max(...ring(orbit).map((p) => Math.atan2(Math.abs(p.y), far + pad.x - p.x)));
    assert.ok(widest <= angle + 1e-9 && widest > angle * 0.95, 'every point of the orbit is in view, and it fills the view');
  }
});
test('with one launch open the dots of the others stay and can be tapped; their paths stay hidden', () => {
  const items = [['a', 'rocket-launch:a'], ['b', 'rocket-launch:b'], ['a', 'rocket-orbit:a'], ['b', 'rocket-orbit:b']].map(([launchId, id]) => ({ launchId, id }));
  const shown = (t) => { new Function('l', 't', rebrand('for(let e of l)e.isolated=t?e.launchId===t:e.id.startsWith(`rocket-launch:`)'))(items, t); return items.filter((e) => e.isolated).map((e) => e.id); };
  assert.deepEqual(shown('a'), ['rocket-launch:a', 'rocket-launch:b', 'rocket-orbit:a']);
  assert.deepEqual(shown(null), ['rocket-launch:a', 'rocket-launch:b']);
  const seen = new Function('n', 'r', 's', 't', 'e', `return ${rebrand('n.overlays.missionAnchorVisible(r,s,t.launchId,e._selectedLaunchId)')}`);
  const overlays = { missionAnchorVisible: (_eye, _at, id, selected = null) => !(selected && id !== selected) };
  assert.equal(seen({ overlays }, 0, 0, { launchId: 'b' }, { _selectedLaunchId: 'a' }), true);
});

// the engine's own click handler of the News layer, copied from the built script of 12-31
test('a tap just beside a news pin picks that story, as the card does; a tap on the empty map still picks none', () => {
  const engine = 'let a=e.topHit,o=a?oo(a):null;if(typeof o==`string`&&o.startsWith(NA)){let[e,t]=o.slice(NA.length).split(`~`);zt.setParams({reportId:e,pin:Number(t)||0})}';
  const tap = (code, e) => { const asked = []; new Function('e', 'oo', 'NA', 'zt', code)(e, (h) => h.id, 'news:report:', { setParams: (p) => asked.push(p) }); return asked; };
  const near = { topHit: null, hit: { id: 'news:report:gdelt-1~1~halo' } };
  assert.deepEqual(tap(engine, near), []); // the engine's fault: its card took this tap, its layer did not
  assert.deepEqual(tap(rebrand(engine), near), [{ reportId: 'gdelt-1', pin: 1 }]);
  assert.deepEqual(tap(rebrand(engine), { topHit: null, hit: null }), []);
  const other = 'let r=e.topHit,i=r?oe(e.drawHit):null;if(i)B(i)';
  assert.equal(rebrand(other), other, 'no other layer is touched');
});

// the engine's own piece, copied from the built script of 12-31
test('Satellites with none near the middle: "Beyond 250 km"; every other card still says "None in view"', () => {
  const card = new Function('e', 'w', `let x='In view',S='',C=0,f=[],p=[],d,g,zH={value:250},U=(s,v)=>s.replace('{n}',v?.n),di=String,Ke=()=>'items',Oe,V;return ${rebrand('{scopeText:Ke(e.id)===`overlay`?[Oe(e.id),V(e.id)].filter(Boolean).join(` `):w?U(`None in view`):C?S:x,rows:f,beyond:p,overhead:d==null?void 0:d.overhead,more:g,divider:e.scope===`overhead`?U(`Beyond {n} km`,{n:di(zH.value)}):U(`Beyond the view`)}')}`);
  assert.deepEqual([card({ scope: 'overhead' }, true).scopeText, card({ scope: 'overhead' }, true).divider], ['Beyond 250 km', 'Beyond 250 km']);
  assert.deepEqual([card({ scope: 'none' }, true).scopeText, card({ scope: 'none' }, true).divider], ['None in view', 'Beyond the view']);
  assert.equal(card({ scope: 'overhead' }, false).scopeText, 'In view'); // some near the middle: the engine's line stays
});

test('a train drawn far under the ground is put on it at once; an ordinary slope is still climbed slowly', () => {
  const built = 'let c=a;if(s&&Number.isFinite(s.h)){let e=O(s,{lat:n,lon:r}),t=s.q===0&&o>0||s.q<=1&&o>=2;if(e<=2e3&&!t){let t=Math.max(0,(i-s.at)/1e3),n=j*e+M*t;c=s.h+Math.max(-n,Math.min(n,a-s.h))}}return c';
  const drawn = (code, was, ground) => new Function('s', 'a', 'o', 'i', 'O', 'n', 'r', 'j', 'M', code)({ h: was, q: 3, at: 0 }, ground, 3, 15000, () => 0, 0, 0, 0.05, 0.5);
  assert.equal(drawn(built, -1650, 38), -1642.5, 'the engine: 15 seconds later still 1.6 km down');
  assert.equal(drawn(rebrand(built), -1650, 38), 38);
  assert.equal(drawn(rebrand(built), 900, 38), 38);
  assert.equal(drawn(rebrand(built), 38, 60), 45.5, 'a bridge or a roof is still a ramp, not a jump');
});

test('a docked still picture says Snapshot, a playing video says live, footage of the past says replay', () => {
  const built = 'xe={live:{dot:`live`,tag:W(`Docked · live`)},replay:{dot:`replay`,tag:W(`Docked · replay`)}},Se=$(()=>{var e;return O.value===`live`&&C.value&&(e=x.value)!=null&&e.showingPast?`replay`:O.value}),we=$(()=>ye?U(`Layer off`):``);return U(xe[Se()].tag)';
  const says = (code, feed, video, past) => new Function('W', '$', 'O', 'C', 'x', 'ye', 'U', `let xe,Se,we;${code}`)((s) => s, (f) => f, { value: feed }, { value: video }, { value: { showingPast: past } }, 0, (s) => ({ Docked: 'Angedockt', Snapshot: 'Standbild' })[s] ?? s);
  assert.equal(says(built, 'live', false, false), 'Docked · live', 'the engine');
  assert.equal(says(rebrand(built), 'live', false, false), 'Angedockt · Standbild');
  assert.equal(says(rebrand(built), 'live', true, false), 'Docked · live');
  assert.equal(says(rebrand(built), 'live', true, true), 'Docked · replay');
  const photo = 'return K.camera?U(`x`):be.value?U(`Docked · live`):U(`Docked · out of feed`)', word = (code, on) => new Function('K', 'be', 'U', code)({}, { value: on }, (s) => ({ Docked: 'Angedockt', Snapshot: 'Standbild' })[s] ?? s);
  assert.equal(word(photo, true), 'Docked · live', 'the engine, over a street photo of 2020');
  assert.deepEqual([word(rebrand(photo), true), word(rebrand(photo), false)], ['Angedockt · Standbild', 'Docked · out of feed']);
});

test('phone sideways: Play of the Space Station live video is in sight, nothing lies over it, and only while that page is open', async () => {
  const { PHONE_BRIDGE } = await import('../../ops/deploy/rebrand-dist.mjs'), open = '#cockpit-signal-stream[data-brief-page="live"][data-collapsed="false"]';
  assert.ok(PHONE_BRIDGE.endsWith(`@media (max-height:500px) and (pointer:coarse){body.cockpit-mode:has(${open}) #cockpit-utility-controls{display:none!important}body.cockpit-mode ${open}{bottom:12px;max-height:calc(100dvh - 24px)}}`));
  assert.equal(PHONE_BRIDGE.split('data-brief-page').length, 3, 'a laptop, an upright phone and every other page keep the engine\'s own');
});
test('while a scene plays the STOP button stays in sight, alone and finger sized, never in embeds or Stories', async () => {
  const { SCENE_STOP } = await import('../../ops/deploy/rebrand-dist.mjs');
  for (const rule of SCENE_STOP.split('}').filter(Boolean)) assert.ok(rule.startsWith('body.scene-playback-mode:not(.ui-embed,.stories-mode) '), rule);
  const rules = SCENE_STOP.replaceAll('body.scene-playback-mode:not(.ui-embed,.stories-mode) ', '').split('}');
  assert.equal(rules[0], ':is(#left-panel-stack,#left-panel-stack>#scene-panel,#scene-panel>.scene-panel-inner,#scene-panel .scene-controls:has(#scene-stop-btn)){display:block!important;opacity:1!important;overflow:visible!important', 'every panel STOP sits in is shown again');
  assert.equal(rules[1], ':is(#left-panel-stack>:not(#scene-panel),#scene-panel>:not(.scene-panel-inner),.scene-panel-inner>:not(:has(#scene-stop-btn)),.scene-controls>:not(#scene-stop-btn)){display:none!important', 'and nothing else in them');
  assert.equal(rules[2], '#scene-stop-btn{visibility:visible!important;pointer-events:auto!important;position:fixed;z-index:2000;left:12px;top:calc(env(safe-area-inset-top) + 12px);min-width:88px;min-height:44px;background:#000d;color:#fff', 'on the screen, on top, readable');
  assert.deepEqual(rules.slice(3), [''], 'no later rule takes it back');
  assert.match(SCENE_STOP, /#scene-stop-btn\{visibility:visible!important;pointer-events:auto!important;position:fixed;[^}]*min-height:44px/);
  assert.match(SCENE_STOP, /\.scene-controls>:not\(#scene-stop-btn\)\)\{display:none!important\}/);
  assert.ok(readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8').includes('${SCENE_STOP}'), 'the page gets it');
  assert.match(readFileSync(new URL('../../gev/src/ui/views/LayerPanelsView.vue', import.meta.url), 'utf8'), /id="scene-stop-btn"/);
});

test('S2 GhostMaps: no undated event under 7D', () => {
  const load = new Function('d', 'e', 'out', rebrand('e.features.forEach((e,n)=>{let a=d(e.description),o=(a==null?void 0:a.atMs)??null;out.push(o)})'));
  const out = [];
  load((s) => (s ? { atMs: s } : null), { features: [{ folder: 'events', description: 5 }, { folder: 'events' }, { folder: 'airbases' }] }, out);
  assert.deepEqual(out, [5, 0, null]); // 0 is older than every age button; null is a place, always kept
  assert.equal(rebrand('`Event age: {days}d · undated kept`'), '`Event age: {days}d · undated places kept`');
  assert.equal(rebrand('undated markers are kept'), 'undated places are kept');
});
test('S2 GhostMaps: a list that is on but has nothing of the chosen age says so, and that All shows it', () => {
  // as built 12-31
  const built = 'chips:e.map(e=>{let t=C.get(e.id),n=T.get(e.id);return{id:e.id,label:U(tA[e.id]||e.title),active:M(e),busy:w.has(e.id),state:n?`error`:void 0,title:[e.fileTitle,t?1:null].filter(Boolean).join(` · `),onClick:()=>z(e.id)}}),legend:[],info:`${x===null?U(`All markers`):x}`';
  const alert = (x, loaded) => new Function('e', 'C', 'x', `let T=new Map,w=new Set,tA={'border-crisis':'Border Crisis'},M=()=>1,z,U=(s)=>s;return {${rebrand(built)}}`)([{ id: 'cip', title: 'Intel Picture' }, { id: 'border-crisis' }, { id: 'latest-drop', title: 'Latest Drop' }], new Map(Object.entries(loaded).map(([id, size]) => [id, { features: { size } }])), x).alert;
  assert.equal(alert(7, { cip: 3, 'border-crisis': 0 }), 'Border Crisis: No matches · Show markers of every age: All');
  assert.equal(alert(7, { 'border-crisis': 0, 'latest-drop': 0 }), 'Border Crisis, Latest Drop: No matches · Show markers of every age: All');
  assert.equal(alert(7, { cip: 3 }), '', 'nothing said for a list with signs, or one that is off or still loading');
  assert.equal(alert(null, { 'border-crisis': 0 }), '', 'under All there is nothing more to show');
  const words = JSON.parse(readFileSync(new URL('../../gev/src/i18n/locales/es.json', import.meta.url), 'utf8'));
  for (const key of ['No matches', 'Show markers of every age', 'event age filter|All']) assert.ok(JSON.stringify(words).includes(JSON.stringify(key) + ':'), `the engine still translates: ${key}`);
});
test('S2 GhostMaps: a sign keeps the size the engine gives it', () => {
  const sign = 'let a={id:r,pos:t,image:i,size:y.get(i)??B6t,scale:Math.min(1.5,Math.max(.35,(c.iconScale??1)*.7)),...c.icon&&c.iconColor?{color:c.iconColor}:{},height:`clampGround`,anchor:`center`,disableDepthTest:1/0}'; // as built
  assert.equal(rebrand(sign), sign);
});

const ghosts = (list) => new Function('r', `let i={positions:0},a=!1;${rebrand('return{features:r,positions:i.positions,over:a}')}`)(list).features;
const ghost = (name, ...cells) => ({ name, folder: 'Max Muster', style: 1, geometries: [2], description: `<table><tr><td>${name}</td></tr><tr><td><table>${cells.map(([a, b]) => `<tr bgcolor="#fff"><td>${a}</td>\r\n<td>${b}</td></tr>`).join('')}</table></td></tr></table>` });
const shown = (f) => [f.name, ...[...f.description.matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map((m) => `${m[1]}: ${m[2]}`)];
const UNVERIFIED = 'Status: Unverified S2 Underground report';

test('S2 GhostMaps: every report shows only type, date, counts, unverified and the source link, whatever is written in it', () => {
  // made-up names, in every kind of line, known or new
  const names = ['Max Muster', 'MAX MUSTER', 'max van muster', 'Muster', 'Suspect named Muster', '1/2/2026 Muster', '3 (Max Muster)', 'IED at Example Parish'];
  for (const type of ['AttackType', 'CrimeType', 'Event Type', 'IncidentType', 'Supply Type']) for (const name of names) {
    const lines = ['Notes', 'Description', 'AttackMotive', 'GeolocationNotes', 'IncidentName', 'Facility Name', 'FullStreetAddress', 'ReportCredit', 'Suspect Name', 'Suspect Image', 'Affiliation', 'Industry', 'Date', 'Date Of Report', 'Time Of Event', 'Civilian Killed', 'Research 1', 'A New Line', name];
    assert.deepEqual(ghosts([ghost(name, [type, 'Arson'], ...lines.map((l) => [l, name]))]).map(shown), [['Unverified: Arson', UNVERIFIED, 'Date: not given']], `${type}: ${name}`);
    assert.deepEqual(ghosts([ghost(name, [type, name]), ghost('Arson', [type, `Killing of ${name}`])]), [], name); // a name typed in as the type
  }
  const all = [['Date', '1/2/2026 3:04:00 PM'], ['Date Of Report', '1/3/2026'], ['Time of Event', '1/2/2026 3:04:00 AM'], ['Enemy Killed', '1'], ['CivilianWounded', '2']];
  const url = 'https://x.test/a?b=1&amp;c=2', [f] = ghosts([ghost('x', ['IncidentType', 'USAKineticStrike'], ...all, ['Research1', `<a href="${url}">${url}</a>`], ['Research 2', 'https://x.test/b'], ['Research', 'Max Muster'])]);
  assert.deepEqual(shown(f), ['Unverified: USA Kinetic Strike', UNVERIFIED, ...all.map((c) => c.join(': ')), `Research1: <a href="${url}">${url}</a>`, 'Research 2: <a href="https://x.test/b">https://x.test/b</a>']);
  const time = (v) => shown(ghosts([ghost('x', ['IncidentType', 'Fire Event'], ['Date of Event', '4/10/2023'], ['Time of Event', v])])[0]).at(-1);
  assert.deepEqual([time('12/30/1899 9:00:00 AM'), time('4/10/2023 9:00:00 AM')], ['Time of Event: 9:00:00 AM', 'Time of Event: 4/10/2023 9:00:00 AM']); // a time alone carries a spreadsheet's day zero
  assert.deepEqual([f.folder, f.style, f.geometries], ['', 1, [2]]); // the list's own name is free text too; the sign and its place stay
});
test('S2 GhostMaps: a link shows only from a Research line, as its bare address, never the words around or in it', () => {
  const [f] = ghosts([ghost('x', ['AttackType', 'Arson'], ['Suspect Image', '<a href="https://x.test/max-muster">Max Muster</a>'], ['Research', '<a href="https://x.test/a">Max Muster arrested</a> Max Muster'])]);
  assert.deepEqual(shown(f), ['Unverified: Arson', UNVERIFIED, 'Date: not given', 'Research: <a href="https://x.test/a">https://x.test/a</a>']);
  assert.doesNotMatch(JSON.stringify(f), /muster/i);
  for (const gap of [' ', '\n', '\u00a0', '<br>', '"', "'", '>']) assert.deepEqual(ghosts([ghost('x', ['AttackType', 'Arson'], ['Research', `Max Muster https://x.test/b${gap}Max Muster`])]).map(shown),
    [['Unverified: Arson', UNVERIFIED, 'Date: not given', 'Research: <a href="https://x.test/b">https://x.test/b</a>']], `a name after a bare link and ${JSON.stringify(gap)}`);
});
test('S2 GhostMaps: a name before or after a date or a count, in any label, or in another alphabet is not shown', () => {
  const nothing = [['Unverified: Arson', UNVERIFIED, 'Date: not given']], card = (...cell) => ghosts([ghost('x', ['AttackType', 'Arson'], cell)]).map(shown), around = (s) => [`Max Muster ${s}`, `${s} Max Muster`];
  const sides = ['Enemy', 'Friendly', 'Civilian', 'Neutral', 'Unknown'];
  const lines = [...['Date', 'Event Date', 'Date Of Event', 'Date Of Report', 'Time Of Event'].map((l) => [l, '1/2/2026']), ...sides.flatMap((s) => [[`${s} Killed`, '1'], [`${s} Wounded`, '1']]), ...['Research', 'Research 1'].map((l) => [l, 'https://x.test/b'])];
  for (const [label, value] of lines) {
    assert.ok(card(label, value)[0].some((s) => s.startsWith(`${label}: `)), `${label} itself is shown`);
    for (const l of around(label)) assert.deepEqual(card(l, value), nothing, l);
    if (!label.startsWith('Research')) for (const v of around(value)) assert.deepEqual(card(label, v), nothing, `${label} = ${v}`);
  }
  for (const [label, value] of [['Max Muster Killed', '1'], ['Killed Max Muster', '1'], ['Wounded Max Muster', '1'], ['Research on Max Muster', 'https://x.test/b']]) assert.deepEqual(card(label, value), nothing, label);
  assert.deepEqual(card('Max Muster', ''), nothing, 'a label with nothing behind it');
  for (const type of ['AttackType', 'CrimeType', 'EventType', 'IncidentType', 'SupplyType', 'InstallationType', 'control']) {
    const value = type === 'InstallationType' ? 'Airbase' : 'Arson';
    assert.equal(ghosts([ghost('x', [type, value])]).length, 1, type);
    for (const l of around(type)) assert.deepEqual(ghosts([ghost('x', [l, value])]), [], l);
    for (const name of ['Макс Мустер', 'ماكس موستر', '穆斯特', 'मैक्स', 'Arson Макс Мустер', 'Макс Мустер Arson']) assert.deepEqual(ghosts([ghost('x', [type, name])]), [], `${type} = ${name}`);
  }
});
test('S2 GhostMaps: a list that accuses places, a new list and free text are not drawn; bases and areas keep their names', () => {
  assert.deepEqual(ghosts([
    ghost('Example Parish', ['Support Site Type', 'Safehouse - Example'], ['Date', '1/2/2026']), ghost('x', ['Support Site Type', 'Arson']), ghost('x', ['InstallationType', 'HistoricProtestSite']), ghost('x', ['InstallationType', 'LeadershipSafehouse']),
    ghost('x', ['IncidentType', 'CartelSafehouse']), ghost('x', ['AttackType', 'IEDFactory']), ghost('x', ['AttackType', 'ChineseBiolab']), ghost('x', ['AttackType', 'Arson 12']), ghost('x', ['A New Type', 'Arson']), ghost('x', ['AttackType', '']), ghost('x'), { name: 'Arson', folder: '', description: 'Max Muster' }, { name: 'Max Muster', folder: '', description: '' },
  ]), []);
  assert.deepEqual(ghosts([ghost('Example Air Base', ['InstallationType', 'Airbase'], ['Description', 'Max Muster']), ghost('NULL', ['InstallationType', 'HydroDam']), ghost('NULL', ['control', 'Houthi (Ansar Allah)'], ['area_label', 'x'])]).map(shown),
    [['Example Air Base', UNVERIFIED], ['Unverified: Hydro Dam', UNVERIFIED], ['Unverified: Houthi (Ansar Allah)', UNVERIFIED]]);
});
test('S2 GhostMaps: the row shows no file name and no upload note of S2, in no language', () => {
  assert.equal(rebrand('title:[e.fileTitle,n?1:0]'), 'title:[/*ga-ghost-no-file*/n?1:0]');
  assert.equal(rebrand('"LIVE · GitHub {commit} · {message} · checked every {seconds}s":"مباشر · GitHub {commit} · {message} · فحص كل {seconds} ث"'), '"LIVE · GitHub {commit} · checked every {seconds}s":"مباشر · GitHub {commit} · فحص كل {seconds} ث"');
});

test('names instead of codes: an unnamed wreck or animal goes by what it is', () => {
  const keep = new Function('n', 'named', `let a=1,x=[0];return ${rebrand('!a||n&&(!/^\\d+$/.test(n)||x.some(()=>named))')}?n:'its kind'`);
  assert.deepEqual([keep('emodnet:heritageshipwrecks.194', false), keep('inat:42', false), keep('123', false), keep('HMS B2', true), keep('news: a title', true)], ['its kind', 'its kind', 'its kind', 'HMS B2', 'news: a title']);
});

test('a transit card says one thing about its last report, and keeps its lines whole', () => {
  const said = rebrand('n(r===`NO FIX`?`No recent fix`:r) "no-fix":H(`No recent fix`) "no-fix":{icon:`location_off`,label:()=>U(`No recent fix`)}');
  assert.equal(said.includes('No recent fix'), false);
  assert.equal(said.split('`Waiting for update`').length, 4);
  const card = new Function('e', 't', 'n', 'r', `return ${rebrand('{id:String(e),position:t,variant:`selected`,title:n.title,details:n.details,accent:r,interactive:!1,anchorRadiusPx:9}')}`);
  assert.deepEqual(card(1, 0, { title: 'a', details: ['Bus · MBTA · Boston, MA', 'Reported 10 min ago · shown 600 s behind', 'Last report: stopped at stop 74611 · many seats available', 'Shown at street level · depth not in the feed', 'One line without any place to break it in two'] }).details,
    ['Bus · MBTA · Boston, MA', 'Reported 10 min ago', 'shown 600 s behind', 'Last report: stopped at stop 74611', 'many seats available', 'Shown at street level', 'One line without any place to break it in two']);
  // 12-31: on a phone never more lines than the engine has, or the label flips under Close and the top buttons
  globalThis.document = { body: { classList: { contains: (c) => c === 'mobile-shell' } } };
  try { assert.deepEqual(card(1, 0, { title: 'a', details: ['Bus · MBTA · Boston, MA', 'Last report: stopped at stop 74611 · many seats available'] }).details, ['Bus · MBTA · Boston, MA', 'Last report: stopped at stop 74611']); } finally { delete globalThis.document; }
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

// 12-31: the script could always end in 0, or skip the style targets or the plain forbidden words, with every test green
test('the built-map script itself goes red for a missing change, a missing style target and a forbidden word', async () => {
  const { MUST, MUST_NOT, TARGETS } = await import('../../ops/deploy/check-built-map.mjs');
  const d = mkdtempSync(join(tmpdir(), 'cbm3-'));
  mkdirSync(join(d, 'assets'));
  copyFileSync(new URL('../../site/public/logo.svg', import.meta.url), join(d, 'logo.svg'));
  const exit = (must = MUST, targets = TARGETS, extra = '') => {
    writeFileSync(join(d, 'index.html'), `${must.join('\n')}\n${LANDED}\n${extra}`);
    writeFileSync(join(d, 'assets/a.js'), targets.join('\n'));
    return spawnSync(process.execPath, [fileURLToPath(new URL('../../ops/deploy/check-built-map.mjs', import.meta.url)), d]).status;
  };
  const word = MUST_NOT.find((w) => typeof w === 'string');
  assert.deepEqual([exit(), exit(MUST.slice(1)), exit(MUST, TARGETS.slice(1)), exit(MUST, TARGETS, word)], [0, 1, 1, 1]);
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

// the three pieces below are the engine's own, copied from the built script of 12-31
test('the X on a camera card lets that camera go, and only that one', () => {
  const close = (now, card, enabled = true, docked = null) => { let gone = 0; const layers = new Map([['cctv', { module: { getUIState: () => ({ enabled, activeCameraId: now }), deactivateActiveCamera: () => { gone++; } } }]]);
    new Function('t', 're', 'fe', 'n', 'document', `${rebrand('function me(n){var r,i;if(!re(n)&&!fe(n))return;let a=(r=t())==null||(r=r.layers)==null||(i=r.get)==null?void 0:i.call(r,n.layerId);try{let t=a==null?void 0:a.module;if(typeof(t==null?void 0:t.stopTracking)==\`function\`)t.stopTracking({})}catch{}}')};me(n)`)(() => ({ layers }), () => false, () => false, card, { querySelector: () => docked }); return gone; };
  assert.equal(close('cam-1', { layerId: 'cctv', identity: { id: 'cam-1' } }), 1);
  assert.equal(close('cam-2', { layerId: 'cctv', identity: { id: 'cam-1' } }), 0, 'another camera was picked meanwhile');
  assert.equal(close('cam-1', { layerId: 'flights', identity: { id: 'cam-1' } }), 0);
  assert.equal(close('cam-1', { layerId: 'cctv', identity: { id: 'cam-1' } }, false), 0, 'layer off');
  assert.equal(close('cam-1', { layerId: 'cctv', identity: { id: 'cam-1' } }, true, {}), 0, 'docked: the dock plays the same video');
});
test('with no card open a camera video plays only while its picture is in view, and an open card or dock always keeps it', () => {
  const plane = { cameraId: 'cam-1', mediaKey: 'url', video: true }, record = { camera: { id: 'cam-1' }, projection: plane }, state = { _enabled: true, _showProjection: true, _viewRecords: [record], _projectionEntities: [plane], _recordById: new Map([['cam-1', record]]) }; let low = true, released = false;
  const stop = (r) => { r.video = null; }, start = (_, r, url) => { r.video = true; r.mediaKey = url; };
  const layer = new Function('e', 'n', 'I', 'L', 'ne', 'xe', rebrand('let a={card:null,dock:null},o=e=>{var t,r,i,o;return!!((t=(r=n.model).isExplicitActiveCamera)!=null&&t.call(r,e))||a.card===e||a.dock===e||((i=(o=n.model).isPrefetchAltitudeAllowed)==null?void 0:i.call(o))!==!1},s=t=>e._showProjection&&o(t)||a.card===t||a.dock===t;function R(){for(let r of e._projectionEntities){var t;if(r.disposed||!(\`mediaKey\`in r))continue;let i=(t=e._recordById)==null?void 0:t.get(r.cameraId);if(!i||i.projection!==r)continue;if(!o(i.camera.id)){(r.video||r.mediaKey)&&(I(r),r.mediaKey=null);continue}let a=\`url\`;a!==r.mediaKey&&(I(r),L(i,r,a))}}function Se(t,r){var i;if(a[t]===r)return;a[t]=r;let o=n.selection.getActiveRecord();o&&e._enabled&&n.model.isVideoFeedCamera(o.camera)&&(s(o.camera.id)?ne(o):(i=o.projection)!=null&&i.video&&xe(o))}return{createCctvProjectionOverlayEntry:0,setVideoConsumer:Se,syncMediaSources:R}'))(state, { model: { isExplicitActiveCamera: () => true, isPrefetchAltitudeAllowed: () => low, isVideoFeedCamera: () => true }, selection: { getActiveRecord: () => record } }, stop, start, () => { if (released) start(null, plane, 'url'); released = false; }, () => { stop(plane); released = true; }); // the engine makes a released picture anew, one only stopped it leaves alone
  const plays = (view, height = true) => { state._viewRecords = view; low = height; layer.syncMediaSources(); return Boolean(plane.video); };
  assert.equal(plays([record]), true, 'the picture on the map is in view');
  assert.equal(plays([]), false, 'moved away');
  assert.equal(plays([record]), true, 'back again');
  assert.equal(plays([record], false), false, 'zoomed out');
  for (const surface of ['card', 'dock']) {
    layer.setVideoConsumer(surface, 'cam-1');
    assert.equal(Boolean(plane.video), true, `${surface} opened while the camera is out of view`);
    assert.equal(plays([], false), true, surface);
    layer.setVideoConsumer(surface, null);
    assert.equal(Boolean(plane.video), false, `${surface} closed, nothing to see`);
  }
});
test('the compass shows which way the top of the screen points, also after the slide to a tapped plane', () => {
  const R = Math.PI / 180, needle = new Function('pose', `const pe=(r)=>r*180/Math.PI,fJ=(r)=>((r%(2*Math.PI))+2*Math.PI)%(2*Math.PI),pJ=(p)=>p,bt=(p)=>p;${rebrand('function V5r(e){var t;return pe(fJ((t=pJ(bt(e)))==null?void 0:t.heading))}')};return V5r(pose)`);
  const pose = (lat, lon, heading, pitch, roll) => { const [a, b, h, p, r] = [lon, lat, heading, pitch, roll].map((d) => d * R), east = [-Math.sin(a), Math.cos(a), 0], north = [-Math.sin(b) * Math.cos(a), -Math.sin(b) * Math.sin(a), Math.cos(b)], sky = [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
    const world = ([x, y, z]) => { const v = [0, 1, 2].map((i) => east[i] * x + north[i] * y + sky[i] * z); return { x: v[0], y: v[1], z: v[2] }; }, right = [Math.cos(h), -Math.sin(h), 0], up = [-Math.sin(p) * Math.sin(h), -Math.sin(p) * Math.cos(h), Math.cos(p)];
    return { lat, lon, heading: h, direction: world([Math.cos(p) * Math.sin(h), Math.cos(p) * Math.cos(h), Math.sin(p)]), up: world(up.map((u, i) => u * Math.cos(r) + right[i] * Math.sin(r))) }; };
  const off = (got, want) => Math.abs(((got - want + 540) % 360) - 180);
  for (const heading of [0, 90, 200, 359]) for (const pitch of [-90, -85, -45, -10, 0, 30, 80]) assert.ok(off(needle(pose(37, -93, heading, pitch, 0)), heading) < 1e-6, `level camera ${heading} ${pitch}`);
  // read on the live map after a tap on a plane: the engine's needle said 77
  assert.ok(off(needle(pose(37.2, -93.29, 77, -85.3, 286.4)), 3.4) < 0.5);
  assert.equal(needle({ heading: 1 }), 180 / Math.PI, 'a pose without its vectors keeps its heading');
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
  // 12-31: Close hid a camera's card but its video kept one of the few places (two then, eight since 01-01); it now also presses that card's X, and no other card's (a followed plane stays)
  assert.deepEqual(clicked, ['button[data-mobile-sheet="layers"]', '#entity-card[data-layer="cctv"] .entity-card__close']);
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
  for (const size of [/-toggle-btn\{min-height:36px/, /\.panel-collapse-btn\)\{min-height:40px/, /-auto-chip\)\{min-height:32px/]) assert.match(PHONE_TAP_SIZE, size);
  const dir = new URL('../../gev/src/', import.meta.url);
  const all = readdirSync(dir, { recursive: true }).filter((f) => /\.(js|vue)$/.test(f)).map((f) => readFileSync(new URL(String(f).replaceAll('\\', '/'), dir), 'utf8')).join('');
  for (const [, name] of PHONE_TAP_SIZE.matchAll(/\.((?:data|layer|panel)-[a-z_-]+)/g)) assert.ok(all.includes(name), name);
});

test('a gauge label on the map says Water level: 4.18 ft, not the field names of the source; other feeds keep their lines', () => {
  const label = new Function('r', 'a', 't', `return ${rebrand('(r.__gevDetails=a,t.colorBy&&0,r.__gevDetails)')}`);
  const lines = (r) => label(r, ['as the engine has it'], {});
  assert.deepEqual(lines({ parameter_code: '00065', value: '4.18', unit_of_measure: 'ft' }), ['Water level: 4.18 ft']);
  assert.deepEqual(lines({ parameter_code: '00060', value: '320', unit_of_measure: 'ft^3/s' }), ['Water flow: 320 ft³/s']);
  for (const r of [{}, { value: 0.08, end_measure: 'x' }, { value: null, unit_of_measure: 'ft' }]) assert.deepEqual(lines(r), ['as the engine has it']);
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
  assert.match(m.PHONE_HELP_CSS, /body:has\(#loading-screen:not\(\.hidden\),\.corner-picker\.is-open,/);
  assert.match(m.PHONE_HELP_CSS, /html\[dir=rtl\] body\.mobile-shell #ga-close\{left:auto;right:12px\}/);
  assert.match(m.PRIVACY_CSS, /body\.mobile-shell #ga-links\{inset:65px auto auto;inset-inline:62px auto;/); // mirrors by itself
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
  const close = sideways(m.PHONE_HELP_CSS, '#ga-close'), privacy = sideways(m.PRIVACY_CSS, '#ga-links'), px = (rule, side) => Number(new RegExp(side + ':(\\d+)px').exec(rule)[1]);
  assert.ok(sheetTop - 22 >= 0, 'credit cut off at the top');
  assert.ok(px(close, 'top') + 44 <= sheetTop, 'Close lies on the panel');
  assert.ok(px(privacy, 'top') + 44 <= sheetTop, 'Privacy lies on the panel');
  assert.ok(px(privacy, 'right') >= px(close, 'right') + 91 && /left:auto/.test(close) && /left:auto/.test(privacy), 'both at the right, side by side: the credit is at the left');
  assert.match(m.SIDEWAYS_FIXES, /body\.mobile-shell:is\(\[data-mobile-sheet\],:has\([^)]*\)\) :is\(#top-center-actions,#corner-actions,#locale-picker,#gev-stories\)\{visibility:hidden!important\}/);
  // 12-31: with Layers or More open the notice stood at -50 to 16 px, its Undo button out of reach. Its button is 44px high and the frame 2px.
  const [, top, right, pad] = /\[data-mobile-sheet\] #toast\{inset:(\d+)px (\d+)px auto auto!important;transform:none!important;[^}]*padding-block:(\d+)px!important/.exec(m.SIDEWAYS_FIXES).map(Number);
  assert.ok(top >= 0 && top + 44 + 2 * pad + 2 <= sheetTop, 'the notice is cut off or lies on the panel');
  assert.ok(right >= px(close, 'right') + 91, 'the notice lies under Close');
  assert.match(m.SIDEWAYS_FIXES, /#toast\{[^}]*background:#0a0e14!important/, 'Contact and Privacy shine through the notice');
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

// 12-31: a Spanish visitor read Contact and Privacy. Through the real build step, so a lost language name or a link without the engine's mark shows here.
test('Contact and Privacy read in the visitor\'s language: every language file gets both words, and the engine is asked to put them up', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs'), d = mkdtempSync(join(tmpdir(), 'links-'));
  const languages = /\(([^)]+)\)/.exec(m.LANGUAGE_FILE.source)[1].split('|');
  assert.equal(languages.length, 13);
  assert.deepEqual(Object.keys(m.LINK_WORDS).sort(), [...languages].sort());
  try {
    mkdirSync(join(d, 'assets'));
    writeFileSync(join(d, 'index.html'), '<html><head></head><body></body></html>');
    languages.forEach((l, i) => writeFileSync(join(d, 'assets', l + '-AbCdEf12.js'), i % 2 ? 'let T="x",o={Open:"y",Close:T};' : 'let o={"Close the map":"y","Close":`x`};')); // both ways the build writes it
    rebrandDist(d);
    for (const l of languages) { const file = readdirSync(join(d, 'assets')).find((f) => f.startsWith(l + '-')), o = new Function(readFileSync(join(d, 'assets', file), 'utf8') + 'return o')(); assert.deepEqual([o.Contact, o.Privacy, o.Close], [...m.LINK_WORDS[l], 'x'], l); }
    const page = readFileSync(join(d, 'index.html'), 'utf8');
    for (const word of ['Contact', 'Privacy']) assert.match(page, new RegExp(`<div id="ga-links">.*<a [^>]* data-i18n>${word}</a>.*</div>`));
  } finally { rmSync(d, { recursive: true, force: true }); }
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

// Lighthouse, 12-23: Sources links told apart by colour only. 12-31: our 44 px language button stood out above the engine's 36 px Stories button and was taken out; the engine's own is 33x32.
test('Sources links are underlined and the language button keeps the engine\'s own size', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../../site/src/styles/terminal.css', import.meta.url), 'utf8'), /main td a, main dd a \{ text-decoration: underline/);
  for (const [name, css] of Object.entries(m)) if (typeof css === 'string') assert.doesNotMatch(css, /\.locale-picker-button/, name);
});

test('sideways: language menu opens downward, and the engine still has what the CSS points at', async () => {
  const { SIDEWAYS_FIXES } = await import('../../ops/deploy/rebrand-dist.mjs');
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(SIDEWAYS_FIXES, /\.corner-picker-popup\{top:[^}]*bottom:auto!important/);
  // below 768px the engine's menu is a fixed bottom sheet: "top:100%" there put it under the screen; above, it must end over the tab bar
  assert.match(SIDEWAYS_FIXES, /@media \(max-width:767\.98px\)\{\.corner-picker-popup\{bottom:64px!important/);
  assert.match(SIDEWAYS_FIXES, /@media \(min-width:768px\)\{\.corner-picker-popup\{[^}]*max-height:calc\(100dvh - 168px\)/);
  assert.doesNotMatch(SIDEWAYS_FIXES, /#hStories\{position/);
  assert.match(gev('src/ui/mobileShell.js'), /dataset\.mobileSheet/);
  const all = readdirSync(new URL('../../gev/src/', import.meta.url), { recursive: true }).filter((f) => /\.(js|vue)$/.test(f) && !f.includes('test')).map((f) => gev('src/' + f.replaceAll('\\', '/'))).join('\n');
  for (const name of ['corner-picker-popup', 'corner-picker-list', 'hStories', 'gev-stories']) assert.ok(all.includes(name), name);
});

test('the Stories header says our name in the built form, and Stories never covers the language menu', async () => {
  const { rebrand, SIDEWAYS_FIXES } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrand('[p(`GOD\'S EYE `),f(`b`,null,`VIEW`)],-1)'), '[p(`GOD\'S `),f(`b`,null,`ATLAS`)],-1)');
  // outside every media block, so portrait gets it too
  assert.ok(SIDEWAYS_FIXES.endsWith('}}body:has(.corner-picker.is-open) #hStories{visibility:hidden}'));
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
  const { readFileSync } = await import('node:fs');
  const built = readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8');
  assert.ok(built.includes('${READABLE_DIM}'), 'it reaches the page');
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
  const open = ({ href = 'https://live.godsatlas.com/?q=home#v=2&lat=51.5&lon=-0.1', nav = {}, framed = false, seconds = 0, zone = 'America/New_York' } = {}) => {
    const added = [], timers = [], onLoad = [], window = {};
    window.top = framed ? {} : window;
    const globe = { on: false }, loading = { classList: { contains: () => globe.on } };
    const document = { readyState: 'loading', referrer: 'https://news.example/a?who=me#x', getElementById: () => loading, createElement: () => ({}), head: { appendChild: (s) => added.push(s) } };
    const Intl = { DateTimeFormat: () => { if (zone === 'broken') throw new Error('no time zones'); return { resolvedOptions: () => ({ timeZone: zone }) }; } };
    new Function('window', 'document', 'navigator', 'location', 'addEventListener', 'setTimeout', 'Intl', VISITS_JS)(window, document, nav, new URL(href), (_, f) => onLoad.push(f), (f) => timers.push(f), Intl);
    assert.equal(added.length, 0, 'nothing before the page has loaded');
    onLoad.forEach((f) => f());
    for (let i = 0; i < seconds; i++) timers.shift()?.();
    const early = added.length; globe.on = true; timers.shift()?.();
    return { added, early, window, timers, calls: (window.dataLayer || []).map((a) => [...a]) };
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
  // 12-31: in Europe, or when unsure, nothing at all is loaded from Google, on the map and on the text pages
  for (const zone of ['Europe/London', 'Europe/Paris', 'Europe/Zurich', 'Europe/Oslo', 'Atlantic/Reykjavik', 'Atlantic/Canary', 'Atlantic/Azores', 'Atlantic/Madeira', 'Arctic/Longyearbyen', 'Asia/Nicosia', 'Asia/Famagusta', 'Africa/Ceuta',
    'America/Cayenne', 'America/Guadeloupe', 'America/Martinique', 'America/Marigot', 'Indian/Reunion', 'Indian/Mayotte', 'GB', 'CET', 'UTC', 'Etc/UTC', 'Etc/GMT-1', '', null, 'broken'])
    for (const href of ['https://live.godsatlas.com/', 'https://godsatlas.com/privacy/']) { const visit = open({ href, zone, seconds: 31 }); assert.deepEqual([visit.added.length, visit.window.dataLayer], [0, undefined], `${zone} ${href}`); }
  for (const zone of ['America/Los_Angeles', 'America/Sao_Paulo', 'Asia/Tokyo', 'Asia/Kolkata', 'Asia/Calcutta', 'Africa/Cairo', 'Australia/Sydney', 'Pacific/Auckland', 'Indian/Maldives']) assert.equal(open({ zone }).added.length, 1, zone);
  // Google that never calls back is switched off by our own timer, counted from when its script is there
  const silent = open(); assert.equal(silent.timers.length, 0);
  silent.added[0].onload(); assert.equal(silent.window['ga-disable-G-JHTDLK1698'], undefined, 'time for the one count');
  silent.timers.shift()(); assert.equal(silent.window['ga-disable-G-JHTDLK1698'], true);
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
  assert.equal(readFileSync(join(d, 'index.html'), 'utf8').split('<i id="ga-above" data-world-overlay-occluder></i></body>').length, 2, 'the strip that keeps labels off the hidden top of the map, once');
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
    new Function('document', 'Cesium', 'location', 'sessionStorage', 'addEventListener', 'globalThis', 'setInterval', PHONE_HELP_JS)(document, Cesium, { search: '' }, { setItem() {} }, () => {}, {}, () => {});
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

test('on a phone a tapped thing is not hidden behind its own card: the map slides up until the thing is in the middle of what still shows, and only that lifts it', () => {
  const [, sheet, rule, moved] = LAYER_CHECK_CSS.match(/(body\.mobile-shell\[data-mobile-sheet\])\{--ga-slide:([^{};]+);animation:ga-wait \.1s\}@keyframes ga-wait\{from,to\{--ga-slide:0px\}\}\1 :is\(([^)]*)\)\{translate:0 calc\(-1\*var\(--ga-slide\)\)\}/);
  // the rule itself, worked out: screen height, what the card covers, where the tapped thing stands on the map
  const slide = (high, cover, tapped) => new Function('clamp', 'return ' + rule.replace(/var\(--ga-tapped,(\d+)dvh\)/, (_, n) => tapped ?? high * n / 100).replaceAll('var(--mobile-sheet-cover,0px)', cover).replaceAll('100dvh', high).replaceAll('0px', '0'))((a, b, c) => Math.max(a, Math.min(b, c)));
  assert.deepEqual([slide(844, 463), slide(390, 245), slide(844, 463, 422)], [231.5, 122.5, 231.5], 'nothing tapped, or a thing the engine flew to the middle: half of what the card covers');
  for (const [high, cover, buttons] of [[844, 463, 140], [390, 245, 48]]) for (let y = buttons; y <= high; y += 5) {
    const up = slide(high, cover, y), at = y - up;
    assert.ok(up >= 0 && up <= cover, 'never down, never past the lower edge of the map');
    assert.ok(at >= Math.min(y, (high - cover) / 2) && (at <= (high - cover) / 2 || up === cover), `a thing at ${y} of ${high} ends at ${at}: pushed under the buttons, or left under the card`);
  }
  assert.ok(sheet, 'every panel: under Layers and More one saw black sky and the top edge of the globe (01-01)');
  // the engine's own lift of a followed thing, as built, must be off for every sheet height, or it is lifted twice
  const lift = new Function('A', 'e', 'document', rebrand('{return e>0&&e<=A?e/2:0}').slice(1, -1));
  const on = (mobileSheet) => ({ body: { dataset: { mobileSheet } } });
  for (const cover of [0, 0.3, 0.55, 0.75, 0.9]) {
    for (const sheet of ['context', 'layers', 'more']) assert.equal(lift(0.75, cover, on(sheet)), 0);
    assert.equal(lift(0.75, cover, on()), cover > 0 && cover <= 0.75 ? cover / 2 : 0, 'the engine keeps its own lift where the map does not slide');
  }
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  // the engine draws the map in one box and the labels in another beside it: both must move, or a label leaves its bus
  const labels = gev('src/overlays/worldOverlay.js').match(/const ROOT_ID = '([\w-]+)'/)[1], map = gev('src/app/scene.js').match(/getElementById\('(\w+)'\)/)[1];
  assert.deepEqual(moved.split(',').sort(), ['#' + map, '#' + labels].sort());
  assert.match(gev('src/ui/followAboveSheet.js'), /return cover > 0 && cover <= MAX_COVER \? cover \/ 2 : 0;/);
  assert.match(gev('src/ui/mobileShell.js'), /writeVar\('--mobile-sheet-cover', `\$\{Math\.round\(cover\)\}px`\)/);
});

test('the slide follows only the thing whose card is open, in the same frame', async () => {
  // the engine's pieces, as built: the start of every frame of labels, the place of one of them, and the store of the open card
  const world = new Function('document', 'hh', rebrand('let tu=1,cd={},_u,yu,Dme=(e,p,s)=>s.seen;function lp(v){return{value:v}}const store=hh(`gev-entity-card`,()=>{let e=lp(null),t=lp(null);return t});function start(){cd.candidateCount=0,cd.projectedCount=0,cd.selectedCount=0}function place(i,e){if(i.projectionStamp=tu,e.safeTopRatio>0)return null;if(!Dme(e,i.position,i.screen,_u,yu))return null;}return{store,frame:(all)=>{start();for(const i of all)place(i,i.entry)}}'));
  const css = {}, writes = [], shell = new Set(['mobile-shell']); let player = false;
  const { frame, store } = world({ querySelector: (q) => (q === '.radio-stations__now' && player !== null ? { checkVisibility: () => player } : null), body: { classList: { contains: (c) => shell.has(c) }, style: { setProperty: (k, v) => { css[k] = v; writes.push(v); }, removeProperty: (k) => { delete css[k]; writes.push(null); } } } }, (name, setup) => setup());
  const at = async (...all) => { frame(all); await null; return css['--ga-tapped']; };
  const thing = (source, id, y, more = { selected: true }, seen = y >= 0 && y <= 844) => ({ key: source + '\0' + id, screen: { y, seen }, entry: { source, ...more } });
  const open = (layerId, id) => { store.value = layerId ? { layerId, identity: { layerId, id } } : null; };
  const centre = thing('dams', '7', 422, {}), plane = thing('tracked', 'flights:4cad12', 430, { tracked: true });
  try {
    // a station chosen earlier, its panel closed; then a thing whose label is not marked: on the screen, far above, far below, and behind the Earth
    for (const station of [thing('radio', 'selected:nrj', 90.4), thing('radio', 'selected:nrj', -361), thing('radio', 'selected:nrj', 12663), thing('radio', 'selected:nrj', 90, undefined, false)]) for (const p of [false, true]) {
      player = p; open('local-datacenters', 'dataverge'); assert.equal(await at(station, centre), undefined, 'a data centre, with a station at ' + station.screen.y);
      open('air-quality', '90'); assert.equal(await at(centre, station), undefined, 'an air quality station');
      open('flights', '4cad12'); assert.equal(await at(station, plane), '430px', 'a plane'); assert.equal(await at(plane, station), '430px', 'in any order');
    }
    open(null); player = null; assert.equal(await at(thing('radio', 'selected:nrj', 90), plane), undefined, 'nothing selected, no player in the panel');
    player = false; assert.equal(await at(thing('radio', 'selected:nrj', 90)), undefined, 'the player hidden');
    player = true; assert.equal(await at(thing('radio', 'selected:nrj', 90.4)), '90px', 'the station playing in the open panel');
    writes.length = 0; await at(thing('radio', 'selected:nrj', 90)); assert.deepEqual(writes, [], 'nothing written while nothing moves');
    for (const away of [-361, 12663]) assert.equal(await at(thing('radio', 'selected:nrj', away)), undefined, 'a station far off the screen');
    assert.equal(await at(plane, thing('radio', 'selected:nrj', 288)), '288px', 'the player showing: the station, not a plane followed earlier');
    assert.equal(await at(thing('radio', 'bbc', 500, {}), thing('radio', 'selected:nrj', 288)), '288px', 'the chosen station, not one beside it');
    open('cctv', 'tfl-1'); assert.equal(await at(thing('cctv-projection', 'tfl-1', 410), thing('radio', 'selected:nrj', 288)), '410px', 'a camera: its label has no prefix of its own'); open(null);
    // the two names as the engine writes them, read on the built map 01-01
    for (const [layer, id, source, label] of [['earthquakes', 'us7000u9qv', 'earthquake-card', 'earthquake-card:us7000u9qv'], ['news', 'news-report:gdelt-13', 'news', 'selected-report:gdelt-13'], ['local-firms', 'firms:10.6:20.0:17:N21', 'firms', 'selected-fire:firms:10.6:20.0:17:N21'],
      ['ais-live-vessels', '244370000', 'ais-live-vessels', 'vessel:244370000'], ['bikeshare', 'nyc:39f7', 'bikeshare-selected', 'nyc:39f7'], ['s2-ghostmaps', 'cip:4d456218', 's2-ghostmaps', 'ghostmaps-card:cip:626']]) {
      open(layer, id); assert.equal(await at(thing(source, label, 700), thing('radio', 'selected:nrj', 90)), '700px', layer);
    }
    // a dam, a data centre and an air quality station: no label of their own, so the place on their card
    globalThis.Cesium = { Cartesian3: { fromDegrees: (lon, lat) => [lon, lat] }, SceneTransforms: { worldToWindowCoordinates: (scene, [lon, lat]) => (scene === 'scene' && lon === 7 && lat > 0 ? { y: lat * 10.04 } : lat < 0 ? { y: -5 } : undefined) } }; globalThis.__godsEyeView = { viewer: { scene: 'scene' } };
    const onCard = async (layerId, lat, ...labels) => { store.value = { layerId, identity: { layerId, id: 'x' }, lat, lon: 7 }; return at(...labels); };
    for (const layer of ['air-quality', 'local-datacenters', 'local-dams']) { assert.equal(await onCard(layer, 66), '663px', layer); for (const away of [-10, 0]) assert.equal(await onCard(layer, away), undefined, 'above the screen or behind the Earth'); }
    for (const layer of ['flights', 'local-firms', 'local-adsb', 'place', 'air-quality-field']) assert.equal(await onCard(layer, 66), undefined, layer + ': the map would swim while the camera flies');
    assert.equal(await onCard('local-dams', 66, thing('dams', 'dam:x', 300)), '300px', 'its own label first'); open(null); assert.equal(await at(), undefined);
    delete globalThis.Cesium; assert.equal(await onCard('local-dams', 66), undefined);
    open('flights', '4cad12'); assert.equal(await at(thing('tracked', 'flights:994cad12', 300, { tracked: true })), undefined, 'an id that only ends the same');
    await at(plane); assert.equal(await at(), undefined, 'let go');
    shell.clear(); assert.equal(await at(plane), undefined, 'a desktop is left alone');
  } finally { delete globalThis.gaSpots; delete globalThis.gaOpenCard; delete globalThis.Cesium; delete globalThis.__godsEyeView; }
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('overlays/worldOverlay.js'), /if \(!overlayHasPaintWork\(timestamp\)\) \{\s+resetFrameDiagnostics\(\);[\s\S]+resetFrameDiagnostics\(\);[\s\S]+collectFrameCandidates\(/, 'once in every frame, before the places, also in a frame without labels');
  assert.match(gev('overlays/worldOverlay.js'), /record\.projectionStamp = _frameStamp;/);
  assert.match(gev('ui/stores/entityCard.js'), /const shell = shallowRef\(null\);\s+\/\*\* The card model from `describeEntity`, or null\. \*\/\s+const card = shallowRef\(null\);/);
  assert.match(gev('ui/views/panels/RadioStations.vue'), /<div v-if="selected" class="radio-stations__now">/);
});

test('with a card open no label is lost: never under Close or Privacy, and beside or under its thing, not off the top', async () => {
  const { PHONE_HELP_JS, PRIVACY_LINK } = await import('../../ops/deploy/rebrand-dist.mjs');
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  // the engine keeps labels off anything with this mark
  const made = [], document = { addEventListener() {}, body: { appendChild: (e) => made.push(e) }, createElement: () => ({ dataset: {}, addEventListener() {} }) };
  new Function('location', 'document', 'sessionStorage', 'Cesium', 'setInterval', PHONE_HELP_JS)({ search: '' }, document, { setItem() {} }, {}, () => {});
  assert.ok('worldOverlayOccluder' in made.find((e) => e.id === 'ga-close').dataset);
  const close = made.find((e) => e.id === 'ga-close'); assert.deepEqual([close.textContent, close.ariaLabel], ['\u2715', 'Close'], 'a round X with a spoken name: no word over the map, none to translate');
  assert.match(PRIVACY_LINK, / data-world-overlay-occluder /);
  assert.match((await import('../../ops/deploy/rebrand-dist.mjs')).ABOUT_LINK, / data-world-overlay-occluder /);
  // the engine's choice of sides, as built
  const sides = new Function('t', 'c', 'r', 'l', 'p', 'a', 'document', rebrand('return (function({anchorX:e,viewportHeight:a,gap:o=12,verticalOnly:p=!1},h=[]){let g=t-c-r>=4?`above`:`below`,_=p?V:Q,v=_[l]||_[g],y=1;return v})({viewportHeight:a,verticalOnly:p})').replace('_=p?V:Q', '_=p?{above:["above","below"]}:{}'));
  const at = (height, mobileSheet) => sides(300, 10, 100, 'auto', true, height, { body: { dataset: { mobileSheet } } });
  assert.deepEqual(at(390, 'context'), ['right', 'left']);
  assert.deepEqual([at(390, undefined), at(390, 'layers'), at(844, 'context')], Array(3).fill(['above', 'below']), 'everywhere else the engine decides');
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  // upright: the strip of map that slid above the screen carries the same mark, as high as the slide (12-31: a news card without its headline)
  assert.match(m.NO_LABELS_ABOVE, /^<i id="ga-above" data-world-overlay-occluder><\/i>$/);
  assert.ok(LAYER_CHECK_CSS.includes(`#ga-above{display:none}body.mobile-shell[data-mobile-sheet] #ga-above{display:block;position:fixed;inset:auto 0 100%;height:var(--ga-slide)}@media (max-height:500px){body.mobile-shell[data-mobile-sheet]:not([data-mobile-sheet="context"]){--ga-slide:0px}#ga-above{width:0}}`), 'just the hidden strip, only while the map is slid, without width sideways (the card would vanish); no z-index: a mark above the labels is only a preference');
  assert.match(gev('src/overlays/worldOverlay.js'), /return elementStackLevel\(element\) > HOST_TOP_Z_INDEX;[\s\S]+!occluderStacksAboveHost\(element\),[\s\S]+overlayRectIntersectsAnyHard\(placement\.rect, _uiOcclusionRects\)/, 'the engine still refuses such a place outright');
  assert.match(gev('src/overlays/worldOverlay.js'), /_resizeObserver\.observe\(element\);[\s\S]+if \(!rect \|\| rect\.width <= 0/, 'it watches the size of a strip without width, and bars nothing with it');
  assert.match(m.PHONE_HELP_CSS, /^#ga-close\{[^}]*min-height:44px;width:44px;padding:0;/);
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
  new Function('location', 'document', 'sessionStorage', 'setTimeout', 'globalThis', 'Cesium', 'setInterval', PHONE_HELP_JS)({ search: '' }, document, { setItem() {} }, (f) => f(), {}, {}, () => {});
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

test('air quality switched on from far out says zoom in, not Worldwide over a globe with one dot; off or closer the row is the engine\'s', () => {
  const built = '{source:Ne(),lastUpdate:A,loading:j&&Le()&&!z().some(e=>ae(e).settled)}'; // as built in the map of 12-31
  const row = (code, km, on = true, says = 'OpenAQ · Worldwide') => { globalThis.__godsEyeView = km && { viewer: { camera: { positionCartographic: { height: km * 1000 } } } }; try { return new Function('Ne', 'A', 'j', 'Le', 'z', 'ae', 'return ' + code)(() => says, 0, on, () => false, () => []).source; } finally { delete globalThis.__godsEyeView; } };
  assert.equal(row(built, 23000), 'OpenAQ · Worldwide'); // the engine's fault
  assert.equal(row(rebrand(built), 23000), 'OpenAQ · Coverage limited — zoom in');
  assert.equal(row(rebrand(built), 300), 'OpenAQ · Worldwide');
  assert.equal(row(rebrand(built), 2900), 'OpenAQ · Worldwide');
  assert.equal(row(rebrand(built), 3100), 'OpenAQ · Coverage limited — zoom in');
  assert.equal(row(rebrand(built), null), 'OpenAQ · Worldwide'); // before the map is up
  assert.equal(row(rebrand(built), 23000, true, 'National'), 'National');
  assert.equal(row(rebrand(built), 23000, false), 'OpenAQ · Worldwide'); // off: nothing to zoom in to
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
  // one flowing row, so a longer word in another language pushes its neighbour on instead of lying under it, beside the language button also in Arabic (it lay on the map credit there); no place of its own for either link
  assert.match(m.PRIVACY_CSS, /#ga-links\{position:fixed;inset-inline-end:196px;[^}]*display:flex;[^}]*gap:16px\}/);
  assert.match(m.PRIVACY_CSS, /body\.mobile-shell #ga-links\{[^}]*flex-direction:column;align-items:flex-start;gap:2px;/); // one above the other, beside Close
  assert.match(m.PRIVACY_CSS, /#ga-links a\{[^}]*white-space:nowrap\}/);
  assert.match(m.PRIVACY_CSS, /body\.mobile-shell #ga-links a\{padding:14px 10px\}/); // 16 px of words and 28 of room: a finger's 44
  for (const [, rule] of (m.PRIVACY_CSS + m.ABOUT_CSS).matchAll(/#ga-(?:privacy|about|links a)[^{},]*\{([^}]*)\}/g)) assert.doesNotMatch(rule, /position|inset|left|right|top:/);
});

test('the ship bridge view keeps the map credit on the bottom edge, off the ship name and details', async () => {
  const { PHONE_BRIDGE } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(/cockpit-bridge #gev-credits\{([^}]*)\}/.exec(PHONE_BRIDGE)[1], 'bottom:max(6px,env(safe-area-inset-bottom))!important;max-width:calc(100vw - 3rem)!important'); // 01-01: the engine's own width there is less than nothing on a phone, its words lay on top of each other
});

test('a card map keeps the engine height; only a satellite one, whose credit the engine cuts off, takes the full width, and so does the bar of a docked camera', () => {
  assert.doesNotMatch(LAYER_CHECK_CSS, /(entity-hero|close-up-map)[^{}]*\{[^}]*height:/);
  assert.doesNotMatch(LAYER_CHECK_CSS, /:has\([^)]*\.close-up-map\)/);
  assert.match(LAYER_CHECK_CSS, /#entity-card:has\(\.close-up-map__credit--imagery,\.entity-hero--docked\)>:is\(\.entity-hero,\.entity-card__head\)\{grid-column:1\/-1!important\}/);
  assert.match(LAYER_CHECK_CSS, /\.close-up-map__credit--imagery\{white-space:normal!important\}/);
});

test('the engine still names the More panel and still cuts off the satellite credit; gone upstream = delete or fix ours the same day', () => {
  const engine = (p) => readFileSync(new URL('../../gev/src/ui/' + p, import.meta.url), 'utf8');
  assert.match(engine('mobileShell.js'), /sheet: 'more', label: msg\('More'\)/);
  assert.match(engine('views/panels/CloseUpMap.vue'), /\.close-up-map__credit--imagery \{[^}]*white-space: nowrap;/);
  // a docked camera's bar and the camera card's X that our Close presses
  assert.match(engine('styles/mobile-shell.css'), /#entity-card > \.entity-hero \{\s*grid-column: 1;/);
  assert.match(engine('views/panels/EntityPreview.vue'), /class="entity-hero entity-hero--docked"/);
  assert.match(engine('views/panels/EntityCard.vue'), /id="entity-card"[^>]*:data-layer="card\.layerId"[\s\S]*class="entity-card__close"/);
});

test('the click that ends a finger tap on the map presses nothing the tap has just brought up; every other click works', async () => {
  const { PHONE_HELP_JS } = await import('../../ops/deploy/rebrand-dist.mjs');
  const on = {}, within = (...sel) => ({ closest: (q) => q.split(',').some((x) => sel.includes(x)) });
  new Function('Cesium', 'document', 'addEventListener', 'globalThis', 'setInterval', PHONE_HELP_JS)({}, { body: { appendChild() {} }, createElement: () => ({ dataset: {}, addEventListener() {} }), addEventListener(type, act, capture) { if (capture === true) on[type] = act; } }, () => {}, {}, () => {});
  const press = ({ down, up = 20, click, after = 0, pointerType = 'touch', isTrusted = true }) => {
    let stopped = 0; on.pointerdown({ target: down, pointerType, timeStamp: 1000 }); if (up) on.pointerup({ target: down, timeStamp: 1000 + up });
    on.click({ target: click, isTrusted, detail: 0, timeStamp: 1000 + up + after, preventDefault() { stopped++; }, stopImmediatePropagation() { stopped++; } });
    return stopped === 2;
  };
  const map = within('#cesiumContainer'), link = within('.gev-credits-expand');
  assert.equal(press({ down: map, click: link }), true, 'Data attribution, Close or the backdrop, just come up under the finger');
  assert.equal(press({ down: map, click: map }), false, 'the map keeps its own click');
  assert.equal(press({ down: link, click: link }), false, 'a tap of its own on the link');
  assert.equal(press({ down: map, click: link, after: 2000 }), false, 'a key press later on');
  assert.equal(press({ down: map, click: link, isTrusted: false }), false, 'a click made by a script');
  assert.equal(press({ down: map, click: link, pointerType: 'mouse' }), false, 'a mouse');
  assert.equal(press({ down: map, up: 0, click: link }), false, 'a drag the browser took over');
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('ui/credits/CreditsView.vue'), /if \(event\?\.detail > 0\) \{/); // gone upstream = look whether ours is still needed
});

test('on a phone a tap on the Source card of a story opens the article while the panel is open; a tap beside it still closes the panel', async () => {
  const { PHONE_HELP_JS } = await import('../../ops/deploy/rebrand-dist.mjs');
  const on = {}, done = [], card = (entryId) => ({ entryId, x: 80, y: 446, w: 236, h: 89, entry: { activate: () => done.push(entryId) } });
  const page = { gaCards: () => [card('selected-report:1')] };
  // the map and its cards are slid up by 231 px while the panel is open
  const document = { body: { appendChild() {} }, getElementById: (id) => (id === 'world-overlay-root' ? { getBoundingClientRect: () => ({ top: -231 }) } : null), createElement: () => ({ dataset: {}, addEventListener() {} }), addEventListener(type, act, capture) { if (capture === true) on[type] = act; } };
  new Function('Cesium', 'document', 'addEventListener', 'globalThis', 'setInterval', PHONE_HELP_JS)({}, document, () => {}, page, () => {});
  const tap = (clientX, clientY, id = 'mobile-sheet-backdrop', isTrusted = true, from) => { let kept = true; const target = { id, closest: () => null };
    on.pointerdown({ target: from || target, pointerType: 'touch', timeStamp: 1000 }); on.pointerup({ target, timeStamp: 1020 });
    on.click({ target, clientX, clientY, isTrusted, timeStamp: 1021, preventDefault() {}, stopImmediatePropagation() { kept = false; } }); return kept; };
  assert.equal(tap(150, 277), false); assert.deepEqual(done, ['selected-report:1']);
  assert.deepEqual([tap(40, 300), tap(330, 277), tap(150, 200), tap(150, 500), tap(150, 277, 'other'), tap(150, 277, 'mobile-sheet-backdrop', false)], [true, true, true, true, true, true], 'beside the card on any side, where it would be without the slide, another button, a script');
  tap(150, 277, 'mobile-sheet-backdrop', true, { closest: () => true }); assert.equal(done.length, 1, 'the click that ends the tap which brought the panel up opens nothing');
  page.gaCards = () => [{ ...card('ghostmaps-card:2'), entry: { activate: null } }]; assert.equal(tap(150, 277), true, 'a strike without a source link: the tap closes the panel, as the engine does');
  page.gaCards = () => [card('ghostmaps-card:1')]; assert.equal(tap(150, 277), false, 'a strike card opens its source too'); assert.equal(done.pop(), 'ghostmaps-card:1');
  page.gaCards = () => [card('quake:1')]; assert.equal(tap(150, 277), true, 'other cards carry no link');
  delete page.gaCards; assert.equal(tap(150, 277), true);
  assert.equal(done.length, 1);
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('layers/ghostMaps/index.js'), /id: `ghostmaps-card:[\s\S]{0,700}card\.activate = \(\) => \{\s*openExternal\(link\);/);
  assert.match(gev('layers/news/index.js'), /id: `selected-report:\$\{report\.id\}`,[\s\S]{0,1500}activate: \(\) => \{\s*openUrl\(report\.url\);/);
  assert.match(gev('ui/mobileShell.js'), /target\?\.id === 'mobile-sheet-backdrop'/); // gone upstream = look whether ours is still needed
});

test('a tapped group of air quality dots comes apart; when flying would not bring the map closer its highest station opens', () => {
  // groupRect and groupTarget as built (12-31)
  const built = 'function M(e){let{west:t,east:n,south:r,north:i}=J(e),a=Math.max(.15,(n-t)*.2),o=Math.max(.15,(i-r)*.2);return{west:t-a,south:r-o,east:n+a,north:i+o}}'
    + 'function T(e,t){let n=J(e),i=1e4,a=M(e),o=!t||P(a)<P(t)&&a.north-a.south<t.north-t.south;if(i>100&&o)return{rect:a};return{station:1}}return T';
  const target = (code) => new Function('J', 'P', code)((m) => m, (r) => r.east - r.west);
  const group = { west: 0, east: 0.02, south: 51, north: 51.02 }, view = (w, h) => ({ west: 0, east: w, south: 51, north: 51 + h });
  const engine = target(built), ours = target(rebrand(built)), phone = view(0.3201, 0.7);
  assert.ok(engine(group, phone).rect, 'the engine flies to where the phone already is, for ever');
  const flown = ours(group, phone).rect;
  assert.ok(flown && flown.east - flown.west < 0.32 / 2, 'a real step closer');
  assert.ok(flown.north - flown.south >= 0.1, 'never so low that a mountain is in the way');
  assert.deepEqual(ours(group, view(0.1201, 0.3)), { station: 1 }, 'there already: its card, not the same flight again');
  assert.deepEqual(ours(group, view(0.3, 0.1201)), { station: 1 }, 'the same on a wide screen');
  assert.ok(ours(group, null).rect);
});

test('a small country is shown round itself, not round the middle of its sea; a larger one keeps the engine view', () => {
  const built = 'function V(e,t,n,r=[]){if(Array.isArray(r)&&(r.includes(`country`)||r.includes(`continent`)||r.includes(`macro_region`)||r.includes(`maritime_basin`)))return e;return`gate`}return V';
  const view = (code, [lat, lng, s, w, n, e], types = ['country']) => new Function(code)()({ southwest: { lat: s, lng: w }, northeast: { lat: n, lng: e } }, lat, lng, types), ours = rebrand(built);
  const middle = (b) => [(b.southwest.lat + b.northeast.lat) / 2, (b.southwest.lng + b.northeast.lng) / 2], high = (b) => (b.northeast.lat - b.southwest.lat) * 111;
  const monaco = [43.732, 7.428, 43.516, 7.409, 43.752, 7.530], singapore = [1.357, 103.819, 1.13, 103.60, 1.51, 104.60];
  assert.ok((monaco[0] - middle(view(built, monaco))[0]) * 111 > 8, 'the engine: kilometres out at sea');
  for (const c of [monaco, singapore]) { const b = view(ours, c); middle(b).forEach((v, k) => assert.ok(Math.abs(v - c[k]) < 1e-9)); assert.ok(b.southwest.lat >= c[2] - 1e-9 && b.northeast.lat <= c[4] + 1e-9 && b.southwest.lng >= c[3] - 1e-9 && b.northeast.lng <= c[5] + 1e-9, 'never beyond the old box'); }
  assert.ok(high(view(ours, monaco)) > 2 && high(view(ours, monaco)) < 6);
  const malta = [35.931, 14.395, 35.6, 13.9, 36.3, 14.9], chile = [-31.7, -71.3, -56, -110, -17, -66], fiji = [-17.8, 178, -19, 177, -16, -178];
  // too large to cut (its capital went under the top edge, review 01-01); a little off the middle; the place outside its own box
  const brunei = [4.9, 114.93, 4.0, 114.0, 5.2, 115.36], little = [43.732, 7.428, 43.63, 7.33, 43.80, 7.53], outside = [43.9, 7.428, 43.516, 7.409, 43.752, 7.530];
  for (const c of [malta, chile, fiji, brunei, little, outside]) assert.deepEqual(view(ours, c), view(built, c)); // the first three: in the middle already; large; across the date line
  assert.equal(view(ours, monaco, ['locality']), 'gate'); assert.deepEqual(view(ours, monaco, ['continent']), view(built, monaco, ['continent']));
  assert.match(readFileSync(new URL('../../gev/src/locations.js', import.meta.url), 'utf8'), /export function placeFramingViewport\([\s\S]{0,120}types = \[\],\s*\) \{\s*if \(\s*Array\.isArray\(types\) &&\s*\(types\.includes\('country'\)/); // gone upstream = look whether ours is still needed
});

test('a ride on the Space Station is the Space Station: the view from Nauka stays first, its card is ISS (ZARYA), not Nauka with a Russian flag', async () => {
  // the engine's own module, its one list written as the build writes it
  const source = readFileSync(new URL('../../gev/src/layers/satellites/issMounts.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '')
    .replace(/const entries = (\{[^}]*\})/, (all, list) => 'const entries = ' + list.replace(/\s+/g, '').replace(',}', '}'));
  const first = { naukaName: 'ISS (NAUKA)', zaryaName: 'ISS (ZARYA)', poiskName: 'POISK', dockedName: 'SOYUZ-MS 29', naukaNorad: 49044, zaryaNorad: 25544, poiskNorad: 36086, dockedNorad: 1 };
  const views = (code) => new Function('msg', 'hypot3', code + ';return issMountViews')((s) => s, Math.hypot)(first).map((v) => [v.key, v.label, v.noradId]);
  const engine = views(source), ours = views(rebrand(source));
  assert.deepEqual(engine[0], ['nauka', 'NAUKA', 49044], 'the engine opens on another entry now: look whether ours is still needed');
  assert.deepEqual(ours, [['nauka', 'NAUKA', 25544], ...engine.slice(1)]);
  const { SIDEWAYS_FIXES } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.ok(SIDEWAYS_FIXES.includes('.cockpit-orbital-title{flex-wrap:wrap}'), 'sideways the word Multinational cut the name to ISS (Z...');
});
test('ISS, space station and Enter lead to the station, not to a place of that name; every other word keeps the engine order', () => {
  // the engine's own function, as built on 12-31 (omnibarRows.js withEntities)
  const built = 'let CB=/^[a-z]{2,3}\\d{1,4}$/i,Ry=(s)=>s.toLowerCase(),rIe=(s)=>s===`Ramstein Air Base`;const n=(e)=>e.title;function u(e,t,r){if(!r||t.length<2||t.startsWith(`>`))return e;let i=CB.test(t.replace(/\\s+/g,``)),a=r(t.replace(/\\s+/g,i?``:` `),{limit:i?5:3}).map(e=>{var r;let i=n(e),a=((r=e.identity)==null?void 0:r.layerId)===`military-installations`,o=i.toLowerCase()===t.toLowerCase()||a&&Ry(i)===Ry(t);return{key:`entity:${e.key}`,kind:`entity`,icon:e.icon,identity:e.identity,exact:o,label:i,hint:e.layerName}}).map(e=>i&&!e.exact?{...e,loose:!0}:e);if(!a.length)return e;let o=e.findIndex(e=>e.kind===`place`),s=a.filter(e=>e.exact),c=s.filter(e=>{var t;return((t=e.identity)==null?void 0:t.layerId)===`military-installations`&&rIe(e.label)}),l=i?a:o===-1?s:c,u=[...i||o===-1?[]:s.filter(e=>!l.includes(e)),...a.filter(e=>!l.includes(e)&&!s.includes(e))],d=e.findIndex(e=>e.kind===`ask`),f=o===-1?d===-1?e.length:d:o+1;return[...l,...e.slice(0,f),...u,...e.slice(f)]}return u';
  const sky = [['ISS (ZARYA)', 'satellites'], ['ISS (NAUKA)', 'satellites'], ['METEOR', 'satellites'], ['Ramstein Air Base', 'military-installations']].map(([title, layerId]) => ({ key: title, title, identity: { layerId } }));
  const order = (code, line, loaded = sky) => new Function(code)()([{ kind: 'place', place: line, label: 'Go to ' + line }, { kind: 'ask', label: 'ask' }], line, (q, { limit }) => loaded.filter((s) => s.title.toLowerCase().includes(q.toLowerCase())).slice(0, limit)).map((r) => r.label);
  assert.equal(order(built, 'ISS')[0], 'Go to ISS'); // the engine's fault
  const ours = rebrand(built);
  for (const line of ['ISS', 'iss', 'ISS (ZARYA)', 'iss zarya', 'space station', 'the space station', 'International Space Station']) assert.deepEqual(order(ours, line), ['ISS (ZARYA)', 'Go to ' + line, 'ask'], line);
  for (const line of ['zarya', 'ISS (NAUKA)', 'meteor', 'Ramstein Air Base', 'issy', 'space stations of the world', 'Copenhagen']) assert.deepEqual(order(ours, line), order(built, line), line);
  assert.deepEqual([order(ours, 'ISS', []), order(ours, 'zarya', [])], [['ISS', 'Go to ISS', 'ask'], ['Go to zarya', 'ask']], 'no satellites loaded: a row that loads them');
});

test('Directions from the search opens its form, and on a phone the tap on the map sets the point instead of closing the form', () => {
  // the engine's rule for the layer switched on with no route to hold it, as built
  const built = 'let t=f.liveRun(`directions`);e.enabled&&(!t||A(t))&&(h().catch(()=>{}),e.origin===`voice`&&(o==null||o()))';
  const opens = (code, origin, run = null) => { let n = 0; new Function('e', 'f', 'h', 'o', 'A', code)({ enabled: true, origin }, { liveRun: () => run }, async () => {}, () => { n++; }, (r) => !!r.area); return n; };
  assert.equal(opens(built, 'user'), 0); // the engine's fault
  assert.deepEqual(['user', 'voice', 'share-restore', 'programmatic', undefined].map((origin) => opens(rebrand(built), origin)), [1, 1, 0, 0, 0]);
  assert.equal(opens(rebrand(built), 'user', {}), 0, 'a route being made must not reopen the form');
  assert.equal(opens(rebrand(built), 'user', { area: 1 }), 1, 'an area on the map is not a route');
  // only while a pick waits, only over the form's own sheet; the click that ends the last tap never reaches the cover (ga-map-tap)
  assert.match(LAYER_CHECK_CSS, /^body\.mobile-shell\[data-mobile-sheet="context"\]:has\(\[data-place-picking\]\) #mobile-sheet-backdrop\{visibility:hidden\}/);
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

test('the map says SIMULATED as long as made-up cars are drawn, not for 1.5 s; live traffic, no cars and the layer off are the engine\'s own', async () => {
  // the engine's chip, as built
  const built = 'function X(){return{busy:!1,visible:!1,confirmationUntil:0,label:"",progressText:""}}function chip(e,{enabled:t=!1,stats:n={},forceShow:r=!1}={},i=0){let a=e||X(),o=Number.isFinite(i)?i:0;if(!t)return X();let s=Number.isFinite(n.phaseProgressPct),c=s?Math.max(0,Math.min(100,Math.round(n.phaseProgressPct))):n.loading?1:100,l=n.loading===!0||n.worldJumping===!0||s&&(c<100||(n.prewarmQueueDepth??0)>0),u=String(n.phaseLabel||n.loadingLabel||"").trim();if(l)return{busy:!0,visible:!0,confirmationUntil:0,label:u,progressText:"..."};let d=(a.confirmationUntil>o?a.confirmationUntil:0)||(a.busy||r?o+1500:0),f=d>o&&c>=100&&!!u;return{busy:!1,visible:f,confirmationUntil:f?d:0,label:f?u:"",progressText:""}}';
  const later = (code, stats, enabled = true) => { const chip = new Function(code + ';return chip')(); let s = chip(null, { enabled, stats: { ...stats, loading: true } }, 0); for (const at of [100, 1700, 9000]) s = chip(s, { enabled, stats }, at); return [s.visible, s.label]; };
  const sim = { mode: 'sim', count: 700, loadingLabel: 'SIMULATED' }, ours = rebrand(built);
  assert.deepEqual(later(built, sim), [false, '']); // the engine's fault
  assert.deepEqual(later(ours, sim), [true, 'SIMULATED']);
  for (const [stats, on] of [[{ ...sim, mode: 'live' }, true], [{ ...sim, count: 0 }, true], [sim, false]]) assert.deepEqual(later(ours, stats, on), [false, '']);
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('loadingFeedback.js'), /confirmationUntil > now && progressPct >= 100 && Boolean\(label\)/);
  assert.match(gev('layers/traffic/model.js'), /const mode = liveMode \? 'live' : 'sim';/);
  // on a phone that line stands below Close, also when Close is wider in another language
  const { PHONE_HELP_CSS } = await import('../../ops/deploy/rebrand-dist.mjs'), px = (re, css) => Number(re.exec(css)[1]);
  const top = px(/#cctv-sync-chip \{\s+position: fixed;\s+top: (\d+)px;/, gev('ui/styles/status.css')) + px(/:is\(#traffic-sync-chip,#cctv-sync-chip\)\{margin-top:(\d+)px/, PHONE_HELP_CSS);
  assert.ok(top >= px(/#ga-close\{display:block;left:12px;top:(\d+)px/, PHONE_HELP_CSS) + px(/min-height:(\d+)px/, PHONE_HELP_CSS) + 4);
  // sideways with a panel open 145 px of map are left and the credit line has the last 30: both lines go to the top (01-01: SIMULATED lay under the credit)
  const side = (id) => px(new RegExp(`@media \\(max-height:500px\\)\\{[^@]*body\\.mobile-shell\\[data-mobile-sheet\\] #${id}-sync-chip\\{top:(\\d+)px\\}`), PHONE_HELP_CSS);
  assert.ok(side('traffic') + 34 <= side('cctv') && side('cctv') + 34 <= 145 - 30);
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

// 12-31: with 720px changed to 1px the rules were still there, for no screen at all, and the tests above stayed green
test('the phone full-screen rules reach a phone, upright and sideways, and never a computer', async () => {
  const { PHONE_BRIDGE } = await import('../../ops/deploy/rebrand-dist.mjs');
  const fits = ([w, h, touch], media) => media.split(',').some((q) => q.split(' and ').every((c) => {
    const [, what, value] = /^\((max-width|max-height|pointer):(\w+)\)$/.exec(c);
    return what === 'pointer' ? touch && value === 'coarse' : (what === 'max-width' ? w : h) <= parseInt(value, 10);
  }));
  const rules = ['body.cockpit-mode .cockpit-help{', '#view-switcher{', 'body.cockpit-mode:not(.cockpit-bridge) #gev-credits{', 'body.cockpit-bridge :is(', 'body.cockpit-bridge #gev-credits{', '.cockpit-compass{'];
  const blocks = [...PHONE_BRIDGE.matchAll(/@media ([^{]+)\{((?:[^{}]+\{[^{}]*\})+)\}/g)];
  const on = (...screen) => { const css = blocks.filter((m) => fits(screen, m[1])).map((m) => m[2]).join(''); return rules.filter((r) => css.includes(r)); };
  const sideways = [rules[0], rules[2], rules[3], rules[4]]; // 01-01: with the credit, which was printed through ZOOM
  assert.deepEqual(on(390, 844, true), rules);
  assert.deepEqual(on(720, 900, false), rules, 'the widest screen that gets the phone layout');
  assert.deepEqual(on(844, 390, true), sideways);
  assert.deepEqual(on(1000, 500, true), sideways, 'the tallest sideways phone');
  for (const other of [[1366, 768, false], [1366, 480, false], [721, 900, true], [1000, 501, true]]) assert.deepEqual(on(...other), [], other.join());
  for (const r of rules) assert.ok(!PHONE_BRIDGE.split('@media')[0].includes(r), `${r} only on a phone`);
});

test('the engine still has the cockpit and replay faults we work around; gone upstream = delete ours the same day', () => {
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('data/aircraftMotionRegime.js'), /result\.minDt = -60;/);
  assert.match(gev('data/liveStreams.js'), /'ROboUHfPUrU'[\s\S]*'M3HKLzjvKPc'/); // the engine has newer ids = delete ours, and give ops/monitoring/live-feeds.mjs the engine's
  assert.match(gev('data/displayDelay.js'), /DISPLAY_DELAY_CAP_MS = 300_000;/); // ours equals the engine's longest delay
  assert.match(gev('sources/live/standalone.js'), /source: feedSource\(response, 'Military aircraft'\),\s+observedAtMs: now\(\) - /);
  assert.match(gev('ui/styles/layers.css'), /\.mission-replay-overlay-callout \{[^}]*white-space: nowrap;/);
  assert.match(gev('ui/styles/cockpit.css'), /\.cockpit-signal-window \{[^}]*z-index: 3;[^}]*bottom: var\(--cockpit-bottom-rail-safe\);[^}]*max-height: min\(42vh, 410px\);/); // the live video box: under DISPLAY and RADIO, too low for Play on a sideways phone
  assert.match(gev('ui/styles/cockpit.css'), /\.cockpit-utility-controls \{[^}]*z-index: 5;/);
  assert.match(gev('ui/views/panels/CockpitBriefing.vue'), /'data-brief-page': brief\.value\?\.pageId/);
});

// 12-30. Both strings below are copied from the built script on the live site.
test('"hospitals in London" asks the place service for London\'s own; every other search goes as typed', () => {
  const asked = (q) => new Function('e', 'u', `let i=new URL(u);${rebrand('i.searchParams.set(`q`,String(e??``))')};return i.searchParams.get('q')`)(q, 'https://photon.example/api/');
  assert.equal(asked('hospitals in London'), 'hospital London');
  assert.equal(asked('Hospitals in Paris, Texas'), 'hospital Paris, Texas');
  for (const q of ['Paris in Texas', 'hotels in Paris', 'St Martin in the Fields', 'London', 'hospitals in ', 'hospitals', 'Royal hospitals in London']) assert.equal(asked(q), q);
});

// 12-31. The two pieces are copied from the built script on the live site.
test('a hospital picked in the search is shown from 1 km, every other kind of place as before', () => {
  const built = 'Object.freeze({"region-overview":4e5,"city-overview":12e3,"neighborhood-close":1400,"street-corridor":900,"area-overview":1400,"precise-place":250})';
  const ranges = (code) => new Function(`return ${code}`)();
  assert.deepEqual(ranges(rebrand(built)), { ...ranges(built), 'precise-place': 1000 });
});
test('a plane picked in the search is framed where it is drawn; any other thing where it reported', () => {
  const built = 'n.flyToBounds({center:Fe(e.lon,e.lat,Math.max(0,i),{x:0,y:0,z:0}),radius:1},{})';
  const centre = (code, card) => { let at;
    const flights = { getTrackedDrawnPosition: (to, { drawnFor }) => (drawnFor === 'a3c2a9' ? Object.assign(to, { x: 7, y: 8, z: 9 }) : null) };
    new Function('n', 'Fe', 'e', 'i', 'globalThis', code)({ flyToBounds: (to) => { at = to.center; } }, () => 'reported', card, 9, { __godsEyeView: { dataManager: { layers: new Map([['flights', { module: flights }], ['news', { module: {} }]]) } } });
    return at; };
  const plane = { layerId: 'flights', identity: { id: 'a3c2a9' } };
  assert.equal(centre(built, plane), 'reported'); // the engine's fault
  assert.deepEqual(centre(rebrand(built), plane), { x: 7, y: 8, z: 9 });
  for (const other of [{ layerId: 'flights', identity: { id: 'ffffff' } }, { layerId: 'news', identity: { id: 1 } }, { layerId: 'place' }]) assert.equal(centre(rebrand(built), other), 'reported');
});
test('a place picked in the search has one pin: only close up, only while its own card is open, and not for a city', async () => {
  const on = {}, drawn = [], up = new Map(), timers = new Map(); let card = null, height = 2e7, phone = false;
  const document = { addEventListener: (type, act) => { (on[type] ||= []).push(act); }, querySelector: (q) => (q === '#entity-card[data-layer="place"]' && card ? { textContent: card } : null), createElement: () => ({ dataset: {}, addEventListener() {} }), body: { appendChild() {}, classList: { contains: () => phone } } };
  const window = { __godsEyeView: { viewer: { camera: { positionCartographic: { get height() { return height; } } } } }, __gevAnnotations: { annotate: async (spec, opts) => { const id = drawn.push({ ...spec, ...opts }); up.set(id, spec.label); return { ids: [id] }; }, remove: (id) => up.delete(id) } };
  new Function('document', 'window', 'globalThis', 'Cesium', 'setInterval', 'clearInterval', PHONE_HELP_JS)(document, window, {}, {}, (act) => { timers.set(timers.size + 1, act); return timers.size; }, (id) => id && timers.set(id, () => {}));
  const pins = async (detail) => { if (detail) on['gev:place-pick'].forEach((act) => act({ detail })); for (let i = 0; i < 3; i++) { timers.forEach((act) => act()); await new Promise(setImmediate); } return [...up.values()]; };
  const hospital = { name: 'Royal London Hospital', latitude: 51.5, longitude: -0.06 };
  assert.deepEqual(await pins(hospital), [], 'not before its card');
  card = 'Place · from search Royal London Hospital 51.5, -0.06';
  assert.deepEqual(await pins(), [], 'not from far out, where a city is shown from');
  height = 528;
  assert.deepEqual(await pins(), ['Royal London Hospital']);
  const { owner, manual, latitude, longitude } = drawn[0];
  assert.deepEqual([owner, manual, latitude, longitude], ['ga-place', true, 51.5, -0.06], 'not among the visitor\'s drawings, asks no place service');
  phone = true; assert.deepEqual(await pins(hospital), [''], 'picked again: still one pin; on a phone the card says the name');
  card = 'Guy\'s Hospital'; assert.deepEqual(await pins(), [], 'another place\'s card');
  phone = false; assert.deepEqual(await pins({ name: 'Guy\'s Hospital', latitude: 51.5, longitude: -0.09 }), ['Guy\'s Hospital']);
  assert.equal(drawn.length, 3, 'set once for each pick: the timer of the last pick is gone, or the pin blinks');
  card = null; assert.deepEqual(await pins(), [], 'card closed');
  card = 'typed'; assert.deepEqual(await pins({ name: 'typed' }), [], 'no position known');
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
  for (const says of [/^Red: .*poor GPS, possible jamming/, /Zoom in/, /Baltic Sea/]) assert.match(line, says);
  assert.ok(line.length <= 110, 'two lines on a phone (about 57 letters each), not five');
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
    seek: (ms) => world.log.push(['seek', (ms - NOW) / HOUR]), play: () => world.log.push(['play', world.rate]), pause: () => world.log.push(['pause']), goLive: () => { world.log.push(['live']); world.tell({ live: true, playing: false, timeMs: NOW }); }, // as the engine's clock: everyone hears it
    subscribe: (f) => { world.listeners.add(f); return () => world.listeners.delete(f); }, tell: (state) => [...world.listeners].forEach((f) => f(state)) };
  const time = { playing: false, live, timeMs, span: { start, end } };
  const store = new Function('br', 's', 'e', 'l', 'sB', 'return ' + code)(world, { value: time }, () => ({ start, end }), {}, { real: 1, minute: 60, hour: 3600, day: 86400, week: 604800 });
  return { world, store, time };
}

test('Play on the time bar replays the last hours from live and comes back to live; in the past it runs at a speed that shows', () => {
  const play = (code, at) => { const t = timeBar(code, at); t.store.togglePlay(); return t; };
  assert.deepEqual(play(TIME_BAR, { live: true, timeMs: NOW }).world.log, []); // the engine's fault: a dead button
  assert.deepEqual(play(TIME_BAR, { live: false, timeMs: NOW - HOUR }).world.log, [['play', 1]]); // and one second a second
  const ours = rebrand(TIME_BAR);
  const { world } = play(ours, { live: true, timeMs: NOW });
  assert.deepEqual(world.log, [['seek', -6], ['play', 3600]]);
  world.tell({ playing: true, timeMs: NOW - 6 * HOUR }); world.tell({ playing: true, timeMs: NOW - 1 });
  assert.equal(world.log.length, 2);
  world.tell({ playing: true, timeMs: NOW });
  world.tell({ playing: true, timeMs: NOW + 1 });
  assert.deepEqual(world.log.slice(2), [['live']]); // once
  for (const at of [{ live: true, timeMs: NOW }, { live: false, timeMs: NOW - HOUR }]) { // back at live the speed box says Real-time again
    const { world: back } = play(ours, at);
    back.tell({ live: false, playing: false, timeMs: NOW - HOUR }); assert.equal(back.rate, 3600, 'paused: the speed stays');
    back.tell({ live: true, playing: false, timeMs: NOW }); assert.equal(back.rate, 1);
    assert.equal(back.listeners.size, 0);
  }
  const day = play(ours, { live: true, timeMs: NOW }); day.store.setSpeed('minute'); day.world.tell({ live: true, playing: false, timeMs: NOW });
  assert.equal(day.world.rate, 60); // the visitor's own choice stays
  for (const [speed, back] of [['real', -6], ['hour', -6], ['day', -144], ['week', -288]]) { // a fast speed starts further back, never before the bar does
    const t = timeBar(ours, { live: true, timeMs: NOW, start: NOW - 288 * HOUR }); t.store.setSpeed(speed); t.store.togglePlay(); assert.deepEqual(t.world.log[0], ['seek', back], speed);
  }
  assert.deepEqual(play(ours, { live: true, timeMs: NOW, radar: true }).world.log[0], ['seek', -1]); // the radar has one hour
  assert.deepEqual(play(ours, { live: true, timeMs: NOW, start: NOW - 0.5 * HOUR }).world.log[0], ['seek', -0.5]);
  const stopped = play(ours, { live: true, timeMs: NOW }).world; // the visitor pauses and drags into the future: play there is not pulled back to live
  stopped.tell({ playing: true, timeMs: NOW - 2 * HOUR }); stopped.tell({ playing: false, timeMs: NOW - HOUR });
  stopped.tell({ playing: true, timeMs: NOW + HOUR });
  assert.equal(stopped.log.length, 2);
  for (const at of [{ live: true, timeMs: NOW }, { live: false, timeMs: NOW - HOUR }]) { // play, pause, play again, or play after a drag into the past: it still ends at live, once, and one listener does it
    const t = play(ours, at); t.world.tell({ playing: true, timeMs: NOW - HOUR }); t.world.tell({ playing: false, timeMs: NOW - HOUR });
    Object.assign(t.time, { live: false, timeMs: NOW - HOUR }); t.store.togglePlay(); assert.equal(t.world.listeners.size, 1);
    t.world.tell({ playing: true, timeMs: NOW - HOUR }); t.world.tell({ playing: true, timeMs: NOW - 1 }); assert.deepEqual(t.world.log.at(-1), ['play', 3600]);
    t.world.tell({ playing: true, timeMs: NOW + 1 }); assert.deepEqual(t.world.log.at(-1), ['live']);
    Object.assign(t.time, { live: true, timeMs: NOW }); t.store.togglePlay(); assert.equal(t.world.listeners.size, 1, 'the next Play from live is watched again');
  }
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

test('the rain radar says US and stays on in the past', () => {
  const names = new Function('W', 'return ' + rebrand('{"local-firms":W(`Active Fires`),"alpr-cameras":W(`Mapped ALPR Cameras`)}'))((s) => s);
  assert.deepEqual(names, { 'local-firms': 'Active Fires', 'weather-radar': 'Rain radar · US', 'alpr-cameras': 'Mapped ALPR Cameras' });
  assert.equal(new Function('return ' + rebrand('{"alpr-cameras":"Mapped ALPR Cameras"}'))()['weather-radar'], 'Rain radar · US'); // the other built form
  for (const built of ['(({timeCapable:p=e=>e===`satellites`,x:h}={})=>p)', '((u)=>({timeCapable:e=>typeof(u==null?void 0:u.timeCapable)==`function`?!!u.timeCapable(e):e===`satellites`,c:1}).timeCapable)']) {
    const stays = (code) => ['satellites', 'weather-radar', 'flights', 'weather-lightning'].map((id) => new Function('return ' + code)()(undefined)(id));
    assert.deepEqual(stays(built), [true, false, false, false]); // the engine's fault
    assert.deepEqual(stays(rebrand(built)), [true, true, false, false]);
  }
});

test('the engine still has the time bar and radar rules those two repairs replace', () => {
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('ui/stores/worldTime.js'), /if \(playing\) return worldClock\.pause\(\);\s+if \(live\) return;/);
  assert.match(gev('smartLayers/policy.js'), /timeCapable = \(id\) => id === 'satellites'/);
  assert.match(gev('smartLayers/controller.js'), /: id === 'satellites',/);
  assert.match(gev('ui/layerNames.js'), /'weather-radar': msg\('Rain radar'\)/);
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

test('global satellite clouds fade out before their picture ends, so no ring stands round the pole; North America tiles stay', () => {
  // the engine's pixel loop, as built; n says how strong one pixel is drawn, here full
  const built = 'function f(e){let r=new Float64Array(256).fill(1);for(let t=0;t<e.length;t+=4){let n=e[t+3];if(n===0)continue;let i=r[Math.max(e[t],e[t+1],e[t+2])];i!==1&&(e[t+3]=n*i)}return e}';
  const draw = (code, w, h) => { const out = new Function(code + 'return f')()(new Uint8ClampedArray(w * h * 4).fill(255)); return (row) => out[Math.floor(row * h) * w * 4 + 3]; };
  assert.equal(draw(built, 2048, 1024)(0), 255); // the engine: full strength up to the cut
  const ours = draw(rebrand(built), 2048, 1024), at = (lat) => ours((72.74 - lat) / 145.48);
  for (const edge of [72.7, -72.6]) assert.ok(at(edge) <= 5, `${edge}: ${at(edge)}`);
  for (const lat of [59, 0, -59]) assert.equal(at(lat), 255);
  assert.ok(at(66) > 90 && at(66) < 170, 'a slope, not a step');
  for (const row of [0, 0.5, 0.99]) assert.equal(draw(rebrand(built), 256, 256)(row), 255);
  assert.match(readFileSync(new URL('../../gev/src/layers/weather/source.js', import.meta.url), 'utf8'), /\n  clouds: Object\.freeze\(\{ width: 2048, height: 1024 \}\),/); // another size upstream = ours does nothing any more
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
  const shown = [], realDocument = globalThis.document; globalThis.document = { querySelector: (q) => ({ scrollIntoView: (o) => shown.push([q, o.block]) }) };
  const seen = [], tabs = [], hear = (e) => { if (e.type === 'gev:context-show-view') tabs.push(e.detail.list); }, settle = () => new Promise((r) => setTimeout(r, 5));
  const tap = new Function('w', rebrand(built))({ async select(x) { seen.push(x.layerId); for (let i = 0; i < 5; i++) await null; tabs.push('inspect'); } }); // the engine opens Inspect a few microtasks after a pick (ContextView.vue)
  globalThis.addEventListener ??= () => {};
  const real = globalThis.dispatchEvent; globalThis.dispatchEvent = hear;
  try { tap({ layerId: 'flights', id: 1 }); await settle(); assert.deepEqual(tabs, ['inspect']);
    tap({ layerId: 'news', id: 2 }); assert.deepEqual(tabs, ['inspect'], 'nothing in the same breath as the tap'); await settle(); assert.deepEqual(shown, []); await new Promise((r) => setTimeout(r, 80)); } finally { if (realDocument) globalThis.document = realDocument; else delete globalThis.document; if (real) globalThis.dispatchEvent = real; else delete globalThis.dispatchEvent; }
  assert.deepEqual(shown, [['.news-readout__selected', 'nearest']], 'the story comes into view, also in a list that was scrolled, and only for news');
  assert.match(readFileSync(new URL('../../gev/src/ui/news/NewsFeed.vue', import.meta.url), 'utf8'), /class="news-readout__selected"/);
  assert.deepEqual(seen, ['flights', 'news']); // the card itself still opens, one tab away
  assert.deepEqual(tabs, ['inspect', 'inspect', 'news']); // News has the last word, or Inspect would take the tab back
  assert.match(readFileSync(new URL('../../gev/src/ui/contextEvents.js', import.meta.url), 'utf8'), /CONTEXT_SHOW_VIEW_EVENT = 'gev:context-show-view'/); // the engine still listens for this name
});

test('news known only to a state or country says so, after the name (the map card cuts the line); a town keeps its name', () => {
  const geo = new Function('H', 'return (e)=>({' + rebrand('place:H(e.place,80),precision:H(e.precision,16)||"city"') + '})')((v) => v || null);
  assert.equal(geo({ place: 'Kansas, United States of America', precision: 'region' }).place, 'Kansas, United States of America (exact spot unknown)');
  assert.equal(geo({ place: 'Iran', precision: 'country' }).place, 'Iran (exact spot unknown)');
  assert.equal(geo({ place: 'Esparto, United States of America', precision: 'city' }).place, 'Esparto, United States of America');
  assert.equal(geo({ precision: 'country' }).place, null);
});

test('Sea Marks, Ski Pistes and Cyclones say in their row why nothing shows, in the words the engine already translates (12-31)', () => {
  const row = (viewer, on) => new Function('globalThis', 'on', `const Z=(a)=>null,R=6e4,mk=(e)=>{let a=!1,o='globe';return ${rebrand('{zoomHint:e.zoomHint,zoomHintAboveM:R,updateInterval:0,enable(){a=!0},getInitialStats:()=>({pictureOnly:!0}),getStats(){return{pictureOnly:!0,error:Z(a,o)}}}')}};const l=mk({zoomHint:'zoom in'});if(on)l.enable();return l.getStats()`)({ __godsEyeView: { viewer } }, on);
  const at = (height) => ({ camera: { positionCartographic: { height } } }), quiet = { pictureOnly: true, error: null };
  assert.deepEqual(row(at(2e7), true), { ...quiet, status: 'zoom-in', statusMessage: 'zoom in' });
  for (const [viewer, on] of [[at(9e3), true], [at(2e7), false], [null, true]]) assert.deepEqual(row(viewer, on), quiet);
  assert.match(readFileSync(new URL('../../gev/src/ui/layerPanel.js', import.meta.url), 'utf8'), /GUIDANCE_STATUSES\.includes[\s\S]{0,420}if \(stats\.pictureOnly\) return source;/); // the hint is read before the row stops at the source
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
  const ask = async (code, q) => { const asked = []; const found = await new Function('q', 'asked', code)(q, asked); return [found[0].name, found[0].latitude, found[0].longitude, asked.length]; };
  try {
    assert.deepEqual(await ask(built, '51.12, 1.31'), ['Taipei', 25, 121, 1]); // the engine's fault
    assert.deepEqual(await ask(rebrand(built), '51.12, 1.31'), ['51.12° N, 1.31° E', 51.12, 1.31, 0]);
    assert.deepEqual(await ask(rebrand(built), 'Dover, UK'), ['Taipei', 25, 121, 1]);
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

test('our buttons step aside for both corner menus, language and colour theme (01-01: the theme menu opened under them)', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs');
  for (const [css, ours] of [[m.ABOUT_CSS, '#ga-links'], [m.PHONE_HELP_CSS, '#ga-close'], [m.TOUR_CSS, '#ga-tour-dock']])
    assert.match(css, new RegExp(`body:has\\([^{}]*\\.corner-picker\\.is-open[^{}]*\\) ${ours}\\{display:none`), ours);
  const src = (f) => readFileSync(new URL('../../gev/src/ui/views/panels/' + f, import.meta.url), 'utf8');
  for (const f of ['LocalePicker.vue', 'ThemePicker.vue']) assert.match(src(f), /<CornerPicker/, f);
  assert.match(src('CornerPicker.vue'), /corner-picker[\s\S]*is-open/);
});

test('a credit for the repo\'s own station model is not turned into our name', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  const line = readFileSync(new URL('../../gev/src/data/dataCredits.js', import.meta.url), 'utf8').split('\n').find((l) => l.includes('Tiangong model:'));
  assert.match(rebrand(line), /Tiangong model: made by the open-source project this map runs on; dimensions from /);
});

test('Stories: the Reload message is not hidden', async () => {
  const { rebrand } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.equal(rebrand('body.stories-mode .gev-view>:not(#cesiumContainer):not(#gev-stories) *{}'), 'body.stories-mode .gev-view>:not(#cesiumContainer):not(#gev-stories,#render-failure) *{}');
});

// 12-31. As Vite 8 built them; seen on the live site translated into Turkish by Google.
test('a page translated by the browser keeps its icons and the ON/OFF, AUTO and count of a layer row', () => {
  for (const [built, out] of [
    ['Y(`span`,{class:`material-symbols-outlined`,"aria-hidden":`true`},`search`)', '{class:`material-symbols-outlined notranslate`,'],
    ['J(`span`,{class:Ef([`ui-icon material-symbols-outlined`,{"ui-icon--directional":e.directional', 'Ef([`ui-icon material-symbols-outlined notranslate`,{'],
    ['X(wM,{class:Ef([`data-toggle-btn`,t.toggle.classes])', 'Ef([`data-toggle-btn notranslate`,t.toggle.classes])'],
    ['{key:0,class:`data-auto-chip`,title:', 'class:`data-auto-chip notranslate`,'],
    ['{key:1,class:Ef([`data-count`,{"data-count-empty":', 'Ef([`data-count notranslate`,{"data-count-empty":'],
  ]) assert.ok(rebrand(built).includes(out), built);
  for (const lookup of ['d.querySelector(`.data-toggle-btn`)', 'e.closest(`.material-symbols-outlined`)', '{class:`data-count-line`}']) assert.equal(rebrand(lookup), lookup);
});

test('a ride\'s VIEW lines stand above its clock', async () => {
  const { RIDE_CORNER } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(RIDE_CORNER, /min-width:1200px\)\{body\.cockpit-mode:has\(\.cockpit-position-readout\) #intel-hud \.hud-bottom-right\{bottom:max\((\d+)px/);
  assert.ok(Number(/max\((\d+)px/.exec(RIDE_CORNER)[1]) >= 56 + 30, 'the clock and position end 86 px above the bottom');
  const src = readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8');
  assert.ok(src.includes('${RIDE_CORNER}${TOUR_CSS}</style>'), 'it is in the page');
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

test('Open draw options in the search brings up the panel with Draw on a phone, and presses nothing else', () => {
  const built = 'if(!w({action:`open`,side:`left`,item:`utilities-panel`}))throw new E;setTimeout(()=>{},250)';
  const run = (code, phone, sheet, opens = true) => { const did = []; try { new Function('w', 'E', 'setTimeout', 'document', code)(() => opens, Error, () => did.push('scroll'), { body: { classList: { contains: () => phone }, dataset: { mobileSheet: sheet } }, querySelector: (q) => ({ click: () => did.push(q) }) }); } catch { did.push('failed'); } return did; };
  const layers = 'button[data-mobile-sheet="layers"]', ours = rebrand(built);
  assert.deepEqual(run(built, true), ['scroll'], 'the engine');
  for (const sheet of [undefined, 'context', 'more']) assert.deepEqual(run(ours, true, sheet), [layers, 'scroll']);
  assert.deepEqual([run(ours, true, 'layers'), run(ours, false), run(ours, true, undefined, false)], [['scroll'], ['scroll'], ['failed']], 'open already: a second press would close it');
});

test('Draw on a phone: the bar tells the next step, and Undo, Finish and Cancel do it; the map beside the sheet takes the taps', async () => {
  const { PHONE_DRAW_JS, PHONE_DRAW_CSS } = await import('../../ops/deploy/rebrand-dist.mjs');
  let changed, tick, every, started = 0, stopped = 0, finished = 0, shape = null, loaded; const keys = [], added = [], watched = [], classes = new Set(), made = [];
  const element = () => { const e = { children: [], dataset: {}, on: {}, append(c) { this.children.push(c); }, setAttribute() {}, addEventListener(t, f) { this.on[t] = f; } }; made.push(e); return e; };
  const body = { classList: { contains: (c) => classes.has(c) }, append: (e) => added.push(e), dispatchEvent: (e) => { keys.push([e.type, e.key, e.bubbles]); tool.session.vertices.pop(); } };
  const tool = { active: true, shape: 'area', session: { vertices: [] }, finish: async () => { finished++; return shape; }, setActive(on) { this.active = on; }, down: true, diagnostics() { return { cameraHeld: this.down }; } };
  const run = (document) => new Function('Cesium', 'window', 'document', 'KeyboardEvent', 'MutationObserver', 'setInterval', 'clearInterval', 'addEventListener', PHONE_DRAW_JS)({}, { __gevDrawTool: tool }, document,
    class { constructor(type, init) { Object.assign(this, init, { type }); } }, class { constructor(f) { changed = f; } observe(...to) { watched.push(to); } }, (f, ms) => { tick = f; every = ms; return ++started; }, (id) => { stopped = id; }, (type, f) => { loaded = [type, f]; });
  const early = { body: null, createElement: element }, watch = [body, { attributes: true, attributeFilter: ['class'] }];
  run(early); assert.deepEqual([watched, loaded[0]], [[], 'DOMContentLoaded'], 'read before the page has a body: it waits');
  early.body = body; loaded[1](); assert.deepEqual(watched, [watch]);
  run({ body, createElement: element }); assert.deepEqual(watched, [watch, watch], 'it notices Draw going on and off');
  changed(); assert.equal(made.length, 0, 'nothing on the map until Draw is on');
  classes.add('gev-drawing'); changed(); assert.deepEqual(added, [made[0]], 'the bar is on the page'); assert.equal(made[0].id, 'ga-draw');
  const [line, undo, finish, cancel] = made[0].children;
  assert.equal(every, 200, 'Finish appears right after the last tap');
  assert.deepEqual([undo, finish, cancel].map((b) => [b.textContent, b.dataset.do]), ['Undo', 'Finish', 'Cancel'].map((n) => [n, n]), 'every button says what it does');
  const at = (shape, n) => { tool.shape = shape; tool.session.vertices = Array(n).fill(0); tick(); return [line.textContent, !undo.hidden, !finish.hidden]; };
  for (const [shape, ...steps] of [ // the words, Undo, Finish after 0, 1, 2 and 3 points
    ['area', ['Tap 3 points on the map', false, false], ['Tap 2 more points', true, false], ['Tap 1 more point', true, false], ['Tap Finish, or add more points', true, true]],
    ['line', ['Tap 2 points on the map', false, false], ['Tap 1 more point', true, false], ['Tap Finish, or add more points', true, true]],
    ['rect', ['Drag a box, or tap two corners', false, false], ['Tap the opposite corner', false, false], ['Lift your finger to finish', false, false]],
    ['free', ['Draw around the area with your finger', false, false], ['Lift your finger to finish', false, false], ['Lift your finger to finish', false, false]],
    ['pin', ['Tap where the point goes', false, false], ['Tap Finish, or tap another spot', true, true], ['Tap Finish, or tap another spot', true, true]],
  ]) steps.forEach((step, n) => assert.deepEqual(at(shape, n), step, `${shape} after ${n}`));
  assert.deepEqual(at('free', 9), ['Lift your finger to finish', false, false]);
  tool.down = false; assert.deepEqual(at('free', 9), ['No shape yet: draw a loop, not a line', false, false], 'a straight stroke: the finger is already up'); assert.equal(at('free', 0)[0], 'Draw around the area with your finger');
  line.textContent = 'translated'; tick(); assert.equal(line.textContent, 'translated', 'a page translated by the browser is not written over five times a second');
  at('area', 3); undo.on.click(); assert.deepEqual(keys, [['keydown', 'Backspace', true]], 'the engine listens higher up, so the key must bubble');
  assert.equal(line.textContent, 'Tap 1 more point', 'the words follow the tap at once'); at('area', 3);
  shape = {}; finish.on.click(); await new Promise((r) => setTimeout(r)); assert.equal(finished, 1); assert.equal(line.textContent, 'Tap Finish, or add more points', 'a finished shape is not called missing');
  shape = null; finish.on.click(); await new Promise((r) => setTimeout(r)); assert.equal(finished, 2); assert.match(line.textContent, /^No shape yet/, 'a shape the engine refuses is not silent');
  assert.equal(at('area', 4)[0], 'Tap Finish, or add more points');
  finish.on.click(); await new Promise((r) => setTimeout(r)); assert.match(line.textContent, /^No shape yet/);
  cancel.on.click(); assert.equal(tool.active, false);
  classes.clear(); changed(); assert.deepEqual([started, stopped], [1, 1], 'no timer left running');
  classes.add('gev-drawing'); changed(); assert.equal(started, 2, 'the second drawing is followed too'); assert.equal(added.length, 1, 'with the same bar');
  assert.equal(line.textContent, 'Tap Finish, or add more points', 'the last refusal is forgotten');
  classes.clear(); changed(); assert.equal(stopped, 2);
  assert.ok(readFileSync(new URL('../../ops/deploy/rebrand-dist.mjs', import.meta.url), 'utf8').includes('${PHONE_DRAW_CSS}'), 'the page gets it');
  assert.deepEqual(PHONE_DRAW_CSS.split('}'), [ // the whole style, in order: one rule more, less or changed can hide the bar or a button
    '#ga-draw{display:none', // never on a desktop
    'body.mobile-shell.gev-drawing #ga-draw{position:fixed;z-index:158;left:50%;bottom:156px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 12px;border-radius:16px;background:#000d;color:#fff;font:15px/20px sans-serif',
    '#ga-draw p{flex:1 1 auto;align-self:center;margin:0;text-align:center',
    '#ga-draw button{min-height:44px;min-width:84px;padding:0 14px;border-radius:22px;border:1px solid #fff6;background:#222;color:#fff;font:600 15px/20px sans-serif', // finger sized and readable
    '#ga-draw button[hidden]{display:none', // no Finish before there is a shape
    '#ga-draw [data-do=Finish]{background:#2bff88;border-color:#2bff88;color:#000',
    '@media (min-height:501px){#ga-draw:has([data-do=Finish]:not([hidden])) p{flex-basis:100%', '',
    'body.mobile-shell.gev-drawing[data-mobile-sheet] #ga-draw{bottom:calc(var(--mobile-sheet-cover,0px) + 44px)', // above the open sheet, not under it
    'body.mobile-shell.gev-drawing[data-mobile-sheet="context"] #mobile-sheet-backdrop{visibility:hidden', // the map beside the sheet takes the taps
    'body.mobile-shell #draw-hint{display:none', // the engine's hint speaks of keys a phone has not got
    'body.mobile-shell[data-mobile-sheet] .gev-screen-whiteboard{translate:0 calc(-1*var(--ga-slide))', // a shape and its name slide together
    'body.mobile-shell:is([data-mobile-sheet="layers"],[data-mobile-sheet="more"]) #ga-draw{display:none', '', // never on Close, Privacy and Contact; last, so it wins
  ]);
});

test('a drag on the map that held the camera (a drawn box) does not throw the map when it ends', () => {
  // the engine's camera hold, as built
  const built = 'function kr(e){let t=Dr.get(e);if(!t){let n=new Set;t={holds:n,users:0,restore:Or(e.screenSpaceCameraController,n)},Dr.set(e,t)}t.users+=1;let n=t,r=new Set,i=!1;return{suspend(e){if(i)return()=>{};let t={reason:String(e)};return n.holds.add(t),r.add(t),()=>{r.delete(t)&&n.holds.delete(t)}},get enabled(){return n.holds.size===0}}}';
  const run = (code, aggregator) => { let resets = 0; if (aggregator) aggregator.reset = () => { resets++; };
    const input = new Function('Dr', 'Or', `${code};return kr`)(new WeakMap(), () => () => {})({ screenSpaceCameraController: { _aggregator: aggregator } });
    const release = input.suspend('draw'); assert.equal(input.enabled, false); release(); release(); assert.equal(input.enabled, true); return resets; };
  const seen = () => ({ _lastMovement: { 0: { valid: true }, '0+1': { valid: true } } });
  const before = seen(), after = seen();
  assert.equal(run(built, before), 0); assert.equal(before._lastMovement[0].valid, true); // the engine's fault
  assert.equal(run(rebrand(built), after), 1); assert.deepEqual(Object.values(after._lastMovement).map((m) => m.valid), [false, false]);
  run(rebrand(built), undefined); // a renderer without that memory
});

// batch 12 (01-01). The pieces are the engine's own, as Vite 8 built them on 01-01.
test('a camera that sends nothing says so after 15 seconds and keeps trying; a slow one still plays, a pin never saves the black', () => {
  const built = 'function S$n(e,t,{requestFrame:n,cancelFrame:r,onState:i=()=>{},stallMs:a=15e3,clearOnSwitch:o=!0,stalledPollMs:s=1e3,setTimer:c,clearTimer:l}={}){let u=e.getContext(`2d`),d=0,f=0,p=!1,m=null,h=-1,g=-1/0,_=`waiting`,v=e=>{e!==_&&(_=e,i(e))},y=r=>{if(p)return;let i=t();if(i!==m&&(o&&(u==null||u.clearRect(0,0,e.width,e.height)),m=i,h=-1,g=-1/0,v(`waiting`)),u&&(i==null?void 0:i.readyState)>=2&&i.videoWidth>0&&i.videoHeight>0&&r-g>=1e3/15&&i.currentTime!==h){let t=Math.min(640,i.videoWidth),n=Math.max(1,Math.round(t*i.videoHeight/i.videoWidth));(e.width!==t||e.height!==n)&&(e.width=t,e.height=n);try{u.drawImage(i,0,0,t,n),h=i.currentTime,g=r,v(`playing`)}catch{}}else _===`playing`&&r-g>=a&&v(`stalled`);_===`stalled`?f=c(()=>{f=0,p||(d=n(y))},s):d=n(y)};return d=n(y),{stop(){p=!0}}}';
  const play = (code, videoAt, until) => { let next, now = 100; const said = [];
    new Function(`${code};return S$n`)()({ getContext: () => ({ clearRect() {}, drawImage() {} }) }, () => videoAt(now), { requestFrame: (f) => { next = f; return 1; }, setTimer: (f) => { f(); return 1; }, onState: (s) => said.push([s, Math.round(now / 1e3)]) });
    for (; now < until; now += 100) next(now);
    return said; };
  const ours = rebrand(built), good = (t) => Object.assign(video, { currentTime: t }), video = { readyState: 4, videoWidth: 640, videoHeight: 360 }, retries = {};
  assert.deepEqual(play(built, () => null, 120e3), [], 'the engine: two minutes without a word');
  assert.deepEqual(play(ours, () => null, 120e3), [['late', 15]]);
  assert.deepEqual(play(ours, (t) => (retries[Math.floor(t / 4e3)] ??= {}), 60e3), [['late', 15]], 'every new try has its own video: the clock runs on and the words stay');
  assert.deepEqual(play(ours, (t) => (t < 40e3 ? null : good(t)), 50e3), [['late', 15], ['playing', 40]], 'the Delaware camera');
  assert.deepEqual(play(ours, good, 30e3), [['playing', 0]]);
  assert.deepEqual(play(ours, (t) => (t < 5e3 ? null : good(Math.min(t, 20e3))), 60e3), [['playing', 5], ['stalled', 35]], 'a video that stops is still the engine\'s own stalled');
  assert.deepEqual(play(ours, (t) => (t < 38e3 ? good(t) : {}), 60e3), [['playing', 0], ['waiting', 38], ['late', 53]], 'a video that played and connects again gets its 15 seconds, also at ten frames a second');
  assert.deepEqual(play(ours, (t) => (t < 20e3 || t >= 30e3 && t < 31e3 ? {} : t < 30e3 ? good(t) : {}), 60e3).map(([s, at]) => s + at), ['late15', 'playing20', 'waiting30', 'late45'], 'and again after it was late once');
  // who reads it: "late" is not one of the two states that mean a picture is drawn
  const gev = (f) => readFileSync(new URL('../../gev/src/ui/' + f, import.meta.url), 'utf8');
  assert.match(gev('views/panels/EntityCard.vue'), /const drawn = \(\) => cctv\.liveState === 'playing' \|\| cctv\.liveState === 'stalled';/);
  assert.match(gev('dockedCamera.js'), /streamState\.value === 'playing' \|\| streamState\.value === 'stalled',/);
});
test('the camera card says what is true: no picture after 15 seconds, LIVE over a playing video; never down or offline', () => {
  const built = 'function h9r(e,t,n,{live:r=!1,liveState:i=``}={}){if(!t||!e)return{label:U(`SOURCE · UNKNOWN`),state:`idle`};if(r&&i===`stalled`)return{label:U(`VIDEO · STALLED`),state:`error`};if(r&&i!==`playing`||!r&&n.loading&&!n.hasFrame)return{label:U(`FRAME · LOADING`),state:`loading`};if(!r&&n.error&&!n.hasFrame)return{label:U(`FRAME · UNAVAILABLE`),state:`error`};if(m9r(e))return{label:`${$7r(`fallback`)} · ${e9r(`degraded`)}`,state:`ready`};let a=e.sourceKind||e.feedType||`unknown`;return{label:`${$7r(!r&&String(a).toLowerCase()===`live`?`fallback`:a)} · ${e9r(e.sourceStatus||`unknown`)}`,state:`ready`}}';
  const badge = (code, liveState, camera, live = true) => new Function('U', '$7r', 'e9r', 'm9r', `${code};return h9r`)((s) => s, (s) => s.toUpperCase(), (s) => s.toUpperCase(), () => false)(camera, true, {}, { live, liveState }).label;
  const failed = { sourceKind: 'fallback', sourceStatus: 'degraded' }, fine = { sourceKind: 'live', sourceStatus: 'ok' }, ours = rebrand(built);
  assert.deepEqual([badge(built, 'playing', failed), badge(ours, 'playing', failed)], ['FALLBACK · DEGRADED', 'LIVE · OK']);
  assert.deepEqual([badge(ours, 'late', failed), badge(ours, 'stalled', failed), badge(ours, 'waiting', failed), badge(ours, 'playing', fine)], ['VIDEO · STALLED', 'VIDEO · STALLED', 'FRAME · LOADING', 'LIVE · OK']);
  assert.equal(badge(ours, '', failed, false), 'FALLBACK · DEGRADED', 'a still picture keeps its note');
  const box = (state) => new Function('w', 's', 'K', 'U', 'f', `const D=()=>${rebrand('w.value&&s.value!==`playing`&&s.value!==`stalled`);return f.value&&!w.value?K(U)(`FRAME · UNAVAILABLE`):K(U)(`Acquiring frame…`)').replace(');return', ';return')}`)({ value: true }, { value: state }, (x) => x, (s, v) => s.replace('{reason}', v?.reason), {});
  assert.deepEqual([box('waiting'), box('late')], ['Acquiring frame…', 'Frame unavailable — retry pending']);
  const words = readFileSync(new URL('../../gev/src/i18n/locales/de.json', import.meta.url), 'utf8');
  for (const key of ['{reason} — retry pending', 'Frame unavailable', 'VIDEO · STALLED']) assert.ok(words.includes(`"${key}":`), `${key}: translated by the engine`);
  assert.equal(rebrand(':L.value===`stalled`?`stalled`:`loading`'), ':L.value===`stalled`?`stalled`:L.value==="late"?"failed"/*ga-late-docked*/:`loading`'); // docked: "Frame unavailable"
});
test('the layer list finds a layer by the word a visitor types', () => {
  const source = `=${/export const ALIASES = (Object\.freeze\(\{[^]*?)  \/\/ "Satellite imagery"/.exec(readFileSync(new URL('../../gev/src/ui/omnibarRows.js', import.meta.url), 'utf8'))[1].replace(/\n */g, '').replace(/: \[/g, ':[')}})`;
  const built = 'for(let t of e)a&&![t.name,t.englishName].join(` `).toLocaleLowerCase().includes(a)?0:o.push(t.id);return o';
  const rows = [['flights', 'Live Flights'], ['rocket-launches', 'Space Missions'], ['cctv', 'Cameras'], ['ais-live-vessels', 'Live Vessels'], ['shipwrecks', 'Shipwrecks'], ['gnss-integrity', 'GNSS Integrity'], ['local-dams', 'Dams'], ['transit', 'Transit'], ['rail', 'Rail'], ['weather-radar', 'Rain radar']].map(([id, name]) => ({ id, name }));
  const find = (code, word) => { delete globalThis.gaWords; if (code !== built) new Function(`let zB${rebrand(source)}`)(); const got = new Function('e', 'a', `const o=[];${code}`)(rows, word); delete globalThis.gaWords; return got; };
  for (const [word, before, after] of [['rocket', [], ['rocket-launches']], ['launch', [], ['rocket-launches']], ['cctv', [], ['cctv']], ['ship', ['shipwrecks'], ['ais-live-vessels', 'shipwrecks']], ['gps jamming', [], ['gnss-integrity']], ['airplane', [], ['flights']], ['dams', ['local-dams'], ['local-dams']], ['rain', ['weather-radar'], ['weather-radar']], ['train', [], ['transit', 'rail']], ['trains', [], ['transit', 'rail']], ['jamming', [], ['gnss-integrity']], ['xyz', [], []]])
    assert.deepEqual([find(built, word), find(rebrand(built), word)], [before, after], word);
});
test('fires: DETECT draws no wall of brackets at any height; a chosen and a spotlit fire keep theirs', () => {
  const walk = '{if(d)return le(),null;let m=Number.isFinite(r.maxCount)?Math.max(1,Math.floor(r.maxCount)):400,h=Number.isFinite(r.ahead)?1:2;return `walk`}';
  const objects = '{let w=()=>{p.skipLabel=d||C&&!o,r[i++]=p};if(C){return `chosen and spotlit`}return `all`}';
  const run = (code, high) => new Function('d', 'C', 'r', 'le', `return (()=>${code})()`)(high, high, {}, () => {});
  assert.deepEqual([run(walk, false), run(objects, false)], ['walk', 'all'], 'the engine below 3,000 km');
  for (const high of [false, true]) assert.deepEqual([run(rebrand(walk), high), run(rebrand(objects), high)], [null, 'chosen and spotlit']);
  const src = readFileSync(new URL('../../gev/src/layers/firms/queries.js', import.meta.url), 'utf8');
  assert.match(src, /if \(orbitalQuiet\) \{\s+let emittedSelected = false;\s+if \(selectedFire && fires\.includes\(selectedFire\)\) \{\s+pushFire\(selectedFire\);/, 'the quiet path still draws the chosen one');
});
test('Satellite clouds open on the whole world and say how old that picture is; a link from before keeps its region', () => {
  const start = (code, n) => new Function('n', `let l=n===\`weather-radar\`,u=n===\`weather-lightning\`,f=${code},p=0;return f`)(n), built = 'l?`radar`:u?`lightning`:`clouds-regional`';
  assert.equal(start(built, 'weather-satellite'), 'clouds-regional');
  const ours = rebrand(built + ',').slice(0, -1);
  assert.deepEqual(['weather-satellite', 'weather-radar', 'weather-lightning'].map((n) => start(ours, n)), ['clouds', 'radar', 'lightning']);
  const option = (code) => new Function('Og', `return ${code}`)((key, token, start, values, codes, { absentValue = start } = {}) => ({ start, absentValue })), saved = 'Og(`product`,`p`,`clouds-regional`,[`clouds`,`clouds-regional`],{clouds:`g`,"clouds-regional":`r`})';
  assert.deepEqual(option(rebrand(saved)), { start: 'clouds', absentValue: 'clouds-regional' });
  const src = readFileSync(new URL('../../gev/src/layers/weather/index.js', import.meta.url), 'utf8');
  for (const words of ["t('GLOBAL INFRARED · hourly')", "t('60°S–60°N · typically 2–3 h delayed')", "t('Hourly global mosaic; usually 2–3 hours delayed')"]) assert.ok(src.includes(words), words);
});
test('buses and trains: names instead of codes, no stop number, one heading', async () => {
  const { transitRouteLabel } = await import('../../gev/src/data/transitFeeds.js');
  const { formatRailRouteLabel } = await import('../../gev/src/layers/rail/policy.js');
  const bus = (code) => new Function(`${code};return cI`)(), train = (code) => new Function(`${code};return _un`)();
  const busCode = 'function cI(e,t){if(!t||typeof(e==null?void 0:e.routeLabel)!=`function`)return t;let n=e.routeLabel(t);return typeof n==`string`&&n?n:t}';
  const trainCode = 'function _un(e){if(typeof e!=`string`||!e.includes(`_`))return e;let t=/^[A-Z]{2,4}_[A-Z]{2,4}_([A-Z0-9]{1,4})_([A-Z]{1,3})_\\d+$/.exec(e);if(!t)return e;let[,n,r]=t;return r===`HL`||/^[A-Z]$/.test(n)?n:`${r} ${n}`}';
  assert.deepEqual([transitRouteLabel({}, 'TEL:LINE:8143'), formatRailRouteLabel('VYG:Line:R31')], ['TEL:LINE:8143', 'VYG:Line:R31'], 'the engine');
  for (const [raw, said] of [['TEL:LINE:8143', ''], ['BRA:Line:4_6200', ''], ['NBU:Line:a7c15243-8873-4aee-a8b4-8d22e8ad31dc', ''], ['ATB:FlexibleLine:499629d5-be4c-59dd-a10d-bd8141e601ea', ''], ['RUT:Line:5', '5'], ['RUT:Line:110', '110'], ['RUT:Line:370', ''], ['RUT:Line:75', ''], ['RUT:Line:78', ''], ['RUT:Line:80', ''], ['RUT:Line:84', ''], ['RUT:Line:5260', ''], ['SKY:Line:21', '21'], ['MOR:Line:184', '184'], ['VKT:Line:54', '54'], ['VYG:Line:R31', 'R31'], ['Red', 'Red'], ['HSL:1001', 'HSL:1001'], ['', ''], [null, null], [undefined, undefined], [7, 7]]) assert.deepEqual([bus(rebrand(busCode))({}, raw), train(rebrand(trainCode))(raw)], [said, said], String(raw));
  assert.equal(train(rebrand(trainCode))('SNCF_TN_R_HL_12'), formatRailRouteLabel('SNCF_TN_R_HL_12'));
  const row = (code, s) => new Function('s', 'i', `return {${code}}`)(s, (v) => (typeof v === 'string' && v.trim() ? v.trim() : null)), rowCode = 'name:i(s.label)||i(s.id)||null,route:i(s.routeId),headsign:i(s.headsign)';
  assert.equal(row(rowCode, { id: '518-2027-01-01' }).name, '518-2027-01-01');
  assert.deepEqual(row(rebrand(rowCode), { id: '518-2027-01-01', routeId: 'VYG:Line:R31' }), { name: '518', route: 'R31', headsign: null });
  assert.equal(row(rebrand(rowCode), { id: '5', routeId: 'SJN:Line:79' }).route, null);
  const title = (code, routeId) => new Function('Fan', 'n', 'o', 'cI', 't', 'e', `let c=${code};return c`)({ bus: 'B' }, 'bus', (s, v) => s.replace(/\{(\w+)\}/, (_, k) => v[k]), bus(rebrand(busCode)), { routeId, label: '4107' }, {}), titleCode = '`${Fan[n]||Fan.unknown} ${t.routeId?o(`Route {route}`,{route:cI(e,t.routeId)}):o(`Vehicle {vehicle}`,{vehicle:t.label||t.id})}`';
  assert.deepEqual([title(titleCode, 'KOL:Line:8_1029'), title(rebrand(titleCode), 'KOL:Line:8_1029'), title(rebrand(titleCode), 'RUT:Line:5'), title(rebrand(titleCode), undefined)], ['B Route ', 'B Vehicle 4107', 'B Route 5', 'B Vehicle 4107'], 'no number we know: the vehicle');
  const trainTitle = (code, routeId) => new Function('e', 'n', '_un', code)({ routeId }, (s, v) => s.replace('{route}', v.route), train(rebrand(trainCode))), trainTitleCode = 'if(e.routeId){let t=n(`Route {route}`,{route:_un(e.routeId)});return t}return`vehicle`';
  assert.deepEqual([trainTitle(trainTitleCode, 'SJN:Line:79'), trainTitle(rebrand(trainTitleCode), 'SJN:Line:79'), trainTitle(rebrand(trainTitleCode), 'VYG:Line:R31')], ['Route ', 'vehicle', 'Route R31']);
  assert.deepEqual(row(rebrand(rowCode), {}), { name: null, route: null, headsign: null });
  const card = (code, f) => new Function('Z2', `${code};return ${f}`)(Math.round), t = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
  const idCode = 'function _an(e,t){return`${t(`Vehicle {vehicle}`,{vehicle:e.id})}${e.label&&e.label!==e.id?` · ${e.label}`:``}`}';
  assert.deepEqual(['518-2027-01-01', 42, 'VYX:VehicleRef:5309380'].map((id) => card(rebrand(idCode), '_an')({ id, label: 'IC' }, t)), ['Vehicle 518 · IC', 'Vehicle 42 · IC', 'Vehicle 5309380 · IC']);
  assert.deepEqual([{ id: 'VYX:VehicleRef:5309380' }, { id: 7 }, {}].map((c) => new Function('c', 's', 'l', 'cI', `return (${rebrand('{id:c.label||c.id||s.key,label:c.label||null,routeId:c.routeId||null,mode:s.mode||null,key:s.key,route:c.routeId&&l?cI(l,c.routeId):c.routeId||null}')}).label`)(c, { mode: 'bus' }, {}, () => null)), ['Bus', '7', 'Bus'], 'the name on the card');
  const stopCode = 'function gan(e,t){return e.stopId?e.status===`STOPPED_AT`?t(`Last report: stopped at stop {stop}`,{stop:e.stopId}):t(`x`,{}):``}', at = { stopId: '70081', status: 'STOPPED_AT' };
  assert.deepEqual([card(stopCode, 'gan')(at, t), card(rebrand(stopCode), 'gan')(at, t)], ['Last report: stopped at stop 70081', '']);
  const moveCode = 'function han(e,t){let n=[];return Number.isFinite(e.speedMps)&&n.push(t(`reported {speed} km/h`,{speed:Math.round(e.speedMps*3.6)})),Number.isFinite(e.bearing)&&n.push(t(`reported hdg {heading}°`,{heading:Z2(e.bearing)})),n.join(` · `)}', going = { speedMps: 10, bearing: 175 };
  assert.deepEqual([card(moveCode, 'han')(going, t), card(rebrand(moveCode), 'han')(going, t)], ['reported 36 km/h · reported hdg 175°', 'reported 36 km/h']);
  assert.match(readFileSync(new URL('../../gev/src/data/entityContext.js', import.meta.url), 'utf8'), /STOPPED_AT: msg\('Stopped at a stop'\)/, 'the card still says it');
});
test('a typed coordinate is shown from 1 km', () => {
  const fly = (code, range) => new Function('m', 'm0', `let a=(${code});return a`)(range, (view) => view), built = 'm0({range:m||250,pitch:-35,heading:0,buildingHeight:0,duration:2.2}),{rangeM:Math.round(m||250)}';
  const both = (code, range) => [fly(code.split('),{')[0] + ')', range).range, fly(`{${code.split('),{')[1]}`, range).rangeM];
  assert.deepEqual([both(built, null), both(rebrand(built), null), both(rebrand(built), 5000)], [[250, 250], [1000, 1000], [5000, 5000]]);
});
test('on a phone no satellite name shines through the Space Station\'s data card', async () => {
  const { PHONE_BRIDGE } = await import('../../ops/deploy/rebrand-dist.mjs');
  assert.match(PHONE_BRIDGE, /@media \(max-width:720px\),\(max-height:500px\) and \(pointer:coarse\)\{#cockpit-orbital-readout\{background:#[0-9a-f]{6}!important\}\}/);
  assert.match(readFileSync(new URL('../../gev/src/ui/views/panels/CockpitOrbital.vue', import.meta.url), 'utf8'), /cockpit-orbital-readout/);
});
// batch 13 (01-01). The pieces are the engine's own, as Vite 8 built them on 01-01.
test('with no satellite loaded ISS and Enter switches the layer on and follows the station, and only follows: a source that fails moves nothing', async () => {
  const { mayRunOnEnter } = await import('../../gev/src/ui/omnibarEnter.js');
  const row = new Function(`let gaIss="ISS (ZARYA)",a=[],e=[],i=0,x=e=>i&&!e.exact?{...e,loose:!0}:e;return(()=>{${rebrand('a=a.map(e=>i&&!e.exact?{...e,loose:!0}:e);if(!a.length)return e;let o=1')}})()`)()[0];
  assert.deepEqual(row.steps, [{ kind: 'layer', layer: { id: 'satellites' }, enabled: true }, { kind: 'follow', query: 'ISS (ZARYA)' }]);
  assert.equal(mayRunOnEnter(row, 'ISS', {}, {}), true); assert.equal(mayRunOnEnter({ ...row, asked: false }, 'ISS', {}, {}), false, 'the engine runs such a row on Enter only when it is marked as asked for');
  assert.doesNotMatch(` ${row.label} `, / ISS \(ZARYA\) /, 'our green button waits for the station itself, not for this row');
  const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8');
  assert.match(gev('ui/views/panels/Omnibar.vue'), /result = await controls\.value\.setLayer\(step\.layer\.id, step\.enabled\);[\s\S]+case 'follow':\s+result = await run\('track_entity', \{ query: step\.query \}\);/);
});
test('a plane without an operator has the name of its airline on the card, from the engine\'s own table; never a private plane, a ship or an operator already known', async () => {
  const { AIRLINE_ENTRIES } = await import('../../gev/src/data/spotlight.js').then((m) => ({ AIRLINE_ENTRIES: ['DAL', 'JBU', 'BAW'].map((c) => [c, m.resolveAirlineName(c)]) }));
  assert.deepEqual(AIRLINE_ENTRIES, [['DAL', 'Delta'], ['JBU', 'JetBlue'], ['BAW', 'British Airways']]);
  const table = 'var Nrt=Object.freeze([]),Prt=Object.freeze([Object.freeze({name:`Delta`,prefixes:Object.freeze([`DAL`])}),Object.freeze({name:`DHL`,prefixes:Object.freeze([`DHK`,`BCS`])})]);', built = 'return{insights:l.kind===`aircraft`?GSn(c,{nowMs:n}):[],operator:eV(c==null?void 0:c.operator)||null,heading:1}';
  const operator = (code, c, kind = 'aircraft') => { try { return new Function('l', 'c', 'n', 'GSn', 'eV', code)({ kind }, c, 0, () => [], (s) => s || null).operator; } finally { delete globalThis.gaAirlines; } };
  assert.equal(operator(table + built, { callsign: 'DAL1955' }), null, 'the engine');
  const ours = rebrand(table + built);
  for (const [c, said] of [[{ callsign: 'DAL1955' }, 'Delta'], [{ callsign: 'BCS21L' }, 'DHL'], [{ callsign: 'DAL1955', operator: 'Endeavor Air' }, 'Endeavor Air'], [{ callsign: 'ZZZ12' }, null], [{ callsign: 'DALLAS' }, null], [{ callsign: 'N377TX' }, null], [{ callsign: 'XDAL12' }, null], [{}, null], [null, null]]) assert.equal(operator(ours, c), said, JSON.stringify(c));
  assert.equal(operator(ours, { callsign: 'DAL5' }, 'vessel'), null, 'a ship\'s radio name');
});
test('a dead video camera without a still of its own asks for a real picture or none; every other camera asks as before', async () => {
  const { createCctvSource } = await import('../../gev/src/layers/cctv/source.js');
  const built = 'return{basePose:null,frameUrl:n.frames.frameUrlFor(d,g),framesCarryTime:!1}', source = createCctvSource();
  const url = (code, video, camera) => new Function('n', 'd', 'g', code)({ frames: { frameUrlFor: source.getFrameUrl }, model: { isVideoFeedCamera: () => video } }, { id: 'a', name: 'b', city: 'c', headingDeg: 0, fovDeg: 50, ...camera }, 1e4).frameUrl;
  const asks = (...a) => url(...a).includes('liveOnly=1'), ours = rebrand(built);
  assert.deepEqual([asks(built, true, {}), asks(ours, true, {}), asks(ours, true, { hasSnapshot: true }), asks(ours, false, {})], [false, true, false, false]);
  const server = readFileSync(new URL('../../gev/server/providers/cctv.js', import.meta.url), 'utf8');
  assert.match(server, /\(liveOnly && \(!upstreamImage\?\.ok \|\| upstreamImage\.stale\)\)\s*\) \{\s*res\.writeHead\(503/);
});
test('healthy cameras do not read FALLBACK', async () => {
  const { layerFeedState } = await import('../../gev/src/data/feedState.js');
  const state = (code) => layerFeedState({ count: 5, ...new Function(`return{${code}}`)() }), built = 'legend:[],source:`CCTV + Street View fallback`,updateInterval:5';
  assert.deepEqual([state(built), state(rebrand(built))], ['fallback', 'nominal']);
  assert.equal(rebrand('W(`CCTV + Street View fallback`)'), 'W(`CCTV + Street View fallback`)', 'the table of translations stays');
});
test('Vatican City fills the screen; a country of 0.1 degrees and a town keep the engine\'s room', () => {
  const built = 'function V(e,t,n,r=[]){if(Array.isArray(r)&&(r.includes(`country`)||r.includes(`continent`)||r.includes(`macro_region`)||r.includes(`maritime_basin`)))return e;return e}function F(t){let d=zEe(t),f=Math.max(.05,Math.abs(d.latSpanDeg)*.12),p=Math.max(.05,d.lonSpanDeg*.12),m=1;return[f,p]}return F(V(box,lat,lng,types))';
  const room = (code, h, w, types = ['country']) => new Function('zEe', 'box', 'lat', 'lng', 'types', code)((b) => ({ latSpanDeg: b.northeast.lat - b.southwest.lat, lonSpanDeg: b.northeast.lng - b.southwest.lng }), { southwest: { lat: 41.9, lng: 12.44 }, northeast: { lat: 41.9 + h, lng: 12.44 + w } }, 41.9 + h / 2, 12.44 + w / 2, types).map((n) => +n.toFixed(4));
  const ours = rebrand(built);
  assert.deepEqual([room(built, .0072, .0126), room(ours, .0072, .0126)], [[.05, .05], [.005, .005]]);
  for (const size of [[.0072, .12], [.12, .0126], [.5, .5]]) assert.deepEqual(room(ours, ...size), room(built, ...size), String(size));
  assert.deepEqual(room(ours, .0072, .0126, ['locality']), [.05, .05], 'a village');
});
test('"fires in africa" shows Africa: a continent has a size, every other place the one the place service gives', () => {
  const built = 'let r7e=Object.freeze({"place=town":`locality`,"place=region":`natural_feature`,"place=suburb":`sublocality`}),a7e=(p)=>[r7e[`place=${p.osm_value}`]],s7e=()=>"",o7e=(x)=>x,n1=()=>0,n=p.at[0],r=p.at[1],i=p,a=``,o=a7e(i);return{lat:r,lng:n,name:a,label:s7e(i)||a,types:o,...o.includes(`country`)&&i.countrycode?{countryCode:String(i.countrycode).toUpperCase()}:{},viewport:o7e(i.extent),osm:n1(i.osm_type,i.osm_id)}';
  const place = (code, p) => { const { types, viewport } = new Function('p', code)(p); return [types[0], viewport ?? null]; }, ours = rebrand(built), africa = { osm_value: 'continent', at: [17.8, 11.5] };
  assert.deepEqual([place(built, africa), place(ours, africa)], [[undefined, null], ['continent', [-17.2, 46.5, 52.8, -23.5]]]);
  assert.deepEqual([[10, 70], [0, -82]].map((at) => place(ours, { osm_value: 'continent', at })[1]), [[-25, 85, 45, 35], [-35, -47, 35, -85]], 'never over a pole');
  for (const p of [{ osm_value: 'town', at: [1, 2] }, { osm_value: 'region', at: [1, 2], extent: [1, 2, 3, 4] }]) assert.deepEqual(place(ours, p), place(built, p));
  assert.match(readFileSync(new URL('../../gev/src/locations.js', import.meta.url), 'utf8'), /values\.has\('continent'\) \|\|[\s\S]{0,260}return 'region-overview';/);
});
test('"flights in texas" shows Texas: the row with the count hands its size on', () => {
  const built = 'return{key:`count-show`,coords:{latitude:w.place.latitude},place:w.placeName,source:w.place.source}', w = { placeName: 'Texas', place: { latitude: 31, source: 'photon', types: ['country'], extent: [1, 2, 3, 4] } };
  const row = (code) => { const { types, extent } = new Function('w', code)(w); return [types, extent]; };
  assert.deepEqual([row(built), row(rebrand(built))], [[undefined, undefined], [['country'], [1, 2, 3, 4]]]);
  assert.match(readFileSync(new URL('../../gev/src/ui/views/panels/Omnibar.vue', import.meta.url), 'utf8'), /\{ \.\.\.coords, \.\.\.framingOf\(item\) \}/);
});
test('the whole name of a layer and Enter switches that layer on; a longer name, a part of one and a town stay with the engine', async () => {
  const built = 'if(T)return[o];if(O)return[o,1];if(!w.length)return u(S([...p(e),o]),t,a);let[M]=w,N=w.find(e=>e.kind===`place`);if(w.length===1&&M.kind===`place`)return b.length||x.length?u(S([...p(j(M.place)).slice(0,2),o]),t,a):u([...p(j(M.place)),...r(t).slice(0,2).map(e=>JB(e)),o],t,a);return`more`';
  const layers = [{ id: 'radio', name: 'Radio', shown: 'Radio' }, { id: 'local-datacenters', name: 'Datacenters', shown: 'Data Centers' }, { id: 'news', name: 'News', shown: 'Nachrichten' }];
  const rows = (code, t, w = [{ kind: 'place', place: t }]) => new Function('T', 'O', 'w', 'u', 'S', 'p', 'e', 'o', 't', 'a', 'b', 'x', 'r', 'j', 'JB', code)(0, 0, w, (l) => l, (l) => l, (s) => [1, 2, 3].map((n) => ({ kind: 'place', label: s + n })), t, { kind: 'ask' }, t, null, [], [], (s) => layers.filter((l) => [l.id, l.name, l.shown].some((n) => n.toLowerCase().includes(s.toLowerCase().split(' ')[0]))), (s) => s, (l, enabled = true, { best = false } = {}) => ({ kind: 'layer', id: l.id, enabled, best }));
  const ours = rebrand(built), first = (code, t, w) => { const [r] = rows(code, t, w); return r.id ?? r.kind; };
  assert.equal(first(built, 'radio'), 'place', 'the engine: a village in Russia');
  for (const [t, id] of [['radio', 'radio'], ['RADIO', 'radio'], ['data centers', 'local-datacenters'], ['datacenters', 'local-datacenters'], ['local-datacenters', 'local-datacenters'], ['Nachrichten', 'news']]) for (const w of [undefined, [], [{ kind: 'layer' }, { kind: 'place' }]]) assert.equal(first(ours, t, w), id, t);
  assert.deepEqual(rows(ours, 'radio').map((r) => r.kind), ['layer', 'place', 'place', 'ask']);
  for (const t of ['Radio City', 'data', 'Paris']) assert.deepEqual(rows(ours, t), rows(built, t), t);
  // 01-01: and each of the engine's own everyday words, when it is the whole line: radio stations went to a place
  const engine = readFileSync(new URL('../../gev/src/ui/omnibarRows.js', import.meta.url), 'utf8'), table = /export const ALIASES = (Object\.freeze\(\{[\s\S]*?\n\}\));/.exec(engine)[1], ALIASES = new Function('RECENT_WORDS', `return ${table}`)(['recent', 'latest', 'new']);
  assert.ok(Object.keys(ALIASES).length > 40);
  const known = [...new Set(Object.values(ALIASES).flat())].map((id) => ({ id, name: `Layer ${id}`, shown: id }));
  const found = (code, t) => new Function('T', 'O', 'w', 'u', 'S', 'p', 'e', 'o', 't', 'a', 'b', 'x', 'r', 'j', 'JB', code)(0, 0, [{ kind: 'place', place: t }], (l) => l, (l) => l, (s) => [{ kind: 'place', label: s }], t, { kind: 'ask' }, t, null, [], [], () => known.toReversed(), (s) => s, (l, enabled = true, { best = false } = {}) => ({ kind: 'layer', id: l.id, enabled, best }))[0];
  globalThis.gaWords = ALIASES;
  try {
    for (const [word, [id]] of Object.entries(ALIASES)) for (const t of [word, word.toUpperCase()]) { assert.deepEqual([found(ours, t).id, found(ours, t).gaNamed], [id, true], t); assert.equal(found(built, t).kind, 'place'); }
    for (const t of ['Rainbow', 'Rain Bavaria', 'Radio City', 'rai', 'constructor']) assert.equal(found(ours, t).kind, 'place', t);
  } finally { delete globalThis.gaWords; }
  // whether Enter may run it: the engine holds Radio back unless a verb or a command names it
  const run = (code, row) => !!new Function('e', 'f7n', 'i', 'r', `switch(e.kind){${code}}`)(row, new Set(['radio']), false, {}), enter = 'case`layer`:return!!e.best&&(!f7n.has(e.id)||!e.enabled||i||r.named);case`mic`:return!!e.named;';
  const [radio] = rows(ours, 'radio');
  assert.deepEqual([run(enter, radio), run(rebrand(enter), radio), run(rebrand(enter), { ...radio, gaNamed: undefined }), run(rebrand(enter), { ...radio, best: false })], [false, true, false, false]);
});
test('rain and Enter is the rain radar, not a town in Bavaria; the engine\'s other town words stay', async () => {
  const source = readFileSync(new URL('../../gev/src/ui/omnibarEnter.js', import.meta.url), 'utf8'), [words] = /new Set\(\[\s*'bike'[\s\S]*?\]\)/.exec(source), built = words.replace(/\s+/g, '').replace('newSet', 'new Set').replace(',]', ']');
  const set = (code) => [...new Function(`return ${code}`)()];
  assert.ok(set(built).includes('rain')); assert.deepEqual(set(rebrand(built)), set(built).filter((w) => w !== 'rain'));
});
test('small phone overlaps of batch 13: nothing under Privacy and Contact, the credit not on our logo, the button not on the station card', async () => {
  const m = await import('../../ops/deploy/rebrand-dist.mjs'), inside = (css, query) => { const at = css.indexOf(query); let depth = 0, end = at; do { if (css[end] === '{') depth++; if (css[end] === '}') depth--; end++; } while (depth || css[end - 1] !== '}'); return css.slice(at, end); };
  assert.ok(m.PRIVACY_CSS.endsWith('body.mobile-shell[data-mobile-sheet="more"] #global-loading-status:not([data-state=error],[data-state=retry],[data-state=key-required]){display:none!important}'), 'routine messages only: an error still shows');
  assert.ok(inside(m.SIDEWAYS_FIXES, '@media (max-height:500px) and (pointer:coarse)').includes('}body.mobile-shell:is([data-mobile-sheet="layers"],[data-mobile-sheet="more"]) #title-bar{visibility:hidden!important}'), 'sideways only; with Context open the logo stands free');
  const side = inside(m.TOUR_CSS, '@media (max-height:500px)');
  assert.ok(side.includes('body.mobile-shell.cockpit-orbit #ga-tour-dock:has(>#ga-tour-say:empty){top:16px}'), 'sideways, in the station ride, without words');
  assert.ok(side.indexOf('{top:78px}') < side.indexOf('{top:16px}'));
  const gev = (p) => readFileSync(new URL('../../gev/' + p, import.meta.url), 'utf8');
  assert.match(gev('src/ui/styles/status.css'), /#global-loading-status/); assert.match(gev('index.html') + gev('src/ui/styles/mobile-shell.css'), /title-bar/);
});
test('a repair of batch 12 or 13 that matched never, or twice, stops the build', async () => {
  const { problems, MUST, ONCE } = await import('../../ops/deploy/check-built-map.mjs');
  const d = mkdtempSync(join(tmpdir(), 'once-'));
  copyFileSync(new URL('../../site/public/logo.svg', import.meta.url), join(d, 'logo.svg'));
  const bad = (text) => { writeFileSync(join(d, 'a.js'), `${MUST.join('\n')}\n${text}`); return problems(d); };
  assert.deepEqual(bad(LANDED), []);
  for (const mark of ONCE) for (const [text, n] of [[LANDED.replace(mark, ''), 0], [LANDED + mark, 2]]) assert.deepEqual(bad(text), [`in the built map ${n} times, must be once: ${mark}`]);
});
