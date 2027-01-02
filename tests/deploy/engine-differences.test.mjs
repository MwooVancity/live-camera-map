// R1: every way the hosted map differs from the engine is in data/engine-differences.json (derived here from the config files).
// R2: every /api route of the engine is allowed by the proxy or listed there. Unlisted AND stale entries fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TOUR_JS, HIDE_AI_BUTTONS, HIDE_STORIES_POPUP, PHONE_LAYER_LIST, GREEN_LAYERS_TAB, sidewaysPhone, BRAND, PRIVACY_LINK, PRIVACY_CSS, ABOUT_LINK, NO_PICTURE, rebrand, SIDEWAYS_FIXES, PHONE_BRIDGE, PHONE_HELP_JS, deferEngine, PHONE_CUTS, LAYER_CHECK_CSS, READABLE_DIM, sharpGlobe, OPEN_PICTURES, LABEL_TAPS, EMPTY_BRIEF, STORIES_PHONE, RIDE_CORNER, SCENE_STOP, SEARCH_LIST_ASIDE, HERO_WORDS, SMALL_SLIPS, RIDE_PLATES } from '../../ops/deploy/rebrand-dist.mjs';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replace(/\r\n/g, '\n');
const allow = JSON.parse(read('data/proxy-allowlist.json'));

function configDifferences() {
  const out = [];
  for (const f of ['docker-compose.yml', 'docker-compose.preview.yml']) {
    const gev = read('ops/deploy/' + f).split(/\n {2}gev:\n/)[1].split(/\n {2}proxy:\n/)[0];
    for (const [, k] of gev.matchAll(/^ {6}([A-Z][A-Z0-9_]+):/gm)) if (k !== 'context') out.push('env:' + k);
    if (/^\s+extra_hosts:/m.test(gev)) out.push('env:extra_hosts');
  }
  for (const [, k, v] of read('ops/deploy/gev-exclusion.env').matchAll(/^([A-Z0-9_]+)=(.*)$/gm))
    if (k === 'GEV_LIBRARY_DISABLE') out.push(...v.split(',').map((id) => 'library-off:' + id));
    else out.push(k === 'GEV_LIBRARY_ENABLE' ? 'env:' + k : `env:${k}=${v}`);
  const vite = read('ops/deploy/gev-static.vite.config.mjs').replace(/^\s*\/\/.*$/gm, '');
  const packed = "return { ...config, plugins: [...config.plugins, packedFilesPlugin()] };"; // the one addition allowed
  if (vite.includes(packed)) out.push('serve:packed-files');
  if (!vite.includes("const config = typeof base === 'function' ? await base(env) : base;") || /plugins|alias|define|stub/.test(vite.replace(packed, ''))) out.push('vite:config-changed');
  for (const [, selector] of (HIDE_AI_BUTTONS + HIDE_STORIES_POPUP).matchAll(/([^{}]+)\{display:none[^}]*\}/g))
    out.push(...selector.split(',').map((s) => 'hide:' + s.trim()));
  if (PHONE_LAYER_LIST) out.push('fix:phone-layer-list');
  if (GREEN_LAYERS_TAB) out.push('style:green-layers-tab');
  if (sidewaysPhone('@media (max-width: 720px){') !== '@media (max-width: 720px){') out.push('fix:sideways-phone');
  if (SIDEWAYS_FIXES.includes('--mobile-sheet-max-height')) out.push('fix:sideways-layer-list');
  if (SIDEWAYS_FIXES.includes('has-results')) out.push('fix:sideways-search');
  if (SIDEWAYS_FIXES.includes('.corner-picker-popup{') && SIDEWAYS_FIXES.includes('#hStories{')) out.push('fix:sideways-menus');
  if (PHONE_BRIDGE) out.push('fix:phone-bridge-view');
  if (rebrand('if(!l.value||c.contains(P.target))return;e.clearSightingSelection()}').includes('ga-animal-kept')) out.push('fix:animal-card-kept');
  if (PHONE_HELP_JS.includes('ga-in-sight') || BRAND.some(([, to]) => String(to).includes('ga-list-stays'))) out.push('fix:radio-missions-in-sight');
  if (rebrand('r.searchParams.set("q",String(e??""))').includes('ga-hospitals-in')) out.push('fix:hospitals-in-a-city');
  if (PHONE_HELP_JS.includes('ga-place-pin') || rebrand('{"precise-place":250}').includes('ga-place-range')) out.push('fix:picked-place-marked');
  if (rebrand('n.flyToBounds({center:Fe(e.lon,e.lat,Math.max(0,i),{x:0,y:0,z:0}),').includes('ga-plane-in-view')) out.push('fix:picked-plane-in-view');
  if (READABLE_DIM.includes('--text-dim:')) out.push('fix:readable-dim-text');
  if (deferEngine('<script src="/cesium/Cesium.js">').includes('defer')) out.push('fix:fast-first-picture');
  if (PHONE_HELP_JS.includes('ga-no-map')) out.push('fix:no-map-message');
  if (PRIVACY_LINK) out.push('style:privacy-link');
  if (ABOUT_LINK) out.push('style:contact-link');
  if (rebrand('Satellites (TLEs and SATCAT): CelesTrak (').startsWith('Orbital data')) out.push('fix:provider-credits');
  if (read('ops/deploy/adsblol-key.mjs').includes('globalThis.fetch = withIdentity(')) out.push('brand:server-identity');
  if (PHONE_CUTS.includes('.visual-presets__chip.unavailable{display:none')) out.push('owner:dead-map-choices');
  if (PHONE_CUTS.includes('local-adsb') || rebrand(':r&&r!==c||i.length&&!i.includes(t.id)||').includes('ga-no-usb-row')) out.push('owner:phone-no-usb-radio');
  assert.match(PRIVACY_CSS, /body\.mobile-shell #ga-links\{[^}]*z-index:160\}/); // the engine's sheet backdrop is 155: below it a tap only closes the panel
  assert.match(PRIVACY_CSS, /#ga-links\{top:4px;left:auto;right:112px;flex-direction:row\}/); // sideways: Privacy sits beside Close, never on the panel's title
  assert.match(read('ops/proxy/nginx.allowlist.conf'), /gzip_types [^;]*model\/gltf-binary/); // 3D models travel compressed
  if (read('ops/proxy/nginx.allowlist.conf').includes('https://static.cloudflareinsights.com')) out.push('owner:visit-counter');
  if (read('ops/proxy/nginx.allowlist.conf').includes('proxy_cache flights;')) out.push('owner:shared-planes');
  const conf = read('ops/proxy/nginx.allowlist.conf').replace(/^\s*#.*$/gm, '');
  if (conf.includes('proxy_cache $frame_cache;')) out.push('serve:camera-pictures-10s');
  if (/\(models\|sprites\)\/" "public, max-age=/.test(conf)) out.push('serve:models-one-day');
  if (conf.includes('add_header X-Feed-Source')) out.push('serve:ship-feed-name');
  if (/return 301 https:|add_header (Strict-Transport-Security|X-Robots-Tag)/.test(conf)) out.push('serve:https-and-headers');
  for (const [, zone] of read('ops/proxy/nginx.allowlist.conf').matchAll(/^\s*limit_req zone=(\w+)/gm)) out.push('limit:' + zone);
  if (read('ops/deploy/rebrand-dist.mjs').includes('shareTags(readFileSync(index')) out.push('owner:share-preview');
  if (read('ops/deploy/rebrand-dist.mjs').includes('writeFileSync(join(dir, PHONE_HELP_FILE), PHONE_HELP_JS)')) out.push('owner:phone-help');
  if (TOUR_JS.includes('Show me something') && read('ops/deploy/rebrand-dist.mjs').includes('appendFileSync(join(dir, PHONE_HELP_FILE), TOUR_JS)')) out.push('owner:show-me-button');
  if (BRAND.some(([, to]) => typeof to === 'function' && to('', 'u', 'e').includes(NO_PICTURE))) out.push('fix:no-picture-reason');
  if (rebrand('Regional sample · 250 nm radius · cells from visited views over {minutes} min').startsWith('Red:')) out.push('fix:gnss-plain-words');
  if (rebrand('function D(e,t){if(!v)throw Error(`geoid.js: geoidHeight() called').includes('gaGeoid')) out.push('fix:elevation-sea-level');
  if (rebrand('.cockpit-altitude-rim-scale>span{top:calc(50% + (var(--slot) * 8%));transform:rotateZ(calc(var(--slot) * -1.7deg));').includes('ga-altitude-up')) out.push('fix:altitude-scale-up');
  if (rebrand('"LOAD FAILED"') !== '"LOAD FAILED"') out.push('fix:unavailable-wording');
  if (/ga-(wild-zoom|no-storms|overlay-row)/.test(rebrand('!e.query&&a(e.viewer)>4e5?(c.status=`zoom-in`, {empty:!(!l||l.unavailable||l.storms.length)} zoomHint:e.zoomHint,zoomHintAboveM:R,updateInterval:0,init(e){n=e}{pictureOnly:!0,error:Z(a,o)'))) out.push('fix:rows-say-why-empty');
  if (rebrand('source:Ne(),lastUpdate:A,loading:j&&Le()&&!z().some(').includes('ga-aq-near')) out.push('fix:air-quality-zoom-in');
  if (rebrand('placeholder:K(U)(`Search places, layers, flights…`)').includes('ga-hint-fits')) out.push('fix:search-hint-fits');
  if (/ga-(camera-let-go|video-in-view)/.test(read('ops/deploy/rebrand-dist.mjs'))) out.push('fix:camera-video-ends');
  if (rebrand('function V5r(e){var t;return pe(fJ((t=pJ(bt(e)))==null?void 0:t.heading))}').includes('ga-compass')) out.push('fix:compass-north');
  if (sharpGlobe('terrainDetail:.6,') === 'terrainDetail:1,' && read('ops/deploy/rebrand-dist.mjs').includes('sharpGlobe(sidewaysPhone(named))')) out.push('owner:sharp-globe');
  if (rebrand('e.features.forEach((e,n)=>{let a=d(e.description),o=(a==null?void 0:a.atMs)??null;').includes('ga-ghost-undated')) out.push('fix:ghostmaps-undated');
  if (rebrand('{class:`ui-icon material-symbols-outlined`,').includes('notranslate') || rebrand('class:Ef([`data-toggle-btn`,').includes('notranslate')) out.push('fix:browser-translation');
  if (RIDE_CORNER) out.push('fix:ride-corner');
  if (BRAND.length) out.push('rebrand:names-and-logo');
  out.push('strip:' + /const RESTRICTED_NAME = \/(.*)\/;/.exec(read('ops/deploy/rebrand-dist.mjs'))[1]);
  if (!allow.routes.some((r) => r.methods.includes('POST'))) out.push('proxy:no-POST');
  // the engine builds this address at run time (adsbdb/<kind>/), so it is probed by name; allowing it again makes the entry stale
  if (!allow.routes.some((r) => new RegExp(r.pattern).test('/api/adsbdb/route/BAW1'))) out.push('proxy:/api/adsbdb/route');
  if (EMPTY_BRIEF || rebrand('this.briefPageIndex=(Number(e)%r+r)%r;').includes('ga-no-empty-brief')) out.push('fix:cockpit-empty-pages');
  if (rebrand('(t-o)/.29999999999999993));').includes('ga-cloud-cut') || rebrand('{return Number.isFinite(e)?Math.max(0,Math.min(100,e))/100:1}').includes('ga-cloud-veil')) out.push('fix:cloud-picture');
  if (rebrand('{west:110,south:-25,east:0,north:80}').includes('ga-lightning-view')) out.push('fix:lightning-view');
  if (rebrand('{kind:`xyz`,url:e.urlTemplate,').includes('tileSize')) out.push('fix:sharp-sea-marks-pistes');
  if (LABEL_TAPS.length) out.push('fix:name-opens-its-own-thing');
  if (rebrand('j=l.kind===`aircraft`&&V(c==null?void 0:c.aircraftClass)||null').includes('ga-no-type')) out.push('fix:unknown-plane-type');
  if (rebrand('traffic:Object.freeze({costMb:10.5,dwell:`short`,constrained:!0,roles:Object.freeze([null,null,null,null,null,null,`on`])})').includes('ga-no-fake-cars')) out.push('fix:no-fake-cars');
  if (rebrand('else w.select({layerId:e.layerId,id:o,lon:e.longitude})}').includes('ga-news-link')) out.push('fix:news-pin-link');
  if (rebrand('let a=e.topHit,o=a?w(a):null;if(typeof o==`string`&&o.startsWith(N)){let[e,t]=o.slice(N.length).split(`~`)').includes('ga-news-near')) out.push('fix:news-near-tap');
  if (rebrand('place:H(e.place,80),precision:H(e.precision,16)').includes('ga-news-place')) out.push('fix:news-place-guess');
  if (rebrand('((t=e.pins)==null?void 0:t.length)>0&&e.pins.every(n=>n.precision==="country")').includes('ga-news-pins')) out.push('fix:news-country-badges');
  if (/ga-radar/.test(rebrand('"alpr-cameras":W(`Mapped ALPR Cameras`)'))) out.push('fix:rain-radar-us');
  if (/ga-radar-past/.test(rebrand('timeCapable:p=e=>e===`satellites`,')) || BRAND.some(([, to]) => String(to).includes('/*ga-play*/'))) out.push('fix:time-bar-play');
  if (rebrand('basin:nt("Basin"),value:nt("Index")').includes('ga-reading')) out.push('fix:reading-label');
  if (read('ops/deploy/rebrand-dist.mjs').includes('ga-alpr-empty')) out.push('fix:alpr-empty-tiles');
  if (rebrand('t("Loading Google 3D Tiles...")').includes('Loading the map')) out.push('fix:loading-text');
  if (rebrand('??`dam`,x:e.globeDotsLimit??0,').includes('??1000')) out.push('style:dam-dots');
  if (/ga-small-country/.test(rebrand('function V(e,t,n,r=[]){if(Array.isArray(r)&&(r.includes(`country`)||r.includes(`continent`)||r.includes(`macro_region`)||r.includes(`maritime_basin`)))return e;'))) out.push('fix:small-country-view');
  if (read('ops/deploy/map.Dockerfile').includes('visitor-limit.mjs /app')) out.push('fix:visitor-limit');
  if (read('ops/deploy/visitor-limit.mjs').includes('[VIDEO_FILE, moreVideo]')) out.push('fix:camera-video-places');
  if (/ga-iss/.test(rebrand('function u(e,t,r){if(!r||t.length<2||t.startsWith(`>`))return e;')) && /ga-exact-name/.test(rebrand('.filter(e=>{var t;return((t=e.identity)==null?void 0:t.layerId)===`military-installations`&&r(e.label)})'))) out.push('fix:search-iss');
  if (rebrand(':L.value===`stalled`?`stalled`:`loading`').includes('ga-late')) out.push('fix:camera-says-no-picture');
  if (rebrand('![t.name,t.englishName].join(` `).toLocaleLowerCase().includes(a)').includes('ga-list-words')) out.push('fix:layer-list-words');
  if (rebrand('p.skipLabel=d||C&&!o,r[i++]=p};if(C){').includes('ga-no-fire-wall')) out.push('fix:no-wall-of-fire-brackets');
  if (rebrand('.liveRun(`directions`)&&(h().catch(()=>{}),e.origin===`voice`&&o())').includes('ga-directions-form') || LAYER_CHECK_CSS.includes('[data-place-picking]')) out.push('fix:directions-form');
  if (rebrand('async suggest(a,{signal:o}={}){').includes('ga-coordinates')) out.push('fix:directions-coordinates');
  if (rebrand('o=Math.max((r.north-r.south)*K,e*K*t)}else{').includes('ga-route-in-view')) out.push('fix:route-in-view');
  if (LAYER_CHECK_CSS.includes('.cctv-preview__expand{')) out.push('fix:camera-expand-logo');
  if (LAYER_CHECK_CSS.includes('.close-up-map__credit--imagery')) out.push('fix:card-map-credit');
  if (LAYER_CHECK_CSS.includes('.entity-hero--docked')) out.push('fix:docked-bar-whole');
  if (LAYER_CHECK_CSS.includes('#cesiumContainer') || rebrand('{return e>0&&e<=A?e/2:0}').includes('ga-map')) out.push('fix:map-above-sheet');
  if (/ga-fire/.test(rebrand('e._standIn?null:v(t.drawHit);c?_(c):i||T(); c({kind:`fire`,id:x});'))) out.push('fix:fire-tap');
  if (rebrand('L.setParams({station:a.reading.id})').includes('ga-air-card')) out.push('fix:air-station-card');
  if (rebrand('scopeText:w?U(`None in view`):x,divider:e.scope===`overhead`?U(`Beyond {n} km`,{n:d(z.value)}):U(`Beyond the view`)').includes('ga-sat-range')) out.push('fix:satellites-beyond-range');
  if (/ga-air-(group|closer)/.test(rebrand('a=Math.max(.15,(n-t)*.2); o=!t||P(a)<P(t)&&a.north-a.south<t.north-t.south'))) out.push('fix:air-group-opens');
  if (rebrand('return{features:r,positions:i.positions,over:a}').includes('ga-ghost-safe')) out.push('fix:ghostmaps-allow-list');
  if (rebrand('return!a||n&&(!/^\\d+$/.test(n)||x.some(').includes('ga-no-code-title')) out.push('fix:codes-as-names');
  if (rebrand('{id:c.label||c.id||s.key,label:c.label||null,routeId:c.routeId||null,mode:s.mode||null,key:s.key,route:c.routeId&&l?cI(l,c.routeId):c.routeId||null}').includes('ga-vehicle-number')) out.push('fix:transit-card');
  if (rebrand('{sighting:5e3,shipwreck:4e3,}').includes('ga-wreck')) out.push('fix:wreck-fly-to');
  if (/ga-launch/.test(rebrand('e.isolated=t?e.launchId===t:e.id.startsWith(`rocket-launch:`) n.overlays.missionAnchorVisible(r,s,t.launchId,e._selectedLaunchId) u=i.reduce((e,t)=>Math.max(e,B(a,t)),0);l=Math.max(u/Math.max(Math.sin(c),.1),18e6)'))) out.push('fix:launch-tap');
  if (rebrand('e.value===t&&g===t?n(t,x.currentTarget.querySelector(`.pin-thumb`)):0').includes('ga-play-first-tap')) out.push('fix:story-play-first-tap');
  if (rebrand('if(e<=2e3&&!t){let t=Math.max(0,(i-s.at)/1e3),n=j*e+M*t;c=s.h+Math.max(-n,Math.min(n,a-s.h))}').includes('ga-train-ground')) out.push('fix:train-under-ground');
  if (BRAND.some(([, to]) => String(to).includes('ga-docked-still'))) out.push('fix:docked-still-not-live');
  if (SEARCH_LIST_ASIDE) out.push('fix:search-list-aside');
  if (HERO_WORDS) out.push('fix:words-on-the-plane');
  if (SCENE_STOP) out.push('fix:scene-stop-in-sight');
  if (rebrand('l={nauka:i,zarya:a,poisk:o,cupola:a,kibo:a,docked:s};').includes('ga-iss-ride')) out.push('fix:iss-ride-is-the-iss');
  if (rebrand('ROboUHfPUrU M3HKLzjvKPc') !== 'ROboUHfPUrU M3HKLzjvKPc') out.push('fix:nasa-stream-ids');
  if (STORIES_PHONE) out.push('fix:stories-phone-overlaps');
  if (rebrand('camera:{lat:n.lat,lon:n.lon,alt:n.alt,heading:n.heading||0,pitch:n.pitch||-40,').includes('ga-story-down')) out.push('fix:story-shows-its-place');
  if (rebrand('.gev-view>:not(#cesiumContainer):not(#gev-stories)').includes('#render-failure')) out.push('fix:story-reload-message');
  if (rebrand('return v||E(F(o)),o}function me(e){return he()?new Promise(t=>{S={overLimit:e},F()}):0}function he(){var e,t;i==null||(e=i.setPanelCollapsed)').includes('ga-import-error')) out.push('fix:import-error-seen');
  if (/appendFileSync\(join\(dir, PHONE_HELP_FILE\), PHONE_DRAW_JS\)/.test(read('ops/deploy/rebrand-dist.mjs'))) out.push('fix:draw-on-a-phone');
  if (BRAND.some(([, to]) => String(to).includes('ga-no-throw'))) out.push('fix:drag-does-not-throw-map');
  // batch 16
  if (rebrand(',b=e=>y.fire({kind:e}),x=ro({scene:e,widget:r').includes('ga-fresh-aim')) out.push('fix:view-stays-after-a-flight');
  if (read('ops/deploy/rebrand-dist.mjs').includes('writeFileSync(join(dir, START_FILE), START_JS)')) out.push('fix:older-browsers');
  if (BRAND.some(([, to]) => /ga-(zoom-area|no-equator|draped-far)/.test(String(to)))) out.push('fix:library-goes-there');
  if (BRAND.some(([, to]) => /ga-(no-badge|from-middle)/.test(String(to)))) out.push('fix:nearest-is-nearest');
  if (BRAND.some(([, to]) => /ga-(replay-height|mission-name)/.test(String(to)))) out.push('fix:rocket-card');
  if (SMALL_SLIPS) out.push('fix:small-slips');
  if (BRAND.some(([, to]) => String(to).includes('ga-same-place'))) out.push('fix:search-goes-where-its-list-says');
  // batch 18
  if (BRAND.some(([, to]) => /ga-still-mouse/.test(String(to)))) out.push('fix:rocket-card-closes-in-place');
  if (BRAND.some(([, to]) => /ga-story-alone/.test(String(to)))) out.push('fix:story-keeps-its-layers');
  if (rebrand('{label:W(`Clear`),icon:`sunny`}').includes('Clear sky')) out.push('fix:clear-sky-word');
  if (BRAND.some(([, to]) => /ga-library-words/.test(String(to)))) out.push('fix:library-search-words');
  if (BRAND.some(([, to]) => /ga-frame-first/.test(String(to)))) out.push('fix:on-screen-is-drawn-first');
  if (BRAND.some(([, to]) => /ga-(whole-area|fly-to-area)/.test(String(to)))) out.push('fix:whole-area-in-view');
  if (RIDE_PLATES) out.push('fix:ride-plates');
  return out;
}

const files = (dir) => readdirSync(new URL(dir, root), { recursive: true }).map((f) => dir + String(f).replaceAll('\\', '/'))
  .filter((f) => /\.js$/.test(f) && !/\.test\.|fixture/i.test(f));
// comment lines are not routes (12-22: a comment in the engine's singapore.js quoted an upstream address)
const literals = (dir) => files(dir).flatMap((f) => [...read(f).replace(/^\s*(\/\/|\*|\/\*).*$/gm, '').matchAll(/['"`](\/api\/[A-Za-z0-9_/-]+)/g)].map((m) => m[1]));
// A server path (mount) is open when anything under it is; a client path must be open itself, unless it ends in "/" (an id follows).
const BASES = ['/api/rail', '/api/rail/updates', '/api/transit', '/api/mapillary/tiles']; // client string prefixes, never requested bare
function deniedRoutes(serverPaths, clientPaths) {
  const mounts = new Set(serverPaths.map((p) => p.split('/')[2]));
  const trim = (p) => p.replace(/\/$/, '');
  const client = clientPaths.filter((p) => mounts.has(p.split('/')[2]));
  const res = allow.routes.filter((r) => r.methods.includes('GET') || r.methods.includes('POST')).map((r) => new RegExp(r.pattern));
  const probes = allow.routes.map((r) => r.probe.split('?')[0]);
  const open = (p) => res.some((re) => re.test(p));
  const under = (p) => probes.some((q) => q.startsWith(p + '/')) || ['/abc123', '/x/y', '/status', '/type/abc123'].some((s) => open(p + s));
  const denied = [...serverPaths.map(trim).filter((p) => !open(p) && !under(p)), ...client.filter((p) => !BASES.includes(p) && !open(trim(p)) && !(p.endsWith('/') && under(trim(p)))).map(trim)];
  return [...new Set(denied)].map((p) => 'proxy:' + p);
}

export function problems(derived, listed) {
  return [
    ...derived.filter((id) => !listed[id]).map((id) => 'unlisted difference from the engine: ' + id),
    ...Object.keys(listed).filter((id) => !derived.includes(id)).map((id) => 'stale entry, no longer a difference: ' + id),
    ...Object.entries(listed).filter(([, e]) => !['licence', 'safety', 'brand', 'no-key', 'broken', 'owner'].includes(e.reason)).map(([id]) => 'bad reason: ' + id),
  ];
}

const listed = JSON.parse(read('data/engine-differences.json')).differences;
const server = literals('gev/server/'), client = literals('gev/src/');
const derived = () => [...new Set([...configDifferences(), ...deniedRoutes(server, client)])];

test('R1 + R2: every difference from the engine is listed, none stale', () => {
  assert.ok(server.length > 40, 'engine server routes not found: is gev/ cloned?');
  assert.deepEqual(problems(derived(), listed), []);
});
test('our own changes on top of the engine only go down (Mike 12-30: stay close to the repo): one in, one out; lower the number when one is deleted, never raise it', () => {
  const ours = Object.values(listed).filter((d) => ['broken', 'owner', 'brand'].includes(d.reason)).length;
  assert.equal(ours, 109); // 01-02, batch 28: +1, a fault of the repo: closing a rocket's card on a computer threw the map to another launch (Mike is told). 01-02, batch 27: +1, a fault of the repo everyone who plays a story meets: its last picture filled with planes that are not in it (Mike is told). 01-02, batch 26: -2, dead weight: a screen reader's name for a dock whose voice button we hide, and the phone's tabs lifted onto the keyboard, which the engine covers on purpose. 01-02, batch 25: +1, a fault of the repo in every language but English: a clear sky was called Erase (Mike is told). 01-02, batch 24: +1, a fault of the repo: the library's search promises a country and found nothing for Sweden or the Netherlands (Mike is told). 01-01, batch 22: +1: the first files are packed better, a slow phone waits about 5 s less (Mike is told). 01-01, batch 21: +1, a fault of the repo met by the blind tester: big sets left out what one looks at (Mike is told); Next camera was taken out again, the review saw it do nothing on a phone and harm on a computer. 01-01, batch 18: +2, each a fault of the repo a visitor meets within ten seconds: a tap on a warning area filled the screen with one colour, and the cockpit's numbers could not be read over sand or concrete. Nothing dead was left to pay with (Mike is told). 01-01, batch 17: one in, one out: in, "shipwrecks near Dover" goes to the Dover its list names; out, our bigger buttons in the phone's layer list, the engine gives them room for a finger itself now (Mike is told). 01-01, batch 16: +6, each a fault of the repo the blind tester met: the map jumps back after a flight, old browsers, library ZOOM, NEAREST, the rocket card, small slips (Mike is told). 01-01, batch 15: +2: the list of suggestions leaves the map while a search runs, the words on a plane's card stand on a dark plate (Mike is told). 01-01: +1: a ride on the Space Station is called the Space Station, not Nauka with a Russian flag (Mike is told). 01-01, batch 14: +2: the Elevation tile counts from the sea, the altitude scale has its higher numbers higher up (Mike is told). 01-01, batch 12: +3: a camera without a picture says so, the layer list knows everyday words, no wall of brackets over the fires (each a fault of the repo a visitor meets within ten seconds; Mike is told). 01-01: +1, more than two cameras play at once for all visitors (Mike is told). 01-01: +4: ISS in the search, months-old floods called current, Monaco shown as empty sea, all visitors on one allowance (Mike is told). 01-01: -1, the engine backs its credit line itself. the reason of each one stands in data/engine-differences.json. Batch 7, 12-31: +1, a tapped group of air quality dots comes apart (nothing dead left to pay with, Mike is told). 12-31: +1, the bar of a docked camera is whole on a phone (the same). 12-31: +1, NASA's live video plays again (the same). 12-31: +2, a place picked in the search has a pin and its streets round it, a picked plane is on the screen (the same)
});
test('every refused camera prefix is one the engine makes, and the engine has no camera of 511WI or 511 Alaska (both forbid it)', () => {
  const engine = [...files('gev/server/providers/cctv/'), 'gev/server/providers/cctv.js'].map(read).join('\n');
  const made = new Set([...engine.matchAll(/`([a-z][a-z0-9]*(?:-[a-z]+)*-)\$\{/g)].map((m) => m[1]));
  assert.ok(made.has('tfl-'), 'engine camera ids not found: is gev/ cloned?');
  assert.deepEqual(OPEN_PICTURES.slice(4, -1).split('|').filter((p) => !made.has(p)), []);
  const packs = readdirSync(new URL('gev/config/', root)).filter((f) => f.endsWith('.json')).map((f) => read('gev/config/' + f)).join('\n');
  assert.doesNotMatch(engine + packs, /511wi\.gov|511\.alaska\.gov/i, 'a camera source that forbids this use: refuse its id prefix in OPEN_PICTURES, the proxy and data/proxy-allowlist.json');
});
test('FIXTURE: a new engine route fails with its name', () => {
  const v = problems([...configDifferences(), ...deniedRoutes([...server, '/api/brand-new'], client)], listed);
  assert.deepEqual(v, ['unlisted difference from the engine: proxy:/api/brand-new']);
});

test('the gauge label fix is listed with its reason', () => {
  assert.equal(JSON.parse(readFileSync(new URL('../../data/engine-differences.json', import.meta.url), 'utf8')).differences['fix:reading-label']?.reason, 'broken');
});

test('the plate-reader fix is listed with its reason', () => {
  assert.equal(JSON.parse(readFileSync(new URL('../../data/engine-differences.json', import.meta.url), 'utf8')).differences['fix:alpr-empty-tiles']?.reason, 'broken');
});

test('the loading text fix is listed with its reason', () => {
  assert.equal(JSON.parse(readFileSync(new URL('../../data/engine-differences.json', import.meta.url), 'utf8')).differences['fix:loading-text']?.reason, 'broken');
});

test('the sideways menu fix is still in the build', () => {
  assert.ok(configDifferences().includes('fix:sideways-menus'));
});
