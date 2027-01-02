// Renames God's Eye View to God's Atlas in a built engine folder (server preview build), after removing restricted files and
// failing if restricted data is still in it (the container build stops: no map rather than a map with restricted data). Usage: node ops/deploy/rebrand-dist.mjs <dist folder>. Cesium files and the licence are skipped.
// A changed file under assets/ gets a new name (12-13): Cloudflare caches assets/ for a year by name, so a rebrand change under
// the old name never reached visitors (ships credit stayed "AISStream.io" at the edge). Files that point at a renamed file change
// too, so they are renamed in turn until nothing changes. index.html is served no-cache, so it picks up the new names at once.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, renameSync, statSync, writeFileSync, existsSync, copyFileSync, rmSync, appendFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const walk = (d) => readdirSync(d).flatMap((e) => { const p = join(d, e); return statSync(p).isDirectory() ? walk(p) : [p]; });

// Map wording. Owner 2026-12-06: "We're not God's eye view, we're God's atlas. Change it all." The built copy's visible
// name becomes God's Atlas; credit stays on the site footer and /globe/. GEV is MIT: upstream files untouched, the built copy
// is edited, licence ships as /LICENSE-engine.txt (shipLicence below; that file is never rebranded).
export const BRAND = [
  [/made for God's Eye View(?=; dimensions from )/g, 'made by the open-source project this map runs on'], // a credit must stay true: the station model is theirs, not ours
  [/God('|&#39;|&#x27;|’|\\')s Eye(?: View)?(?![\w-])/g, (_, q) => `God${q}s Atlas`], // keeps the original apostrophe form, so quoting in HTML/JS stays valid
  [/Live spatial intelligence in the browser\./g, 'Official traffic cameras and live world data on one map.'],
  // ships come from Open Waters since 12-13 (AISSTREAM_URL in compose); their permission asks for this exact credit (data/source-permissions.json openwaters-ais)
  [/Live vessels \(AIS\): <a href="https:\/\/aisstream\.io" target="_blank" rel="noopener">AISStream\.io<\/a>/g, 'Vessel positions: <a href="https://openwaters.io/ais/" target="_blank" rel="noopener">Open Waters AIS</a>'],
  // 12-21 phone try: the ship card and layer row still named AISStream as the source of Open Waters data (exact quoted word only)
  [/(["'`])AISStream\1/g, '$1Open Waters AIS$1'],
  // 12-21 every-layer run: story cards said "GEV · Map scene" and "by GEV"
  [/(creator:\s*)(["'`])GEV\2/g, '$1$2Atlas$2'],
  [/GEV Stories/g, 'Map Stories'],
  [/Talk to GEV/g, 'Talk to the map'],
  [/\bask GEV\b/g, 'ask the map'],
  [/\bAsk GEV\b/g, 'Ask the map'],
  [/\bMessage GEV\b/g, 'Message the map'], [/\bOpen(ed)? in GEV\b/g, 'Open$1 in the map'], [/\bOpen this moment in GEV\b/g, 'Open this moment in the map'],
  // 12-21 bug hunt P5-3: short-form brand in English labels a visitor can read (exact phrases only: a bare GEV is also a code name and must stay)
  [/\bA GEV scene\b/g, 'A map scene'], [/\bGEV scene\b/g, 'Map scene'], [/\bA scene you made in GEV\b/g, 'A scene you made in the map'],
  [/computed by GEV\b/g, 'computed by the map'], [/adapted by GEV\b/g, 'adapted by the map'],
  [/\bBack to GEV\b/g, 'Back to the map'], [/\bGEV CHAT\b/g, 'MAP CHAT'], [/\bGEV Story\b/g, 'Map Story'],
  // the header wordmark is split in two pieces ("GOD'S EYE " + accent "VIEW"), which the rule above misses (seen live 2026-12-11, SPEC S28)
  [/GOD('|\\')S EYE (?=["<`])/g, (_, q) => `GOD${q}S `], // engine 12-16 (Vite 8) writes text in backticks
  // two forms only: the built script (header and Stories, whatever quote the build writes) and the loading screen in index.html
  [/((?:(["'`])title-accent\2\}|\((["'`])b\3,null),(["'`]))VIEW\4/g, '$1ATLAS$4'], [/(<span class="title-accent">)VIEW(?=<\/span>)/g, '$1ATLAS'],
  // new engine tagline (seen in the 12-16 browser-run screenshot, SPEC S28)
  [/YOUR WINDOW TO THE WORLD/g, 'LIVE PLANES, SHIPS AND CAMERAS'], [/Your window to the world/g, 'Live planes, ships and cameras'],
  // 12-22 lost-visitor pass: the news source label is in backticks in the built script, so the old quoted rule missed it
  [/(["'`])GEV news\1/g, '$1Map news$1'],
  // owner 12-22: no welcome card. Its own off switch (?welcome=0) is always on, so nobody gets it, also not where the browser blocks site storage.
  [/([\w$]+)\.get\((["'`])welcome\2\)===(["'`])0\3/g, '!0/*ga-no-welcome*/'],
  // we have no TomTom key, so say what the visitor sees, not that a service failed
  [/SIMULATED — (traffic service unreachable|add TomTom key for live)/g, 'SIMULATED — no live traffic data'],
  [/Simulated \(no TomTom key\)/g, 'Simulated (no live traffic data)'],
  // search offered "Ask the map", which needs a paid AI key and only ever failed. The rows are taken out of the engine's own list
  // (hiding them with CSS left them selectable with the keyboard).
  [/return\{rows:([\w$]+),placeQuery:/g, 'return{rows:(...a)=>{const r=$1(...a),k=r.rows.filter((x)=>!/^(sel-|view-)?ask$/.test(x.kind));return{...r,rows:k,defaultIndex:k.indexOf(r.rows[r.defaultIndex])}},placeQuery:'],
];
// TfL's terms ask for these exact statements (data/source-permissions.json tfl-jamcam-cameras); the engine shows a short form.
BRAND.push([/Contains OS data (©|\\xA9|\\u00A9) Crown copyright and database rights\./gi, (_, c) => `Contains OS data ${c} Crown copyright and database rights 2016 and Geomni UK Map data ${c} and database rights 2019.`]);
// The chat those words promise needs a paid key we do not have, so the search box must not offer it.
BRAND.push([/,? or ask the map(?![\w-])/g, '']);
// 12-31: on an upright phone the box is too narrow for the hint and cut it at "> for...". There it stops at the "·" every language has before "> for commands"; on a wider screen it stays whole.
BRAND.push([/(placeholder:)([\w$]+\([\w$]+\)\((["'`])Search places, layers, flights(?:(?!\3)[^\\])*\3\))/g, '$1$2.split("·",matchMedia("(max-width:480px),(max-height:500px) and (pointer:coarse)").matches?1:9).join("·").trimEnd()/*ga-hint-fits*/']);
// Bluebikes' licence allows the data in our product but not the name without written permission (asked 12-22; data/source-permissions.json gbfs-bluebikes).
BRAND.push([/(["'`])Blue Bikes\1/g, '$1Boston bike share$1']);
// 12-23: a camera whose pictures our proxy refuses showed nothing and was asked again and again. Its picture address becomes a
// drawing that says why, so nothing is requested. Keep the ids in step with /api/cctv/frame/ in ops/proxy/nginx.allowlist.conf.
export const OPEN_PICTURES = '^(?!drivebc-|nyc-|fl-|houston-)';
export const NO_PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#3a4a5a"/><text x="320" y="188" fill="#fff" font-family="sans-serif" font-size="30" text-anchor="middle">Picture not shown: not licensed</text></svg>')}#`; // the # swallows whatever the engine appends
// The template itself, wherever it sits: the minifier folds the engine's two ifs into `return a&&..,b&&..,`url`` (59305665 check: a rule tied to `return` matched nothing).
BRAND.push([/(`\$\{[\w$]+\}\/\$\{encodeURIComponent\(([\w$]+)\.id\)\}\?\$\{[\w$]+(?:\.toString\(\))?\}`)/g, (_, url, camera) => `(/${OPEN_PICTURES}/.test(${camera}.id)?${url}:"${NO_PICTURE}")`]);
// the docked camera counts a picture without a source header as failed; our drawing has none. "synthetic" is an engine frame kind that is never called live.
BRAND.push([/([\w$]+)\.headers\.get\((["'`])x-cctv-source\2\)/g, '($&??($1.url.startsWith("data:")?"synthetic":null))']);
// 12-30: a source that does not answer put a red LOAD FAILED over the map without saying what failed, also over a layer that still drew everything. It now names each layer that has
// nothing to show, in the engine's own detail line (its CSS hides that line for errors); a layer still drawing its last data keeps only the note in its row.
// The word is the one its row uses. On a phone the banner sits in the free strip above our Close button, short of the language button.
BRAND.push([/if\(([\w$]+)\.phase===(["'`])terminal\2\)\{(?=[\s\S]{0,900}?LOAD FAILED[\s\S]{0,120}?let [\w$]+=([\w$]+)\.active;)/g, (rest, state, _, sum) => `if(${state}.phase==="terminal"&&${state}.terminal==="error"){/*ga-failed-names*/let x=${sum}.records.filter((r)=>!r.count&&!r.keyRequired&&((${state}.failedEventIds||[]).includes(r.id)||${state}.activeIds.includes(r.id)&&(r.error||r.unavailable)));return x.length?{state:"error",label:"LOAD FAILED",detail:x[0].label+(x.length>1?" +"+(x.length-1):"")}:null}${rest}`]);
BRAND.push([/(["'`])LOAD FAILED\1/g, '$1UNAVAILABLE$1']);
export const FAILED_NAMES_CSS = '#global-loading-status[data-state=error] #global-loading-detail:not(:empty){display:inline!important}@media (min-height:501px){body.mobile-shell #global-loading-status[data-state=error]{top:58px;max-width:264px}}';
// 12-23: the map had no way to the privacy page. Left of the language button on a desktop. On a phone Privacy and Contact stand in the More panel only (12-31: they floated
// over pins, names and camera pictures), beside Close, one above the other (01-01: in one row they lay on a followed plane; under Close they lay on the panel of a phone under 820 high); sideways in one row. inset-inline mirrors them in Arabic; z-index 160 is above the engine's sheet backdrop (155), where a tap would only close the panel.
// One row for both (12-31): the words have another length in every language. 01-01: the engine's LOADING, REFRESHING and LOAD COMPLETE lay under them: away while More is open; an error, a retry and a missing key stay.
export const PRIVACY_CSS = '#ga-links{position:fixed;inset-inline-end:196px;bottom:14px;z-index:20;display:flex;flex-direction:row-reverse;gap:16px}#ga-links a{padding:4px 6px;border-radius:6px;background:#000a;color:#fff;font:12px/16px sans-serif;white-space:nowrap}body.mobile-shell #ga-links{inset:65px auto auto;inset-inline:62px auto;flex-direction:column;align-items:flex-start;gap:2px;z-index:160}body.mobile-shell #ga-links a{padding:14px 10px}@media (max-height:500px){body.mobile-shell #ga-links{top:4px;left:auto;right:112px;flex-direction:row}}body.mobile-shell:not([data-mobile-sheet="more"]) :is(#ga-privacy,#ga-about){display:none!important}body.mobile-shell[data-mobile-sheet="more"] #global-loading-status:not([data-state=error],[data-state=retry],[data-state=key-required]){display:none!important}';
export const PRIVACY_LINK = '<a id="ga-privacy" data-world-overlay-occluder href="https://godsatlas.com/privacy/" target="_blank" rel="noopener" data-i18n>Privacy</a>';
// Inbox audit 12-24: a provider had no way to reach us from the map. Its phone place is in PRIVACY_CSS. 01-01: both links hide together; Privacy stood alone in the clean view.
export const ABOUT_CSS = ':is(.ui-embed,.cockpit-mode,.scene-playback-mode,.recording-mode,.ui-clean-view,.stories-mode) #ga-links,body:has(#loading-screen:not(.hidden),.corner-picker.is-open,#gev-omnibar.has-results,.omnibar-has-results) #ga-links{display:none!important}';
export const ABOUT_LINK = '<a id="ga-about" href="https://godsatlas.com/about/" data-world-overlay-occluder target="_blank" rel="noopener" data-i18n>Contact</a>';
// 12-31 (engine: src/ui/entityContextBridge.js letGo, src/layers/cctv/projection.js videoNeeded): the X on a camera card hid the card and left its video running, and so did moving away. The engine plays two
// videos at once for all visitors together, so that blocked the next one. The X now lets the camera go, as a tap on the empty map does; with no card open a video plays only while its picture is in view. A docked camera shares that video, so the X then leaves it alone.
// all three places or none: who needs a video, the check at every change of view, and a card opened on a camera out of view
export const videoInView = (code) => { const need = /([\w$]+)=([\w$]+)=>([\w$]+)\._showProjection&&([\w$]+)\(\2\)(?=\|\|)/.exec(code), sync = /function ([\w$]+)\(\)\{for\(let [\w$]+ of [\w$]+\._projectionEntities\)/.exec(code); if (!need || !sync) return code;
  const [whole, needs, id, state, allowed] = need, model = /([\w$]+)\.model\)\.isPrefetchAltitudeAllowed/.exec(code)[1], stop = new RegExp(`if\\(!${allowed.replace('$', '\\$')}(?=\\([\\w$]+\\.camera\\.id\\)\\)\\{\\()`), open = new RegExp(`(${needs.replace('$', '\\$')}\\(([\\w$]+)\\.camera\\.id\\)\\?)([\\w$]+\\(\\2\\))(?=:)`);
  return stop.test(code) && open.test(code) ? code.replace(whole, `${needs}=${id}=>${state}._showProjection&&${model}.model.isPrefetchAltitudeAllowed()&&${state}._viewRecords.some(gaCam=>gaCam.camera.id===${id})/*ga-video-in-view*/`).replace(stop, () => `if(!${needs}`).replace(open, (_, ask, _record, ensure) => `${ask}(${ensure},${sync[1]}())`) : code; };
BRAND.push(
  [/(function [\w$]+\(([\w$]+)\)\{var [\w$,]+;)(?=if\(![\w$]+\(\2\)&&![\w$]+\(\2\)\)return;let [\w$]+=\([\w$]+=([\w$]+)\(\)\)==null[^{}]{0,160};try\{let [^{}]{0,120}\.stopTracking\)==)/g, '$1if($2.layerId==="cctv"&&!document.querySelector(\'.docked-view[data-kind="camera"]\')){let gaCams=$3()?.layers?.get?.("cctv")?.module,gaNow=gaCams?.getUIState?.();gaNow?.enabled&&gaNow.activeCameraId===$2.identity?.id&&gaCams.deactivateActiveCamera()/*ga-camera-let-go*/}'],
  [/\{card:null,dock:null\}[\s\S]{0,16000}?return\{createCctvProjectionOverlayEntry:/g, videoInView],
);
// 12-31 (engine: src/ui/cameraOrientationControls.js headingDegrees): a tap on a plane slides the map without turning it; looking almost straight down, the engine's compass then showed which way the view leans
// (75 degrees on a north-up map). It now shows which way the top of the screen points; on a level camera the two are the same.
export const screenHeading = (p) => { if (!p?.direction || !p.up || !Number.isFinite(p.lon + p.lat)) return p?.heading;
  const a = p.lon * Math.PI / 180, b = p.lat * Math.PI / 180, { direction: d, up: u } = p, dot = (v, w) => v.x * w[0] + v.y * w[1] + v.z * w[2];
  const e = [-Math.sin(a), Math.cos(a), 0], n = [-Math.sin(b) * Math.cos(a), -Math.sin(b) * Math.sin(a), Math.cos(b)], k = dot(d, [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]), s = 1 - k * k;
  return Math.atan2(s * dot(d, e) - k * dot(u, e), s * dot(d, n) - k * dot(u, n)); };
BRAND.push([/(function [\w$]+\([\w$]+\)\{)var ([\w$]+);return ([\w$]+)\(([\w$]+)\(\(\2=([\w$]+\([\w$]+\([\w$]+\)\))\)==null\?void 0:\2\.heading\)\)\}/g, (_, head, _t, deg, norm, pose) => `${head}return ${deg}(${norm}((${screenHeading})(${pose})))/*ga-compass*/}`]);
// 12-23 phone finds. Sideways the layer sheet showed about one row, and the top buttons sat over the search suggestions.
// 12-31: Close, Privacy and Stories lay across the open list. The sheet now ends below one 52px strip, credit left, Close right; the engine's buttons there,
// dead under its sheet backdrop anyway, and Stories are away until the panel closes.
// 01-01: the logo goes too: the credit, which must stay, was printed across it.
// The engine puts its notices (Undo, a failed file) above the panel and its credit line, which is off the top of so short a screen: they stand in the strip, left of Close.
// 01-01: the search box was as wide as the screen and, over the time bar, in its middle: on whatever one follows. It is 300 px wide now, at the side where the credit line starts.
// 01-01: the engine's round mask is as wide as the screen is high: sideways it left two fifths of the width black. It is off there, and so is its switch; upright and on a computer both stay.
export const SIDEWAYS_FIXES = '@media (max-height:500px) and (pointer:coarse){#cockpit-orbital-readout .cockpit-orbital-title{flex-wrap:wrap}body.mobile-shell #scope-mask,#pp-toggles .pp-toggle-group:has(#scope-toggle){display:none!important}body.mobile-shell{--mobile-sheet-max-height:calc(100dvh - 110px)!important;--omnibar-dock-width:300px!important}body.mobile-shell :is(#command-dock,#gev-omnibar){left:calc(162px + env(safe-area-inset-left,0px))!important}html[dir=rtl] body.mobile-shell :is(#command-dock,#gev-omnibar){left:calc(100% - 162px - env(safe-area-inset-right,0px))!important}body.mobile-shell:is([data-mobile-sheet],:has(#gev-omnibar.has-results,.omnibar-has-results)) :is(#top-center-actions,#corner-actions,#locale-picker,#gev-stories){visibility:hidden!important}body.mobile-shell:is([data-mobile-sheet="layers"],[data-mobile-sheet="more"]) #title-bar{visibility:hidden!important}body.mobile-shell[data-mobile-sheet] #toast{inset:1px 112px auto auto!important;transform:none!important;max-width:290px!important;padding-block:2px!important;background:#0a0e14!important;letter-spacing:1px;line-height:15px}@media (max-width:767.98px){.corner-picker-popup{bottom:64px!important;max-height:calc(100dvh - 72px)!important}}@media (min-width:768px){.corner-picker-popup{top:calc(100% + 4px)!important;bottom:auto!important;max-height:calc(100dvh - 168px)!important;display:flex;flex-direction:column;overflow:hidden}.corner-picker.is-open .corner-picker-list{max-height:none!important;min-height:0;flex:1 1 auto}}}body:has(.corner-picker.is-open) #hStories{visibility:hidden}';
// Ship bridge view on a phone: instruments, panels and credits printed over each other. Name, vision, speed, heading, course, radar and exit stay. The credit goes on the free bottom edge (12-31: at the top it was printed over the ship's details).
// 12-30: the plane and Space Station views showed keyboard help on a phone, with RESET / EXIT printed over the map credit and the compass: no help, the buttons in its place, the credit on the bottom edge.
// The launch replay's caption stuck out past the screen and made the whole page wider than the phone, also after Close: it is cut at the map's edge.
// 12-31: sideways, DISPLAY and RADIO lay over the Space Station's LIVE VIDEO box, its Play button under them. While that page is open the box has the whole height; any other page, or folding it, brings the two back.
// 01-01: sideways a plane's cockpit got the desktop's two curved scales too, whose numbers lay over the big speed and height that say the same, and the place and clock lay under RADIO. Upright the engine hides the scales itself.
// 01-01: satellite names shone through the Space Station's data card (68% dark glass), line over line: on a phone its ground is solid.
export const PHONE_BRIDGE = '@media (max-width:720px),(max-height:500px) and (pointer:coarse){#cockpit-orbital-readout{background:#05080c!important}}body.mobile-shell #cesiumContainer{overflow:clip}@media (max-width:720px),(max-height:500px) and (pointer:coarse){body.cockpit-mode .cockpit-help{display:none!important}body.cockpit-mode:not(.cockpit-bridge) #gev-credits{bottom:max(6px,env(safe-area-inset-bottom))!important}}@media (max-width:720px){body.cockpit-mode:not(.cockpit-bridge) #view-switcher{left:12px;bottom:34px;transform:none}}@media (max-width:720px),(max-height:500px) and (pointer:coarse){body.cockpit-bridge :is(.cockpit-help,#cockpit-utility-controls,#cockpit-speed-rim,#cockpit-signal-stream,.cockpit-horizon-guide,#cockpit-compass-tape,.cockpit-compass-marker,.cockpit-position-readout,.cockpit-visor-status){display:none!important}body.cockpit-bridge #gev-credits{bottom:max(6px,env(safe-area-inset-bottom))!important;max-width:calc(100vw - 3rem)!important}}@media (max-width:720px){body.cockpit-bridge .cockpit-compass{translate:0 -40px}}@media (max-height:500px) and (pointer:coarse){body.cockpit-mode :is(.cockpit-altitude-rim,.cockpit-visor-status,.cockpit-position-readout){display:none!important}}@media (max-height:500px) and (pointer:coarse){body.cockpit-mode:has(#cockpit-signal-stream[data-brief-page="live"][data-collapsed="false"]) #cockpit-utility-controls{display:none!important}body.cockpit-mode #cockpit-signal-stream[data-brief-page="live"][data-collapsed="false"]{bottom:12px;max-height:calc(100dvh - 24px)}}';
// 12-30: "hospitals in London" flew to a hospital in Kollam, India: the place service (Photon) matches the plural and the "in" against names. Asked for "hospital London" it
// answers five hospitals in London. Only this word: hotels, museums and schools in a city are answered well as typed (asked 12-30).
BRAND.push([/(\.searchParams\.set\((["'`])q\2,\s*String\([\w$]+\?\?(["'`])\3\))\)/g, '$1.replace(/^hospitals in (?=\\S)/i,"hospital ")/*ga-hospitals-in*/)']);
// owner 12-24: a phone list does not show the USB-radio layer. Left out by the list's own filter (12-30): hidden with CSS, a search for it still counted a match and showed an empty heading.
BRAND.push([/:(([\w$]+)&&\2!==[\w$]+\|\|([\w$]+)\.length&&!\3\.includes\(([\w$]+)\.id\)\|\|)/g, ':$4.id==="local-adsb"&&document.body.classList.contains("mobile-shell")/*ga-no-usb-row*/||$1']);
// Sea Marks and Ski Pistes: symbols are drawn into 256 px tiles and were stretched over a phone screen. Asking one level deeper halves them.
BRAND.push([/(kind:(["'`])xyz\2,url:[\w$]+\.urlTemplate,)/g, (_, spec) => `${spec}tileSize:128,`]);
// News: a country with no exact spot was a numbered badge; tapping it opened no story (empty card, then a key notice, 12-23).
// Draw those reports as ordinary story markers instead: the engine's own marker tap opens the story.
// 12-31: the tagline is no longer forced to English in the 13 languages; each keeps the engine's own line. The traffic note: OWN_WORDS below.
// 12-23 (rival check): the loading screen promised Google 3D tiles and (12-26) a photorealistic world, which this map never loads, or spoke of a "keyless globe". The other languages: OWN_WORDS below.
for (const [old, now] of [['Loading Google 3D Tiles', 'Loading the map...'], ['Loading the keyless globe', 'Loading the map...'], ['Initializing photorealistic world', 'Live flights, ships, satellites, cameras and weather on one 3D globe. Loading...']]) BRAND.push([new RegExp(`${old}\\.\\.\\.`, 'g'), now]);
// 12-23 (finger test): the card calls every `value` "Index" (an air-quality word), so a river level read "INDEX 4.46". 12-31: "Latest observation" is a line the engine has in all 13 languages; our "Reading" stayed English.
BRAND.push([/(basin:([\w$]+)\((["'`])Basin\3\),value:\2\()(["'`])Index\4\)/g, '$1"Latest observation"/*ga-reading*/)']);
// 69, 01-01: one gauge in eight has no number now, mostly under ice, and showed the bare field names: it says so. And the source keeps the last word of gauges that fell silent years ago, shown as "newest": only readings of the last two days are asked for.
BRAND.push([/(f:(["'`])json\2,)(?=site_type_code:)/g, '$1time:$2P2D$2/*ga-fresh-gauge*/,']);
// 12-31: the same gauge's label on the map read "value: 4.18 / unit_of_measure: ft", the source's own field names (repo: gev/src/library/formats.js presentLibraryProperties). 00060 is flow; every other number these layers ask for is a level.
BRAND.push([/([\w$]+)\.__gevDetails=([\w$]+)(?=[,;])/g, '$1.__gevDetails=$1.parameter_code&&$1.value==null?["No reading now"+(/ICE/.test($1.qualifier)?": ice":"")]:$1.value&&$1.unit_of_measure?[($1.parameter_code==="00060"?"Water flow: ":"Water level: ")+$1.value+" "+$1.unit_of_measure.replace("^3","³")]:$2/*ga-gauge-words*/']);
BRAND.push([/\b([\w$]+)>0&&\1<=([\w$.]+)\?\1\/2:0(?=\})/g, '!document.body.dataset.mobileSheet&&$1>0&&$1<=$2?$1/2:0/*ga-map-above-sheet*/']); // with a panel open LAYER_CHECK_CSS moves the whole map instead
// 01-01: where the tapped thing stands, for that slide: the engine works out the place of every label in each frame it draws, so this costs no timer. Only the thing whose card is open counts: the engine keeps
// that card in gaOpenCard (its layer and id), and a label ends in the same id, except a strike's, which has a number of its own. A station has no card but the player in the panel, and stays selected after the panel
// closes: it counts while that player shows, no other card is open and it is on the screen. In every other case the slide is half of what the card covers, as before.
export const tappedSpot = () => {
  const was = globalThis.gaSpots, now = globalThis.gaSpots = new Map(), { classList, style } = document.body;
  if (classList.contains('mobile-shell')) queueMicrotask(() => { // after this frame's labels, before it is on the screen
    const card = globalThis.gaOpenCard?.(), id = ':' + String(card?.identity?.id).replace(/^[^:]*:/, '');
    now.y = now.get([...now.keys()].find((key) => card ? key.replace(/\0/, ':').endsWith(id) || card.layerId === 's2-ghostmaps' && key.startsWith(card.layerId)
      : /^radio\0/.test(key) && document.querySelector('.radio-stations__now')?.checkVisibility()));
    // 01-01: a dam, a data centre and an air quality station have no such label: the place on their card counts. Not for everything, or the map swims while the camera flies.
    if (card && now.y === undefined && /^(air-quality$|local-(?!firms|adsb))/.test(card.layerId)) { const C = globalThis.Cesium, y = C?.SceneTransforms.worldToWindowCoordinates(globalThis.__godsEyeView?.viewer?.scene, C.Cartesian3.fromDegrees(card.lon, card.lat))?.y; if (y >= 0) now.y = Math.round(y); }
    if (now.y !== was?.y) now.y === undefined ? style.removeProperty('--ga-tapped') : style.setProperty('--ga-tapped', now.y + 'px');
  });
};
BRAND.push([/(function [\w$]+\(\)\{)(?=([\w$]+)\.candidateCount=0,\2\.projectedCount=0,)/g, (_, head) => `${head}(${tappedSpot})()/*ga-tapped-spot*/;`],
  [/\b([\w$]+)\.projectionStamp=[\w$]+(?=,)/g, '$&,($1.entry.selected||$1.entry.tracked)&&$1.entry.source!=="radio"&&globalThis.gaSpots?.set($1.key,Math.round($1.screen.y))/*ga-tapped-y*/'],
  [/if\(![\w$]+\([\w$]+,([\w$]+)\.position,\1\.screen,[\w$]+,[\w$]+\)\)return null;/g, '$&$1.entry.selected&&$1.entry.source==="radio"&&globalThis.gaSpots?.set($1.key,Math.round($1.screen.y))/*ga-station-y*/;'],
  [/(["'`])gev-entity-card\1,\(\)=>\{(?:let|const|var) [\w$]+=([\w$]+)\(null\),([\w$]+)=\2\(null\);/g, '$&globalThis.gaOpenCard=()=>$3.value/*ga-open-card*/;']);
// 12-31: sideways the map above an open card is 145 px high, and the engine writes a label only above or below its thing: the bus label ran off the top. There it now goes beside it.
BRAND.push([/(viewportHeight:([\w$]+),gap:[^{}]*\}[^{};]*\)\{(?:let|const) [\w$]+=[^;{}]*,[\w$]+=)([\w$]+\[[\w$]+\]\|\|[\w$]+\[[\w$]+\])/g, '$1($2<500&&document.body.dataset.mobileSheet==="context"?["right","left"]/*ga-label-beside*/:$3)']);
// 12-30: on a phone, tapping an animal opens the Context sheet under the finger; the tap's own click then lands on the sheet's backdrop, and the engine's
// animal card took any click off the map as "close", so the panel said Nothing selected. A click on the backdrop, a panel or a tab now keeps the animal; the card's X (no id) still closes it.
BRAND.push([/if\(!([\w$]+)\.value\|\|([\w$]+)\.contains\(([\w$]+)\.target\)\)return;(?=[^}]{0,160}\.clearSightingSelection\(\)\})/g, 'if(!$1.value||$2.contains($3.target)||$3.target.closest?.(".entity-card__close,#mobile-sheet-backdrop,#right-context-rail,#mobile-tab-bar,#left-panel-stack")?.id/*ga-animal-kept*/)return;']);
// 01-01: "Open draw options" in the search did nothing one could see on a phone: it opened Tools inside the Layers panel, which stayed closed. It opens that panel too.
BRAND.push([/(\{action:(["'`])open\2,side:\2left\2,item:\2utilities-panel\2\}\)\)throw new [\w$]+;)(?=setTimeout\()/g, '$1document.body.classList.contains("mobile-shell")&&document.body.dataset.mobileSheet!=="layers"&&document.querySelector(\'button[data-mobile-sheet="layers"]\')?.click();/*ga-draw-sheet*/']);
// 01-01 (gev/src/locations.js searchAndFlyTo): "shipwrecks near Dover" from Seattle went to a suburb of Seattle while the list under the finger said Dover, England: the list asks for the name alone, the flight asked for it "near the present view". It asks the same now. "Nearest plane" at a place flies the same way; Radio already asked for the name alone.
BRAND.push([/(\.geocode\([\w$]+,\{bias:([\w$]+)\.bias)\|\|[\w$]+\([\w$]+\)(?=,signal:)/g, '$1/*ga-same-place*/']);
// 01-01: Monaco landed in empty sea: a small country's box reaches out to its sea border, and the map went to the middle of that box. A country under 1.1 degrees whose place lies well off the middle is now shown in the largest box
// round the place itself that still fits in the old one: 3 km for Monaco, 6 for Gibraltar, about 56 for Singapore. Malta and Andorra lie in the middle already and stay as they are, so does all from Brunei (1.36 degrees) up; Guernsey, Anguilla and Akrotiri move too.
BRAND.push([/(function [\w$]+\(([\w$]+),([\w$]+),([\w$]+),([\w$]+)=\[\]\)\{if\(Array\.isArray\(\5\)&&\(\5\.includes\((["'`])country\6\)(?:\|\|\5\.includes\(\6(?:continent|macro_region|maritime_basin)\6\)){3}\)\))return \2;/g,
  '$1{if($5.includes("country")&&$2?.southwest&&$2.northeast){let gaS=$3-$2.southwest.lat,gaN=$2.northeast.lat-$3,gaW=$4-$2.southwest.lng,gaE=$2.northeast.lng-$4,gaH=Math.min(gaS,gaN),gaL=Math.min(gaW,gaE);if(gaH>0&&gaL>0&&gaS+gaN<1.1&&gaW+gaE<1.1&&(Math.abs(gaS-gaN)>.3*(gaS+gaN)||Math.abs(gaW-gaE)>.3*(gaW+gaE)))return{southwest:{lat:$3-gaH,lng:$4-gaL},northeast:{lat:$3+gaH,lng:$4+gaL}};if(gaS+gaN<.1&&gaW+gaE<.1)return{...$2,gaEdge:.005}/*ga-city-state*/}return $2/*ga-small-country*/}'],
  // 01-01: Vatican City showed all of Rome: the engine leaves 5 km of room on every side of a country of 1 km. For a country under 0.1 degrees it is now 500 m.
  [/(let [\w$]+=[\w$]+\(([\w$]+)\),[\w$]+=Math\.max\()\.05(,Math\.abs\([\w$]+\.latSpanDeg\)\*\.12\),[\w$]+=Math\.max\()\.05(?=,[\w$]+\.lonSpanDeg\*\.12\))/g, '$1$2.gaEdge||.05$3$2.gaEdge||.05/*ga-city-edge*/'],
  // 01-01: "fires in africa" ended 250 m over grass in Chad: the place service gives a continent no size and the engine has no word for it. It is a continent now, shown 70 degrees wide and high.
  [/(?="place=region":(["'`])natural_feature\1,)/g, '"place=continent":"continent"/*ga-continent*/,'],
  [/(\{lat:([\w$]+),lng:([\w$]+),name:[^{}]{0,80},types:[\w$]+,[\s\S]{0,200}?viewport:[\w$]+\()([\w$]+)\.extent(?=\),osm:)/g, '$1$4.extent??($4.osm_value==="continent"?[$3-35,Math.min(85,$2+35),$3+35,Math.max(-85,$2-35)]:null)/*ga-continent-size*/'],
  // "flights in texas" ended 1 km over one field: the row with the count handed on the middle of Texas without its size.
  [/(,place:([\w$]+)\.placeName,source:\2\.place\.source)(?=\})/g, '$1,types:$2.place.types,extent:$2.place.extent/*ga-counted-size*/']);
// 01-01: "ISS" or "space station" and Enter flew to an institute near Copenhagen or a storage firm: in the search a place always stands before a thing on the map. These words now mean the station, and it leads, as a well-known base already does. So does Tiangong, which went to a village in China: the list of satellites calls it CSS (TIANHE).
BRAND.push(
  // And so does anything on the map with exactly the typed name, when no place has it: FAIRPLAYER, a ship in sight, went to Fair Play Creek in South Carolina. Accents do not count, ships write none.
  [/(function [\w$]+\(([\w$]+),([\w$]+),([\w$]+)\)\{)(?=if\(!\4\|\|\3\.length<2\|\|\3\.startsWith\((["'`])>\5\)\)return )/g, '$1let gaIss=/^(?:the )?(?:iss|iss .?zarya.?|(?:international )?space station)$$/i.test($3)?"ISS (ZARYA)":/^(?:the )?(?:tiangong(?: space station)?|chinese space station)$$/i.test($3)&&"CSS (TIANHE)"/*ga-tiangong*/,gaPlain=gaName=>String(gaName).normalize("NFD").replace(/\\p{M}/gu,"").toLowerCase(),gaThing=gaIss||!$2.some(gaRow=>[gaRow.place,gaRow.airport].some(gaName=>gaPlain(gaName)===gaPlain($3)));if(gaIss)$3=gaIss/*ga-iss*/;'],
  [/(\.filter\(([\w$]+)=>\{var [\w$]+;return)(?=\(\([\w$]+=\2\.identity\)==null\?void 0:[\w$]+\.layerId\)===(["'`])military-installations\3&&[\w$]+\(\2\.label\)\}\))/g, '$1 gaThing||/*ga-exact-name*/'],
  // with Satellites off, or its source slow, the station is in no list yet: this row switches the layer on, waits for its first load and follows the station. A source that fails gives the engine's error line and no flight. Named ISS alone: our green button waits for the real ISS (ZARYA).
  [/(loose:!0\}:[\w$]+\);if\(![\w$]+\.length\)return )([\w$]+)(?=;let )/g, '$1gaIss?[{key:"plan:iss",kind:"plan",icon:"satellite_alt",asked:!0,label:gaIss.slice(0,3),hint:"Satellites",steps:[{kind:"layer",layer:{id:"satellites"},enabled:!0},{kind:"follow",query:gaIss}]},...$2]/*ga-iss-off*/:$2'],
);
// 12-30: search offered "Directions, Turn on" first, and picking it did nothing: the engine switches the layer straight off again without a route and opened the From and To form for voice only. A person now gets the form too.
BRAND.push([/(\|\|[\w$]+\([\w$]+\)\)&&\([\w$]+\(\)\.catch\(\(\)=>\{\}\),)([\w$]+)\.origin===(["'\x60])voice\3&&/g, '$1/^(voice|user)$$/.test($2.origin)/*ga-directions-form*/&&']);
// 12-30: on a phone, switching Radio or Space Missions on in the Layers list threw the visitor out to Context. The list stays open, as for every other layer; a launch tapped on the globe still opens its card.
BRAND.push([/(\(([\w$]+)=\(([\w$]+)=this\.actions\)\.revealPanel\)==null)(\|\|\2\.call\(\3,(["'`])global-context-panel\5\),)(?=[^;]{0,90}gev:radio-show-stations)/g, '$1||document.body.dataset.mobileSheet==="layers"/*ga-list-stays-radio*/$4']);
BRAND.push([/(showMissions:([\w$]+)=>\{[^}]{0,120}\}\),)(this\.revealPanel\((["'`])global-context-panel\4\),)/g, '$1$2?.keepFollow!==!1&&document.body.dataset.mobileSheet==="layers"/*ga-list-stays-missions*/||$3']);
// 12-31: "51.12, 1.31" typed in the Directions form went to the place service as an address: Dover to Calais drew 200 km of Taiwan. The engine reads coordinates everywhere else (search box, runs), so the form now asks that same reader first.
// 12-31: a run's place was framed as if the whole window were free, so a route's end lay behind the Context panel, and on an upright phone past both edges. Its width is now measured against the free part of the map.
export const placeInView = (high, wide) => { try {
  const phone = document.body.classList.contains('mobile-shell'), box = (s) => (phone ? null : document.querySelector(s)?.getBoundingClientRect());
  const left = box('#left-panel-stack>.ui-panel:not(.collapsed)')?.right || 0, right = box('#global-context-panel:not(.collapsed)')?.left || innerWidth;
  const free = 2 * Math.min(innerWidth / 2 - left, right - innerWidth / 2); // the place stays in the middle, so the narrower side counts
  const fit = Math.min(3, Math.max(innerWidth, innerHeight) / (1.6 * Math.max(1, free))); // at the engine's own 1.6 a place takes 0.54 of the longer side: this leaves 13% of the free part for the letters
  return Math.max(high, wide, wide * fit + 0.26 * high); // the view is tilted 35 degrees, so the near end of a tall place is drawn wider
} catch { return Math.max(high, wide); } };
export const DIRECTIONS_RULES = [
  [/function ([\w$]+)\(([\w$]+)\)\{(?=(?:(?:var|let) [\w$]+;)?if\(typeof \2!=(["'`])string\3\)return null;(?:let|const) ([\w$]+)=\2\.trim\(\),[\w$]+=\/\^geo:\/i\.test\(\4\))/g, 'globalThis.gaPoint=$1;$&'],
  [/async suggest\(([\w$]+),\{signal:[\w$]+\}=\{\}\)\{/g, '$&let gaAt=globalThis.gaPoint?.(String($1??""));if(gaAt)return[{name:gaAt.label,detail:"",latitude:gaAt.lat,longitude:gaAt.lon,types:[]}]/*ga-coordinates*/;'],
  [/Math\.max(\(\(([\w$]+)\.north-\2\.south\)\*([\w$]+),[\w$]+\*\3\*[\w$]+\))(?=\}else)/g, (_, size) => `(${placeInView})/*ga-route-in-view*/${size}`],
];
BRAND.push(...DIRECTIONS_RULES);
// 12-30: from the start screen the wildlife row said "84,923 sightings in view" over a globe with one pin. The engine has "Zoom in for local sightings" for this, but asks for
// no query, and far out there is always one. It now also shows in the engine's own far-out band (over 3,000 km), with the plain number.
BRAND.push([/!([\w$]+)\.query&&([\w$]+\(\1\.viewer\)>[\w$.]+\?\()([\w$]+)(\.status=(["'`])zoom-in\5,)/g, '(!$1.query||$1.band==="global"/*ga-wild-zoom*/)&&$2$3.countLabel="",$3$4']);
// Sea Marks and Ski Pistes draw nothing above 60 km: on a phone their row was on over a bare globe without a word (the engine says "zoom in to see them" in the Context panel only). Taken out and put back on 01-01.
// 12-31: with no storm anywhere the cyclone row said nothing; it says so now, in the engine's own words, already translated.
BRAND.push(
  [/(zoomHint:([\w$]+)\.zoomHint,zoomHintAboveM:([\w$]+),updateInterval:0,[\s\S]{0,1200}?\{pictureOnly:!0)(?=,error:[\w$]+\(([\w$]+),)/g,
    '$1/*ga-overlay-row*/,...$4&&globalThis.__godsEyeView?.viewer?.camera?.positionCartographic?.height>$3&&{status:"zoom-in",statusMessage:$2.zoomHint}'],
  [/(\bempty:(!\(!([\w$]+)\|\|\3\.unavailable\|\|\3\.storms\.length\)))(?=\})/g, '$1,loadingLabel:$2?"No active tropical cyclone warnings":""/*ga-no-storms*/'],
);
// 12-31: air quality said "Worldwide" over a globe with one green dot, or none over India: from far out the engine loads the stations nearest the middle of the map first, on a small hourly budget.
// Above 3,000 km the row now says the engine's own "Coverage limited — zoom in" (it has it in every language) while the layer is on; off or closer it is as before.
BRAND.push([/(source:([\w$]+\(\)))(?=,lastUpdate:[\w$]+,loading:([\w$]+)&&[\w$]+\(\)&&![\w$]+\(\)\.some\()/g, '$1.replace("Worldwide",gaOff=>$3&&globalThis.__godsEyeView?.viewer?.camera?.positionCartographic?.height>3e6?"Coverage limited — zoom in":gaOff)/*ga-aq-near*/']);
// 12-30: a tap on a painted name went to whatever was drawn behind it: the red ASA384 opened ASA745, a dam's name nothing. The engine lets a label take the tap only for bases.
// Now the label on top opens its own thing, wherever that is drawn; when that thing cannot be found, or a card on top has its own click, the tap stays the engine's.
export const labelTap = (at, lens, query) => { try {
  const on = (r) => at.x >= r.x && at.x <= r.x + r.w && at.y >= r.y && at.y <= r.y + r.h;
  const card = globalThis.gaCards?.().findLast(on), row = card || globalThis.gaCallouts?.().findLast((r) => r.paintAlpha > 0.001 && on(r));
  if (!row || card?.entry.interactive) return null;
  const spot = lens({ x: row.anchorX, y: row.anchorY }), id = ':' + (card ? card.entryId : row.sourceId);
  const hit = query()?.drillPick(spot.x, spot.y, { width: 24, height: 24, limit: 32 }).find((h) => h.set && h.id && id.endsWith(':' + h.id));
  return hit ? { spot, hit } : null;
} catch { return null; } };
export const LABEL_TAPS = [
  // the labels of dams, data centres and the selected thing, then those of planes, ships and satellites, as painted in the last frame
  [/([\w$]+)=([\w$]+)\[([\w$]+)\]\|\|\(\2\[\3\]=new [\w$]+\);(?=\3\+\+,\1\.anchorX=[^;{}]*,\1\.stamp=([\w$]+),)/g, '$&globalThis.gaCards||=()=>$2.filter(gaCard=>gaCard.stamp===$4);'],
  [/for\(let ([\w$]+)=[\w$]+;\1<([\w$]+);\1\+\+\)\{let ([\w$]+)=([\w$]+)\[\1\];(?=[\w$]+\(\3,\3\.cardEntryId===)/g, 'globalThis.gaCallouts||=()=>$4.slice(0,$2);$&'],
  // the engine's one click event, which every layer reads
  [/(function [\w$]+\(([\w$]+),([\w$]+),([\w$]+),[\w$]+\)\{let ([\w$]+)=[\w$]+\(\2\),([\w$]+)=[\w$]+\(\2,\4,\5\),)([\w$]+)=\6\?\{x:\4\.x,y:\4\.y\}:([\w$]+)\(\2,\4,\5\),(\{x:[\w$]+,y:[\w$]+\}=\7,[\w$]+=new Map)(?=,)/g,
    (_, head, viewer, query, at, canvas, masked, spot, lens, rest) => `${head}gaTap=${masked}?null:(${labelTap})(${at},gaAt=>${lens}(${viewer},gaAt,${canvas}),${query})/*ga-label-tap*/,${spot}=${masked}?{x:${at}.x,y:${at}.y}:gaTap?gaTap.spot:${lens}(${viewer},${at},${canvas}),${rest}(gaTap?[["top",gaTap.hit]]:[])`],
];
BRAND.push(...LABEL_TAPS);
// 12-30: at street level the engine switches Street Traffic on by itself. We have no traffic key, so it drew made-up cars over the real ones in the photo. It now starts only from its own row.
BRAND.push([/(traffic:Object\.freeze\(\{costMb:[\d.]+,dwell:(["'`])short\2,constrained:(?:!0|true),roles:Object\.freeze\(\[(?:null,){6})(["'`])on\3\]/g, '$1null/*ga-no-fake-cars*/]']);
// 12-31: switched on by hand, the made-up cars lie among the real ones of the photo, and the engine's own line "SIMULATED" left the map 1.5 s after loading. It now stays while such cars are drawn.
BRAND.push([/(stats:([\w$]+)=\{\},forceShow:[\s\S]{0,1200}?,[\w$]+=)([\w$]+>[\w$]+)(?=&&[\w$]+>=100&&!![\w$]+;return ?\{busy:(?:!1|false),visible:)/g, '$1($3||$2.mode==="sim"&&$2.count>0/*ga-simulated-stays*/)']);
// 12-30: the engine calls a plane "Airliner" when its feed sends no type (6,134 of 6,306 planes), also a Eurocopter EC135 at 93 knots. The card then says the engine's own word for a type it does not know, "Aircraft".
// Only the card: icons, counts and filters keep the engine's class. Categories 3 to 5, A3 and A4 are the feed itself saying airliner.
BRAND.push([/=([\w$]+\.kind===(["'`])aircraft\2&&[\w$]+\(([\w$]+)==null\?void 0:\3\.aircraftClass\)\|\|null)/g, '=(gaClass=>gaClass==="airliner"&&!$3.typeCode&&!$3.type&&!/^([345]|A[34])$/i.test($3.category)?"unknown"/*ga-no-type*/:gaClass)($1)']);
// 01-01: with no type and no operator (we refuse the route lookup, which would give one) the card of JBU285 said only "Aircraft". The engine has the 39 large airlines and their callsign letters for its search; the card now takes the name from there. Letters, then a number: never a private plane.
BRAND.push([/(=)(Object\.freeze\(\[Object\.freeze\(\{name:(["'`])Delta\3,prefixes:)/g, '$1globalThis.gaAirlines=$2/*ga-airlines*/'],
  [/(([\w$]+)\.kind===(["'`])aircraft\3\?[\w$]+\(([\w$]+),\{nowMs:[\w$]+\}\):\[\],operator:[\w$]+\(\4==null\?void 0:\4\.operator\))(?=\|\|null)/g, '$1||$2.kind==="aircraft"&&globalThis.gaAirlines?.find(gaLine=>gaLine.prefixes.includes(/^([A-Z]{3})\\d/.exec($4?.callsign)?.[1]))?.name/*ga-airline*/']);
// 12-30: GNSS Integrity never said what red means, a tapped patch says nothing, and from the start screen the patches are too small to see. The row's own line now says it (the patches stay as the engine draws them).
export const GNSS_LINE = 'Red: over 1 in 10 planes here report poor GPS, possible jamming. Zoom in to see patches; try the Baltic Sea.';
BRAND.push([/Regional sample · 250 nm radius · cells from visited views over \{minutes\} min/g, GNSS_LINE]);
// 12-30: the rain radar covers the US only and its row did not say so: on over Europe is a bare map. "Rain radar · US" is the engine's own wording (translated in every language); this is its own table of panel names.
BRAND.push([/((["'`])alpr-cameras\2:)([\w$]+\()?(["'`])Mapped ALPR Cameras\4(\)?)/g, '"weather-radar":$3$4Rain radar · US$4$5/*ga-radar-us*/,$&']);
// 01-01 (gev/src/layers/weather/index.js getStats): and over Europe the row still said only "NOAA nowCOAST · 10m ago". The layer knows better and says so in Context only; its row now says that sentence, in the engine's own words, after the source. Lightning and the clouds of N. America too.
BRAND.push([/(getStats\(\)\{[^{}]*\{source:[^{}]*\}=[^{}]*return\{)(?=count:[^,]{0,20},countLabel:[\w$]+\(\)\?([\w$]+)\((["'`])Observed\3\))/g, '$1loadingLabel:[this.getRowControls().summary.status].find(gaS=>gaS===$2("Map center outside coverage"))/*ga-outside*/,']);
// The radar has a past (its last hour), but the engine's automatic layers let only satellites stay on there: going back or playing took the radar away, and with it the time bar itself.
BRAND.push([/(timeCapable:[^,;]*?([\w$]+)===(["'`])satellites\3)(?=,)/g, '$1||$2===$3weather-radar$3/*ga-radar-past*/']);
// 12-30: Play on the time bar did nothing while live, and in the past it ran at Real-time, so nothing on the map moved. From live it now replays the last 6 hours, or 6 seconds of a faster speed (01-01: at 1 d/s it was over in a blink) (with the radar on its last hour, all it has) and returns to live;
// play starts at 1 h/s unless the visitor chose a speed; back at live, by itself or with LIVE, the speed box says Real-time again. 12-31: every play that reaches now ends there, also after a pause or a drag into the past (it ran on into the satellites' future); only play begun in the future stays there.
BRAND.push([/(if\([\w$]+\)return ([\w$]+)\.pause\(\);)if\(([\w$]+)\)return;((?:let|const) [\w$]+=([\w$]+)\(\);[^{}]*?\2\.play\(\{continuous:!0\}\)\},speed:[\w$]+,setSpeed\([\w$]+\)\{)/g,
  '$1let gaRun=()=>{let gaPast;$2.gaPicked||$2.getRate()!==1||$2.setRate(3600);$2.gaEnd||=$2.subscribe(gaAt=>{gaPast=gaAt.playing&&(gaPast||gaAt.timeMs<$2.wallNow()-6e4);if(gaAt.live){$2.gaEnd();$2.gaEnd=0;$2.gaPicked||$2.setRate(1)}else gaPast&&gaAt.timeMs>=$2.wallNow()&&$2.goLive()})};if($3){let gaSpan=$5();if(!gaSpan)return;$2.seek(Math.max(gaSpan.start,$2.wallNow()-($2.follows("weather-radar")?36e5:Math.max(216e5,$2.getRate()*6e3))));gaRun();$2.play({continuous:!0});return}gaRun();$4$2.gaPicked=!0;/*ga-play*/']);
// 12-30: Satellite clouds. "Clouds only" kept just the very brightest tops, so Global looked like no clouds at all; "Full" laid a flat 70% grey over the Earth, with a round hole
// at the pole. The cut now sits where cloud starts in NOAA's pictures (brightness 160 to 191 of 255, was 168 to 217), and at Full what is not cloud is drawn at a fifth of the cloud's strength.
BRAND.push([/-[\w$]+\)\/0?\.29999999999999993\)/g, '-.36)/.17/*ga-cloud-cut*/)']);
BRAND.push([/(Number\.isFinite\(([\w$]+)\)\?)(Math\.max\(0,Math\.min\(100,\2\)\)\/100):1(?=[;}])/g, '$1.8+.2*$3/*ga-cloud-veil*/:1']);
// 12-31: NOAA's global picture stops dead at 72.7 degrees and frozen ground there reads as cloud: a sharp ring that cut Greenland in two. From 60 degrees, where NOAA's own coverage ends, it now fades to nothing.
// Only the global picture, the one of 2048 by 1024 pixels: 13 degrees of its 145 are 9% of its rows. The North America tiles are smaller and stay.
BRAND.push([/(let [\w$]+=[\w$]+\[Math\.max\(([\w$]+)\[([\w$]+)\],\2\[\3\+1\],\2\[\3\+2\]\)\])(?=;)/g, '$1*($2.length===8388608?Math.min(1,$3/$2.length/.09,(1-$3/$2.length)/.09):1)/*ga-cloud-edge*/']);
// 12-30: "View Americas & Pacific" aimed at the middle of the whole lightning area, which is open ocean off Mexico, with South America out of sight. It now shows both Americas.
BRAND.push([/\{west:110,south:-25,east:0,north:80\}/g, '{west:-135,south:-45,east:-15,north:60}/*ga-lightning-view*/']);
// 12-31 S2 GhostMaps (repo): an undated bomb sign showed under "7D". In a list that dates its events, one without a date now counts as old (All still shows it); lists of places, which have no dates, stay.
BRAND.push([/(\.features\.forEach\(\(([\w$]+),([\w$]+))(\)=>\{let ([\w$]+)=)(([\w$]+)\(\2\.description\))(,[\w$]+=\(\5==null\?void 0:\5\.atMs\)\?\?null)/g,
  '$1,ga$4$6??((ga.dated??=new Set(ga.filter((f)=>$7(f.description)).map((f)=>f.folder))).has($2.folder)?{atMs:0,dateOnly:!0}:null)/*ga-ghost-undated*/$8']);
// So a list whose events are all older than the chosen age (Border Crisis, Latest Drop) is empty under 7D, and nothing said so: the row now does, in the engine's own translated words.
BRAND.push([/(chips:([\w$]+)\.map\(([\w$]+)=>\{(?:let|const) [\w$]+=([\w$]+)\.get\(\3\.id\)[^;]*;return\{id:\3\.id,label:([\w$]+)\(([\w$]+)\[\3\.id\]\|\|\3\.title\)[\s\S]{0,700}?legend:\[\],)(?=info:`\$\{([\w$]+)===null\?)/g,
  '$1alert:((list)=>list&&list+": "+$5("No matches")+" · "+$5("Show markers of every age")+": "+$5("All",{context:"event age filter"}))($7===null?"":$2.filter((f)=>$4.get(f.id)?.features.size===0).map((f)=>$5($6[f.id]||f.title)).join(", "))/*ga-ghost-old*/,']);
BRAND.push([/undated kept/g, 'undated places kept'], [/undated markers are kept/g, 'undated places are kept']);
BRAND.push([/\(\(([\w$]+)=([\w$]+)\.pins\)==null\?void 0:\1\.length\)>0&&\2\.pins\.every\(\(?([\w$]+)\)?=>\3\.precision===(["'`])country\4\)/g, '!1/*ga-news-pins*/']);
// 12-30: many fires lie on top of each other and a tap took whichever was drawn last (tap the 105 MW fire, read 14 MW). Now the strongest one centred under the finger (12 px), the one whose number is on the map.
// By arithmetic, as the engine places its labels: asking the renderer for all fires at one spot froze a phone view for 3 s.
BRAND.push(
  [/(:([\w$]+)\(([\w$]+)\.drawHit)\)(?=;([\w$]+)\?[\w$]+\(\4\):[\w$]+\|\|[\w$]+\(\))/g, '$1,$3.position/*ga-fire-spot*/)'],
  [/\b([\w$]+)(\.model\.firePosition\([\w$]+\),\.\.\.[^{}]*\{rangeM:[\w$]+\}:\{\}\}\)\}function [\w$]+\()([\w$]+)\)\{return ?(!\3\|\|!([\w$]+)\._icons\|\|\3\.set!==\5\._icons\.id\?null:\5\._pickIndexById\.get\(\3\.id\)\?\?null)\}/g,
    '$1$2$3,gaAt){let b=$4;if(b&&gaAt){const q=$1.rendering.scenePorts().query;for(const f of $5._pickIndexById.values())if(f.frp>b.frp){const s=q?.project($1.model.firePosition(f));s&&Math.hypot(s.x-gaAt.x,s.y-gaAt.y)<12&&!q.isOccluded($1.model.fireCullPosition(f))&&(b=f)}}return b/*ga-fire-strongest*/}'],
);
// The same tap dropped the camera to 2 km over a bare field. It now keeps its height, as the engine does for a tapped ship or train (keepView); FLY TO still goes down.
// 01-01: an animal too: 2.5 km from it, measured from the sea, is 7 m over the ground in Denver. Only one whose own spot is shown; a blurred one is shown from 60 km, as the engine does.
BRAND.push([/(\(\{kind:(["'`])fire\2,)(?=id:)/g, '$1keepView:!0/*ga-fire-view*/,'], [/(\{kind:([\w$]+)\.obscured\?(["'`])sighting-area\3:\3sighting\3,)(?=id:)/g, '$1keepView:!$2.obscured/*ga-animal-view*/,']);
// 12-31 S2 GhostMaps (repo, kml.js readGhostMapsKml): volunteers type these reports in, and they name private people, homes, shops, churches and charities. No pattern finds every name, so nothing is searched:
// each list, the optional ones too, is written anew from an allow-list before the engine reads it for the card, label, title and panel. A report is drawn only when its type is made of the words below; the type is
// its title, called unverified there (the panel folds the rest away), and it keeps its date, casualty counts and source link (a time alone loses the 12/30/1899 their spreadsheet puts before it). Bases, dams and ports keep their names. Everything else stays out by itself: a new list, a new line, a type we do not know
// (so also the lists of "safehouses", biolabs and support sites, which accuse real addresses). A new S2 type: add its words, never one that accuses whoever lives there.
export const ghostSafe = (list) => {
  const words = 'abuse accident active aircraft american animal apiaries area arms arson assault atgm attack aviation ballistic bees biological blast body building cartel chemical civilian commercial corpse crash crossing cyberattack damaged defilement demonstration deomonstration derailment disease downed drone dump election electrical engagement event false fight fire firefight first flag found fpv grave hazmat high historic home hostile human ied immolation incident incindiary industrial interdiction invasion iran iranian isolated killing kinetic looting maritime mass merchant minelaying missile mob mutilation outage outbreak personnel petroleum piracy plane point police power prison break profile projection protest ramming recon remains responder riot roadblock sabotage shooter shooting site skirmish small smarms smuggling spill stabbing staging street strike struck sunk surface swatting takeover targeting telecom to air trafficking train uas ukraine usa usausv vandalism vehicle vessel virus war warship weapons ansar allah forces houthi pro saudi'.split(' ');
  const places = 'Airbase NavalBase NuclearFacility RADARSite SAMSite HydroDam Port/Harbor PetroluemFacility MainOperatingBase ForwardOperatingBase HardenedBunkerEntrance AAAGun AircraftHangar AmmoDump TelecomsFacility AmphibiousLandingZone DirectFireGun FieldArtillery Minefield'.split(' ');
  const plain = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), row = (label, value) => `<tr><td>${label}</td><td>${value}</td></tr>`;
  return list.flatMap((f) => {
    const cells = [...f.description.matchAll(/<tr\b[^>]*>((?:(?!<tr\b)[\s\S])*?)<\/tr\s*>/gi)].map((r) => [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]\s*>/gi)].map((c) => c[1])).filter((c) => c.length === 2);
    const rows = cells.map(([label, value]) => ({ label: plain(label), key: plain(label).replace(/[\s_]/g, '').toLowerCase(), value: plain(value).replace(/^12\/30\/1899 /, ''), url: /https?:\/\/[^\s"'<>]+/i.exec(value)?.[0] }));
    const kind = rows.find((r) => /^((attack|crime|event|incident|supply|installation)type|control)$/.test(r.key)), place = kind?.key === 'installationtype';
    const title = (kind?.value || '').replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
    if (!title || !(place ? places.includes(kind.value) : title.toLowerCase().split(/[^\p{L}\p{M}]+/u).every((w) => !w || words.includes(w)) && !/\d/.test(title))) return [];
    const dated = (r) => /^(date|eventdate|dateofevent)$/.test(r.key);
    const kept = rows.filter((r) => (dated(r) || /^(dateofreport|timeofevent)$/.test(r.key) ? /^\d[\d/:. -]*(T[\d:.]+Z?)?([AP]M)?$/i : /^(enemy|friendly|civilian|neutral|unknown)(killed|wounded)$/.test(r.key) ? /^\d+$/ : /(?!)/).test(r.value));
    return [{ ...f, name: place && !/^(null)?$/i.test(f.name) ? f.name : `Unverified: ${title}`, folder: '', description: `<table>${[row('Status', 'Unverified S2 Underground report'), ...(place || kind.key === 'control' || kept.some(dated) ? [] : [row('Date', 'not given')]),
      ...kept.map((r) => row(r.label, r.value)), ...rows.filter((r) => /^research\d*$/.test(r.key) && r.url).map((r) => row(r.label, `<a href="${r.url}">${r.url}</a>`))].join('')}</table>` }];
  });
};
BRAND.push(
  [/(return\{features:)([\w$]+)(?=,positions:[\w$]+\.positions,over:)/g, (_, head, list) => `${head}(${ghostSafe})(${list})/*ga-ghost-safe*/`],
  // S2's file names and upload notes are free text too: they stood in the layer's row and its tooltips
  [/(title:\[)[\w$]+\.fileTitle,/g, '$1/*ga-ghost-no-file*/'], [/(GitHub \{commit\}) · \{message\}/g, '$1'],
);
// 12-31: codes stood where names belong (repo): an unnamed wreck or animal as emodnet:heritageshipwrecks.5439 (now Shipwreck, Sighting).
BRAND.push(
  [/(\|\|([\w$]+)&&\(!\/\^\\d\+\$)(\/\.test\(\2\))(\|\|[\w$]+\.some\()/g, '$1|^[a-z]+:$3/*ga-no-code-title*/$4'],
);
// A number one can read on the vehicle: its own, without the operator's code. Helsinki 18/423 and Boston 3868-3703 (two cars) are; 3610200356, 5361562 and 254_NO1601 are not.
export const plainNumber = (v) => [v.label, v.id].map((s) => String(s ?? '').replace(/^[a-z]{3}:\w+:/i, '')).find((s) => s && !/:|\w{7}/.test(s));
// What it is, when it has neither: without any the card took the next field, and every such bus was called Norway. In label, which the search does not read: "bus" typed there still means the layer.
export const modeWord = (mode) => (!mode || mode === 'unknown' ? 'Vehicle' : mode[0].toUpperCase() + mode.slice(1).replace('_', ' '));
// The line, only where we know it is one: the engine has translated the feed's code (transitFeeds.js routeLabel; Norway: LINE_NUMBER below), or it says there that this city's code is the line itself. Not Boston's joined codes (114116117) and
// Silver Line codes (749 is SL5). Every other city (the Netherlands, Bucharest, Cluj and Seattle send inner codes) keeps the vehicle's number.
export const knownLine = (feed, code, line) => ((line !== code || /^(mbta|ttc-toronto|yrt-york|ets-edmonton|mpm-toulon|tbm-bordeaux|septa-philadelphia|rtd-denver)$/.test(feed?.id) && !/\d{4}|^7[045]\d$/.test(line)) ? line : null);
// 01-01 (gev/src/sources/live/aircraft.js): a military plane that sends no name sends eight @, and was called that. Without them the engine names it by its registration.
BRAND.push([/(\bcallsign:[\w$]+\()([\w$]+)\.flight\)/g, '$1String($2.flight??"").replaceAll("@",""))/*ga-blank-name*/']);
// 12-31 transit cards (repo): "No recent fix" stood over "Reported 1 min ago" (the engine means over 90 s), long lines were cut off, and vehicles without a fleet number were all called by their city.
BRAND.push(
  [/(===(["'`])NO FIX\2\?(?:[\w$]+\()?|"no-fix":(?:[\w$]+\(|\{icon:(["'`])location_off\3,label:\(\)=>[\w$]+\())(["'`])No recent fix\4/g, '$1$4Waiting for update$4/*ga-one-report*/'],
  // on a phone a long line keeps only its first whole part: one line more and the label no longer fits above the credit line, and the engine flips it under Close and the top buttons
  [/(id:String\([\w$]+\),position:[^{}]*?title:([\w$]+)\.title,details:\2\.details)(?=,accent:[\w$]+,interactive:!1,anchorRadiusPx:9)/g, '$1.flatMap((l)=>[...l.replace(" · depth not in the feed","").matchAll(/(.{1,36}|.+?)(?: · |$)/g)].map((m)=>m[1]).slice(0,globalThis.document?.body.classList.contains("mobile-shell")?1:9))/*ga-whole-lines*/'],
  // 01-01: one rule for every city: a vehicle goes by its line (the bubble said Route Blue, its card 0733), else by a number one can read on it, else by what it is. Only what is shown: id and key stay whole, picking and following use those.
  [/(id:([\w$]+)\.label\|\|\2\.id\|\|[\w$]+\.key,)label:\2\.label\|\|null(?=,[^{}]{0,200}?,mode:([\w$]+\.mode)\|\|null,[^{}]{0,400}?route:\2\.routeId&&([\w$]+)\?([\w$]+)\(\4,\2\.routeId\):)/g,
    (_, head, record, mode, feed, label) => `${head}label:(${plainNumber})(${record})??(${modeWord})(${mode})/*ga-vehicle-number*/,name:(${knownLine})(${feed},${record}.routeId,${label}(${feed},${record}.routeId))/*ga-known-line*/`],
);
// FLY TO on a shipwreck stopped 4 km from it: nothing but blue. From 120 km (the engine's own distance for an earthquake) the coast is in the picture.
BRAND.push([/(sighting:5e3,shipwreck:)4e3(?=,)/g, '$112e4/*ga-wreck-coast*/']);
// 12-31 Space Missions (repo: gev/src/layers/launches). A tapped launch threw the map 69,000 to 84,000 km out: focusMission took the far end of the orbit, behind the Earth, as if it stood beside the launch site.
// It now measures how far each point is off to the side and how far behind, so the same whole orbit fills the screen. And with one launch open the dots of all others were hidden and dead (isolateMission,
// missionAnchorVisible): they stay and open; paths and names of the others stay hidden as before.
BRAND.push(
  [/(\.reduce\(\(([\w$]+),([\w$]+)\)=>Math\.max\(\2,)([\w$]+)\(([\w$]+),\3\)\),0\);([\w$]+)=Math\.max\(([\w$]+)\/Math\.max\(Math\.sin\(([\w$]+)\),0?\.1\),/g,
    (_, head, _m, point, dist, pad, range, reach, half) => `${head}(gaFar=>{let gaUp=Math.hypot(${pad}.x,${pad}.y,${pad}.z),gaDown=gaUp-(${point}.x*${pad}.x+${point}.y*${pad}.y+${point}.z*${pad}.z)/gaUp;return Math.sqrt(Math.max(0,gaFar*gaFar-gaDown*gaDown))/Math.tan(${half})-gaDown})(${dist}(${pad},${point}))),0);${range}=Math.max(${reach}/*ga-launch-near*/,`],
  [/(\.isolated=([\w$]+)\?([\w$]+)\.launchId===\2)(?=:\3\.id\.startsWith\((["'`])rocket-launch:\4\))/g, '$1||$3.id.startsWith($4rocket-launch:$4)/*ga-launch-sites-stay*/'],
  [/(\.missionAnchorVisible\([\w$]+,[\w$]+,[\w$]+\.launchId),[\w$]+\._selectedLaunchId\)/g, '$1)/*ga-launch-dots*/'],
);
// 12-30: a plane first seen is drawn up to 300 s behind its report, but the engine flew it back only 60 s: until the clock caught up it stood still in the cockpit under LIVE TRACK, all visit long with our shared list. Both limits are 300 now.
BRAND.push([/(\.minDt=-)60(?=,)/g, '$1300/*ga-no-standstill*/']);
// 12-31 (repo: gev/src/ui/entityContextBridge.js framingFlight, made worse by the 300 above): a plane picked in the search, in a list or with FLY TO was framed where it last reported, but it is drawn behind that: it was past the edge
// of a phone and the map showed bare ground. The camera now goes to where the layer draws it, by the engine's own getTrackedDrawnPosition.
BRAND.push([/(\.flyToBounds\(\{center:)([\w$]+\(([\w$]+)\.lon,\3\.lat,Math\.max\(0,[\w$]+\),\{x:0,y:0,z:0\}\))/g, '$1globalThis.__godsEyeView?.dataManager?.layers.get($3.layerId)?.module?.getTrackedDrawnPosition?.({},{drawnFor:$3.identity?.id})/*ga-plane-in-view*/??$2']);
// 12-31 (repo: gev/src/locations.js PICKED_PLACE_RANGE_M): a hospital, shop or house picked in the search was shown from 180 m up: blurred roofs, the hospital itself half out of the picture. From 1 km away it and its streets are
// in the picture, round the pin that ga-place-pin sets on it.
BRAND.push([/((["'`]?)precise-place\2:)250(?=\})/g, '$11e3/*ga-place-range*/']);
// 12-30: ours. The military list is one copy for 3 minutes (adsblol-key.mjs), and the engine dated it by when it arrived: the same spot looked new every 15 s, so a plane stood at 0 knots and then dashed.
// Date it by the feed's own clock (now, in ms), as the engine does for civil flights.
BRAND.push([/(\(([\w$]+),\{source:[\w$]+\([\w$]+,(["'`])Military aircraft\3\),observedAtMs:)/g, '$1$2.now>1e12?$2.now:/*ga-mil-time*/']);
// 12-31: a tapped news pin opened a card with no link to the story, though the layer's own words promise one. The story and its link are on the News tab: a tapped pin now opens there; Fly to and Pin stay one tab away.
// The list keeps its place, so after a scroll the story opened above what one sees (12-31): it is brought into view.
BRAND.push([/(else [\w$]+\.select\(\{layerId:([\w$]+)\.layerId,id:[\w$]+,[^;]{0,200}?lon:\2\.longitude\}\))(?=\})/g, '$1,$2.layerId==="news"&&setTimeout(()=>{globalThis.dispatchEvent(new CustomEvent("gev:context-show-view",{detail:{list:"news"}}));setTimeout(()=>document.querySelector(".news-readout__selected")?.scrollIntoView({block:"nearest"}),50)})/*ga-news-link*/']);
// 12-31 (repo: gev/src/layers/news/index.js:1625): a finger that lands just beside a news pin. The card reads the click with the engine's finger margin, the News layer read it without: the card opened on a pin
// the layer never picked and showed its internal id (news:report:gdelt-1340495505~0~halo) with no story. Both now read the same click.
BRAND.push([/(let ([\w$]+)=[\w$]+)\.topHit(?=,([\w$]+)=\2\?[\w$]+\(\2\):null;if\(typeof \3==(["'`])string\4&&\3\.startsWith\([\w$]+\)\)\{let\s?\[[\w$]+,[\w$]+\]=\3\.slice\([\w$]+\.length\)\.split\(\4~\4\))/g, '$1.hit/*ga-news-near*/']);
// 12-31: news known only to a state or country stands on a random spot near its middle (a Kansas City story near Emporia) and nothing said so. The place now ends in "(exact spot unknown)": at the end, because the small map card cuts this line and "Somewhere in T..." hid the state (12-31).
BRAND.push([/place:([\w$]+\(([\w$]+)\.place,80\))(?=,precision:[\w$]+\(\2\.precision,16\))/g, 'place:(at=>at&&/^(region|country)$/.test($2.precision)?at+" (exact spot unknown)":at)($1)/*ga-news-place*/']);
// 12-31: Stories, a story picked from the list shows a PLAY button on the map, but the engine lets a map pin play only on its own second tap, so the first tap on PLAY did nothing. A tap on the picked story's pin now plays it.
BRAND.push([/(\b[\w$]+\.value===([\w$]+))&&[\w$]+===\2(?=\?[\w$]+\(\2,[\w$]+\.currentTarget\.querySelector\((["'`])\.pin-thumb\3\)\))/g, '$1/*ga-play-first-tap*/']);
// 12-31: a tap on an air quality dot only drew a ring round it; its card opened from the Context list alone. The tap now opens that same card, through the engine's own openContextCard.
BRAND.push(
  [/([\w$]+\.setParams\(\{station:([\w$]+\.(?:station|reading))\.id\}\))/g, '($1,globalThis.gaCard?.({layerId:"air-quality",id:$2.id})/*ga-air-card*/)'],
  [/function ([\w$]+)(?=\([\w$]+\)\{(?:(?!function)[^\n]){0,220}\[contextCard\] the card could not open)/g, 'globalThis.gaCard=$1;$&'],
);
// 12-31: the Satellites card counts only what is within the Overhead range (250 km) of the middle of the map. With none there it said "100, None in view" under a sky full of satellites
// (repo: gev/src/ui/views/panels/ViewContext.vue:741). It now says "Beyond 250 km", the engine's own translated words for those 100, as on the divider inside the card. Other cards stay.
BRAND.push([/(scopeText:[^{}]*?\?)([\w$]+\((["'`])None in view\3\))(:[^{}]*?divider:)([\w$]+\.scope===(["'`])overhead\6)\?([\w$]+\((["'`])Beyond \{n\} km\8,\{n:[^{}]*\}\)):/g, '$1$5?$7/*ga-sat-range*/:$2$4$5?$7:']);
// 12-31 (repo: gev/src/layers/airQuality/groups.js groupRect, groupTarget): a tapped group of air quality dots flew to an area never smaller than 0.3 degrees, which on an upright phone is the view from 40 km. From there
// every tap flew to where the map already was. The area may now be a third of that (still above every mountain), and when flying there would hardly bring the map closer the engine's own other answer comes: the card of the highest.
BRAND.push(
  [/Math\.max\(\.15,(\([\w$]+-[\w$]+\)\*\.2\))/g, 'Math.max(.05/*ga-air-group*/,$1'],
  [/(\|\|[\w$]+\(([\w$]+)\))(<[\w$]+\(([\w$]+)\)&&)(\2\.north-\2\.south)(?=<\4\.north-\4\.south)/g, '$1*1.2$3($5)*1.2/*ga-air-closer*/'],
);
// 12-31: a file that could not be read was only told in 8 px grey under Import, inside the Tools panel, which is closed by default: a dropped file seemed to do nothing.
// The same words now also show in the engine's own notice, for 6 seconds. It is asked from outside the reading function, where the short name of the page's own controls means something else.
BRAND.push([/\|\|([\w$]+)\(([\w$]+\(([\w$]+)\))\),\3\}(?=function [\w$]+\([\w$]+\)\{return [\w$]+\(\)\?new Promise\([\w$]+=>\{[\w$]+=\{overLimit:[^{}]*\}[^{}]*\}\):[^{}]*\}function [\w$]+\(\)\{var [\w$,]+;([\w$]+)==null\|\|\([\w$]+=\4\.setPanelCollapsed\))/g,
  '||($1($2),gaTold($3,$2)),$3}function gaTold(gaFiles,gaText){gaFiles.some(gaFile=>!gaFile.ok&&!gaFile.cancelled)&&$4?._feedback?._toast?.show(gaText,{durationMs:6e3})/*ga-import-error*/}']);
// 12-31 (repo: gev/src/render/cesium/cameraInput.js suspend): a tool that drags on the map (a drawn box or outline, the imagery box, a camera's handles) holds the camera still, but the hold ended with the drag
// still in Cesium's memory, so a quick drag then threw the map on as if it had been a pan. A hold that ends now forgets the movement made under it, as the engine does after its own anchored zoom.
BRAND.push([/(\.screenSpaceCameraController,[\w$]+\)\},[\w$]+\.set\(([\w$]+),[\w$]+\)\}[\w$]+\.users\+=1;let )([\w$]+)(=[\w$]+,[\w$]+=new Set[^;]*;return\{suspend\([\s\S]{0,200}?&&\3\.holds\.delete\([\w$]+\))(?=\})/g,
  '$1gaStill=()=>{let gaSeen=$2.screenSpaceCameraController?._aggregator;gaSeen?._lastMovement&&(gaSeen.reset(),Object.values(gaSeen._lastMovement).forEach(gaMove=>{gaMove.valid=!1}))},$3$4&&gaStill()/*ga-no-throw*/']);
// Credits worded as each provider's row in data/source-permissions.json asks (inbox audit 12-24). The credit text is in backticks in the built script.
BRAND.push(
  // OpenStreetMap: on the Streets view its credit sat only in the closed drawer; put it on the map line, as Esri's is
  [/(kind:`xyz`,url:[\w$]+,tiling:`webMercator`,maxLevel:[\w$]+,credit:)[\w$]+\(([\w$]+)\)\}/g, '$1{text:$2,href:`https://www.openstreetmap.org/copyright`,inline:!0}/*ga-osm-inline*/}'],
  // Iceland (CC BY 4.0, IRCA terms): name the data and the date it was obtained
  [/(\(Iceland\): )road camera images, fetched live, /g, '$1road camera list and images, accessed on ${new Date().toISOString().slice(0,10)}, '],
  [/Air-quality observations: (<a href="https:\/\/openaq\.org\/"[^>]*>)OpenAQ<\/a>/g, 'Air quality data: $1OpenAQ (openaq.org)</a>'],
  [/(>digitraffic\.fi<\/a>, )license CC BY 4\.0/g, '$1license <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'],
  [/Satellites \(TLEs and SATCAT\): CelesTrak \(/g, 'Orbital data from CelesTrak ('],
  [/City of Austin, TX — (?=<a href="https:\/\/data\.austintexas)/g, 'City of Austin, TX, Austin Transportation &amp; Public Works — '],
);
// 12-30: every ride opened on Local Info, which is only dashes and REGION UNAVAILABLE here: its answer also carries Google News, so our proxy keeps it shut.
// The News and Local pages are gone: asking for Local shows Live Signals, and the arrows go straight between Live Signals and Live Video. With no video there is
// nothing to turn to, so no arrows. They must stay when there is one: on a phone held sideways the small LIVE tab lies under the DISPLAY button.
BRAND.push([/(\.briefPageIndex=)(\(Number\([\w$]+\)%([\w$]+)\+\3\)%\3)(?=[;,])/g, '$1[0,$3>3?3:0,0,3][$2]/*ga-no-empty-brief*/']);
// 12-31 (repo, gev/src/layers/rail/rendering.js displayHeightFor): a train is placed on whatever ground is loaded. From far out that is a coarse tile, and on a tile's edge its skirt, up to
// kilometres down. The drawn height then climbed back at half a metre a second, for an hour, and FOLLOW took the camera under the ground: a black map. More than 40 m off is no railway: go there at once.
BRAND.push([/(if\([\w$]+<=2e3&&![\w$]+)(\)\{let [\w$]+=Math\.max\(0,\([\w$]+-([\w$]+)\.at\)\/1e3\),[^;{}]{0,60};[\w$]+=\3\.h\+Math\.max\(-([\w$]+),Math\.min\(\4,([\w$]+)-\3\.h\)\)\})/g, '$1&&Math.abs($5-$3.h)<40/*ga-train-ground*/$2']);
// 12-31 (repo, gev/src/ui/views/panels/DockedView.vue CAMERA_STATES): a docked still camera said "Docked · live" over a picture minutes old, while its card says SNAPSHOT. It now says "Docked · Snapshot",
// both words from the engine's own translations. A playing video still says live; the dot stays green, the card's bar reads it.
// 01-01: a docked street photo said live as well, over a picture of 2020.
BRAND.push([/([\w$]+\.value\?([\w$]+)\()(["'`])Docked · live\3\)(?=:\2\(\3Docked · out of feed\3\))/g, '$1"Docked")+" · "+$2("Snapshot")/*ga-docked-photo*/']);
BRAND.push([/(\{live:\{dot:(["'`])live\2,tag:)([\w$]+\(\2Docked · live\2\)\},)([\s\S]{0,500}?=>\{var [\w$]+;return ([\w$]+)\.value===\2live\2&&([\w$]+)\.value&&[^;{}]{0,80}\.showingPast\?\2replay\2:)\5\.value(\}\)[\s\S]{0,600}?([\w$]+)\(\2Layer off\2\))/g,
  '{still:{dot:"live",get tag(){return $8("Docked")+" · "+$8("Snapshot")}}/*ga-docked-still*/,live:{dot:"live",tag:$3$4$5.value==="live"&&!$6.value?"still":$5.value$7']);
// 12-31 (repo): PLAY in Authoring hides every panel, the one with STOP too; only Escape stopped it, and a phone has no such key. The engine's own STOP button now stays, alone, in the top corner.
export const SCENE_STOP = 'body.scene-playback-mode:not(.ui-embed,.stories-mode) :is(#left-panel-stack,#left-panel-stack>#scene-panel,#scene-panel>.scene-panel-inner,#scene-panel .scene-controls:has(#scene-stop-btn)){display:block!important;opacity:1!important;overflow:visible!important}body.scene-playback-mode:not(.ui-embed,.stories-mode) :is(#left-panel-stack>:not(#scene-panel),#scene-panel>:not(.scene-panel-inner),.scene-panel-inner>:not(:has(#scene-stop-btn)),.scene-controls>:not(#scene-stop-btn)){display:none!important}body.scene-playback-mode:not(.ui-embed,.stories-mode) #scene-stop-btn{visibility:visible!important;pointer-events:auto!important;position:fixed;z-index:2000;left:12px;top:calc(env(safe-area-inset-top) + 12px);min-width:88px;min-height:44px;background:#000d;color:#fff}';
// 12-31 (repo: gev/src/data/liveStreams.js): NASA restarts its two Space Station streams under new ids, and the engine still asked for the ended ones: "This stream cannot play here", both times.
// The new ids are from NASA's own list, youtube.com/@NASA/streams. ops/monitoring/live-feeds.mjs looks there once a day and goes red when one is no longer live: change the id there and here.
BRAND.push([/\bROboUHfPUrU\b/g, '1NnJYU17ulc'], [/\bM3HKLzjvKPc\b/g, '-7rurBIgjgw']);
// 01-01 (repo: gev/src/layers/satellites/issMounts.js issMountViews): every ride on the Space Station opens on the view from Nauka and took that module's own entry with it: ISS (NAUKA), a Russian flag. The view stays; its card is now the station's, ISS (ZARYA), as the engine does for its Cupola and Kibo views.
BRAND.push([/(\{nauka:)[\w$]+(,zarya:([\w$]+),poisk:[\w$]+,cupola:\3,kibo:\3,docked:[\w$]+\})/g, '$1$3$2/*ga-iss-ride*/']);
export const EMPTY_BRIEF = '#cockpit-signal-stream :is(#cockpit-brief-position,#cockpit-brief-auto,[data-cockpit-brief-index="1"],[data-cockpit-brief-index="2"]),#cockpit-signal-stream:has([data-cockpit-brief-index="3"][hidden]) :is(#cockpit-brief-previous,#cockpit-brief-next){display:none!important}';
// 12-31, Stories. Every shipped story names a chapter after the place under the camera, but looks far past it: "Western Europe" was black sky over Russia. From above 1,000 km it now looks straight down, north up,
// as the engine does in its own flood story and story list. Lower shots keep their tilt. The second rule is the copy the engine keeps in a returning visitor's browser: only heights as shipped (whole 100 km), never a view he saved himself.
BRAND.push(
  [/(camera:\{lat:([\w$]+)\.lat,lon:\2\.lon,alt:\2\.alt,heading:)(\2\.heading\|\|0),pitch:(\2\.pitch\|\|-40)(?=,)/g, '$1$2.alt>1e6?0:$3,pitch:$2.alt>1e6?-90/*ga-story-down*/:$4'],
  [/heading:(Number\(([\w$]+)\.heading\)\|\|0),pitch:(Number\.isFinite\(Number\(\2\.pitch\)\)\?Number\(\2\.pitch\):-35)(?=,roll:Number\(\2\.roll\)\|\|0,\.\.\.\2\.altitudeReference\|\|([\w$]+)!=null&&)/g,
    '...$4!=null&&$4.sourcePackId&&$2.alt>1e6&&$2.alt%1e5===0?{heading:0,pitch:-90/*ga-story-down-saved*/}:{heading:$1,pitch:$3}'],
);
// Stories hid the engine's own message "The globe stopped drawing" with its Reload button: a lost graphics card left a white map and a story playing on.
BRAND.push([/(\.gev-view ?> ?:not\(#cesiumContainer\):not\(#gev-stories)(?=\))/g, '$1,#render-failure']);
// 12-31: a page translated by the browser (a visitor whose language the map does not have) also translated the icons, which are written as words: VIDEO CAMERA lay in big letters over the menu.
// And the browser swaps the text for its own copy, so the ON/OFF, AUTO and count of a layer row stayed at what they said before the tap: a layer that was on read OFF. The browser now leaves all of these alone.
BRAND.push([/(\bclass:(?:[\w$]+\(\[)?(["'`])(?:[\w-]+ )*material-symbols-outlined)(?=\2)/g, '$1 notranslate'], [/(\bclass:(?:[\w$]+\(\[)?(["'`])data-(?:toggle-btn|auto-chip|count))(?=\2)/g, '$1 notranslate']);
// 01-01, batch 12: what a visitor complains about within ten seconds. Each is a fault of the repo; check-built-map.mjs stops the build unless every one of these matched exactly once.
// 1 (gev/src/ui/cctvVideo.js paint): only a video that HAS played could be called stalled, so a camera that sends nothing said "Acquiring frame..." for a minute without a word. After the engine's own 15 seconds it now says so and keeps trying.
// It may be the camera, or the two videos the server plays at once are both taken: the words must be true for both, so never "down" or "offline". Its own state, not "stalled": that means a picture is drawn, and a pin would save the black.
// And a playing video is LIVE: the server's note from the failed try before it ("FALLBACK · DEGRADED") is old by then.
export const LATE_VIDEO = [
  [/([\w$]+)\((["'`])waiting\2\)\),([^]{0,900}?\}else )([\w$]+)===\2playing\2&&([\w$]+)-([\w$]+)>=([\w$]+)&&\1\(\2stalled\2\);/g,
    '$4==="late"||$4==="waiting"||($1.gaSince=0,$1("waiting"))),$3$4==="playing"?$5-$6>=$7&&$1("stalled"):$4==="waiting"&&$5-($1.gaSince||=$5)>=$7&&$1("late")/*ga-late*/;'],
  [/(if\(([\w$]+)&&)(([\w$]+)===(["'`])stalled\5)(\)return\{label:([\w$]+)\(\5VIDEO · STALLED\5\)[^]{0,400}?)(if\([\w$]+\(([\w$]+)\)\)return\{label:`\$\{([\w$]+)\(\5fallback\5\)\} · \$\{([\w$]+)\()/g,
    '$1($3||$4==="late")$6if($2&&$9.sourceKind==="fallback")return{label:$10("live")+" · "+$11("ok"),state:"ready"}/*ga-late-badge*/;$8'],
  [/(&&([\w$]+)\.value!==(["'`])playing\3&&\2\.value!==\3stalled\3\)[^]{0,6000}?:)(([\w$]+\([\w$]+\))\(\3Acquiring frame…\3\))/g, '$1$2.value==="late"?$5("{reason} — retry pending",{reason:$5("Frame unavailable")})/*ga-late-words*/:$4'],
  [/(:([\w$]+)\.value===(["'`])stalled\3\?\3stalled\3:)(?=\3loading\3)/g, '$1$2.value==="late"?"failed"/*ga-late-docked*/:'],
];
// 01-01 (gev/src/layers/cctv/presentation.js): when a video gave up, the card asked for a still; a video camera without one got a blue drawing, "CCTV FEED PLACEHOLDER", as if it were a picture. Asked with the engine's own liveOnly the server says 503 and the card says FRAME · UNAVAILABLE. Cameras with a still of their own keep their last one.
BRAND.push([/(frameUrl:([\w$]+)\.frames\.frameUrlFor\(([\w$]+),[\w$]+)\)(?=,framesCarryTime:)/g, '$1,{liveOnly:$2.model.isVideoFeedCamera($3)&&!$3.hasSnapshot}/*ga-no-blue-card*/)'],
  // 12: healthy cameras read FALLBACK in the header and the list, only because that word stands in the name of their source. We have no Street View either.
  [/(source:(["'`])CCTV) \+ Street View fallback\2/g, '$1$2/*ga-cctv-source*/']);
// 2 (gev/src/ui/layerFinderFilter.js filterLayerRows): the layer list looked only at its own names, so rocket, launch and cctv found nothing and ship found Shipwrecks. It now also reads the words the big search box already knows, plus a few it did not, from their first letter on (rain is not trains).
// 01-01: alone on the line these flew to a place of that name ("animals" to Jersey). Only alone: as words of the engine's own table they also counted inside a name, and "Edwards Air Force Base" lost its base.
// 01-01, batch 20: "space missions", "rocket launches" and "military bases" flew to a town: the list shows "Space Missions (30d)", rocket-launches is the inner name, and the repo calls bases Mapped Installations. A name now counts without what stands in brackets or after the dot, an inner name also with spaces.
const WORD_ALONE = `{__proto__:null,${Object.entries({ 'wildlife-sightings': 'animals,animal,birds,bird,whales,whale', shipwrecks: 'wrecks,wreck', 'weather-radar': 'radar', 'military-installations': 'bases,military bases', 'drone-airspace': 'airspace', 'air-quality': 'pollution' }).flatMap(([id, words]) => words.split(',').map((word) => `"${word}":"${id}"`))}}`;
export const LAYER_WORDS = [
  [/(=)(Object\.freeze\(\{)(?=plane:\[(["'`])flights\3\],)/g, '$1globalThis.gaWords=$2cctv:["cctv"],airplanes:["flights"],jamming:["gnss-integrity"],"gps jamming":["gnss-integrity"],/*ga-words*/'],
  [/\btrains:\[(["'`])transit\1\]/g, 'trains:["rail","transit"]/*ga-trains*/'], // "train" and "trains" find both, in the list and in the search
  // 01-01 (gev/src/ui/omnibarIntent.js, FILLER): the search box throws words such as radio and data away, so "radio" and Enter flew to a village in Russia. The whole name of a layer, as listed or as shown, or one of the engine's own everyday words for it (radio stations), now gives that layer first, in the rows the engine gives a bare layer word.
  [/if\(![\w$]+\.length\)return [\w$]+\([\w$]+\(\[\.\.\.([\w$]+)\(([\w$]+)\),([\w$]+)\]\),([\w$]+),[\w$]+\);(?=[\s\S]{0,500}?\.\.\.([\w$]+)\(\4\)\.slice\(0,2\)\.map\(([\w$]+)=>([\w$]+)\(\6\)\),\3\])/g,
    'let gaTyped=(' + WORD_ALONE + ')[$4.toLowerCase()]??$4,gaFound=[...$5(gaTyped),...$5(gaTyped.replace(/ /g,"-"))],gaLow=gaTyped.toLowerCase(),gaLayer=gaFound.find(gaL=>[gaL.id,gaL.id.replace(/-/g," "),gaL.name,gaL.shown].some(gaN=>String(gaN).toLowerCase().replace(/ [(\u00b7].*$/,"")===gaLow))??gaFound.find(gaL=>gaL.id===globalThis.gaWords?.[gaLow]?.[0]);if(gaLayer)return[{...$7(gaLayer,!0,{best:!0}),gaNamed:!0},...$1($2).slice(0,2),$3]/*ga-layer-first*/;$&'],
  // rain and Enter went to Rain in Bavaria: the engine keeps seven words for the town of that name (omnibarEnter.js, PLACE_WORDS). Rain is the rain radar now, as weather, clouds and storms are their layers.
  [/(new Set\(\[(?:(["'`])[a-z]+\2,)*)(["'`])rain\3,(?=\3ski\3,\3street\3)/g, '$1/*ga-rain*/'],
  // the engine never runs Radio on Enter without a verb, because it can play; the whole name typed is asking for it
  [/(case ?(['"`])layer\2:return ?!!([\w$]+)\.best&&\()/g, '$1$3.gaNamed||/*ga-layer-runs*/'],
  [/\[([\w$]+)\.name,\1\.englishName\]\.join\((["'`]) \2\)\.toLocaleLowerCase\(\)\.includes\(([\w$]+)\)/g, '($&||Object.keys(globalThis.gaWords??{}).some(gaWord=>gaWord.startsWith($3)&&gaWords[gaWord].includes($1.id))||Object.entries(' + WORD_ALONE + ').some(([gaWord,gaId])=>gaId===$1.id&&gaWord.startsWith($3))/*ga-list-words*/)'],
];
// 12 (gev/src/layers/firms/queries.js): hundreds of red DETECT brackets over Africa or Siberia hid the fires. The engine leaves them out above 3,000 km, "without carpeting Africa"; now at every height. Glow, the cards with MW, and the bracket of a chosen or spotlit fire stay.
export const NO_FIRE_WALL = [
  [/if\([\w$]+\)(?=return [\w$]+\(\),null;let [\w$]+=Number\.isFinite\([\w$]+\.maxCount\)\?[^;]{0,80},[\w$]+=Number\.isFinite\([\w$]+\.ahead\))/g, 'if(!0/*ga-no-fire-walk*/)'],
  [/(\.skipLabel=[\w$]+\|\|([\w$]+)&&![\w$]+,[^{}]{0,40}\};)if\(\2\)(?=\{)/g, '$1if(!0/*ga-no-fire-wall*/)'],
];
// 8 (gev/src/layers/weather/index.js): Satellite clouds opened on North America, a rectangle with straight cut edges and nothing for the rest of the world. It opens on Global now; its own chip, heading and time still say hourly, 2 to 3 hours late.
// The saved state starts there too, by the engine's own absentValue: a link from before, which names no region, still opens North America, and a new one says which.
BRAND.push([/((["'`])lightning\2:\2clouds)-regional\2(?=[,;])/g, '$1$2/*ga-clouds-global*/'],
  [/(\((["'`])product\2,\2p\2,\2clouds)-regional\2(,\[\2clouds\2,\2clouds-regional\2\],\{[^{}]*\})(?=\))/g, '$1$2$3,{absentValue:"clouds-regional"}/*ga-clouds-links*/']);
// 3 (gev/src/data/transitFeeds.js, layers/rail, data/transitPolicy.js): a Norwegian line read VYG:Line:R31, its bus VYX:VehicleRef:5309380, a train 518-2027-01-01, a bus "stopped at stop 70081". The code before the line and the date after the number go. The stop's number goes too: the card under it says "Stopped at a stop", and no city gives us names.
// 4: the label gave the heading the vehicle reported (175), the card the way it is drawn (210). One heading, the card's.
// 01-01: what is left is not always the number on the bus: BRA:Line:4_6200 is line 200, TEL:Line:8143 line 143, SJN:Line:79 is R75. Checked against all 4,656 lines Entur lists: for these five operators a code of up to three signs is the number,
// but for five old ones in Oslo. Every other Norwegian code gives no line, and the card names the vehicle. Nor does a code of five digits or more: a Dutch bus said Route 167197.
const LINE_NUMBER = '/^(?:(?:RUT|SKY|MOR|VYG|VKT):line:(?!(?:370|75|78|80|84)$$)(\\w{1,3})|[a-z]{3}:\\w*line:.*|\\d{5,})$$/i,"$$1")';
export const PLAIN_VEHICLES = [
  [/(if\(!([\w$]+)\|\|typeof\([^)]*\.routeLabel\)!=(["'`])function\3\)return )\2;/g, `$1$2?.replace?.(${LINE_NUMBER}??$2/*ga-plain-line*/;`],
  [/(function [\w$]+\(([\w$]+)\)\{)(?=if\(typeof \2!=(["'`])string\3\|\|!\2\.includes\(\3_\3\)\)return \2;let [\w$]+=\/\^\[A-Z\]\{2,4\}_)/g, `$1$2=$2?.replace?.(${LINE_NUMBER}??$2/*ga-plain-rail-line*/;`],
  [/(name:)(([\w$]+)\(([\w$]+)\.label\)\|\|\3\(\4\.id\)\|\|null),route:(\3\(\4\.routeId\))(?=,headsign:)/g, `$1($2)?.replace(/-\\d{4}-\\d\\d-\\d\\d$/,"")??null,route:$5?.replace(${LINE_NUMBER}||null/*ga-plain-train*/`],
  [/(\{vehicle:)([\w$]+)\.id(\}\)\}\$\{\2\.label&&\2\.label!==\2\.id\?)/g, `$1String($2.id).replace(/^.*:|-\\d{4}-\\d\\d-\\d\\d$/g,"")/*ga-plain-id*/$3`],
  // 01-01: the bubble of a bus without a line we know was still titled Vehicle VYX:VehicleRef:5361562; a train's the same way. It now follows the rule of plainNumber, and says Bus when there is no such number. Only what is shown: the short number cannot become the record's own label where the feed is read, because the engine finds a vehicle
  // by its label only when no other has the same (transit/selection.js vehicleKeyFor), and two operators can both have a bus 100: picking and following it from the list would then do nothing. The id stays whole.
  [/([\w$]+)\((["'`])Vehicle \{vehicle\}\2,\{vehicle:([\w$]+)\.label\|\|\3\.id\}\)(?=\}`,[\w$]+=\[`\$\{([\w$]+\([\w$,]+\))\} · )/g, (_, t, _q, record, mode) => `((gaNr)=>gaNr?${t}("Vehicle {vehicle}",{vehicle:gaNr}):${mode})((${plainNumber})(${record}))/*ga-plain-title*/`],
  [/(\{vehicle:[\w$]+\|\|)([\w$]+)\.id(?=\}\))/g, '$1String($2.id).replace(/-\\d{4}-\\d\\d-\\d\\d$/,"")/*ga-plain-rail-title*/'],
  [/(\$\{)[\w$]+\.routeId(\?[\w$]+\((["'`])Route \{route\}\3,\{route:([\w$]+\([\w$]+,[\w$]+\.routeId\))\}\))/g, '$1$4$2/*ga-line-or-vehicle*/'],
  [/if\([\w$]+\.routeId\)(?=\{let [\w$]+=[\w$]+\((["'`])Route \{route\}\1,\{route:([\w$]+\([\w$]+\.routeId\))\}\))/g, 'if($2)/*ga-line-or-train*/'],
  [/return ([\w$]+)\.stopId(?=\?\1\.status===(["'`])STOPPED_AT\2\?[\w$]+\(\2Last report: stopped)/g, 'return !1/*ga-no-stop-number*/'],
  [/Number\.isFinite\([\w$]+\.bearing\)(?=&&[\w$]+\.push\([\w$]+\((["'`])reported hdg )/g, '!1/*ga-one-heading*/'],
];
// 11 (gev/src/voice/gevActions.js flyToLocation): a coordinate typed in the search was shown from 170 m up, over a smeared photo. It is shown from 1 km away now, as a picked place is (ga-place-range).
BRAND.push([/(\{range:([\w$]+)\|\|)250(,pitch:-35,heading:0,buildingHeight:0,[^]{0,300}?rangeM:Math\.round\(\2\|\|)250(?=\))/g, '$11e3$31e3/*ga-typed-range*/']);
BRAND.push(...LATE_VIDEO, ...LAYER_WORDS, ...NO_FIRE_WALL, ...PLAIN_VEHICLES);
// 01-01, batch 14: the faults a fresh tester wrote down. All of the repo; the build stops unless each matched exactly once.
BRAND.push(
  // gev/src/ui/views/panels/ViewContext.vue: the Elevation tile printed the height over the satellites' zero line: 40 m at Schiphol, which lies 3 m under the sea. The engine's own gap table, as in its corner read-out, now comes off; until that has loaded there is no tile.
  [/function ([\w$]+)\([\w$]+,[\w$]+\)\{(?=if\(![\w$]+\)throw Error\((["'`])geoid\.js: geoidHeight\(\) called)/g, 'globalThis.gaGeoid=$1;$&/*ga-geoid*/'],
  [/(Number\.isFinite\([^;{}]{0,60}\.groundM\)&&)([\w$]+\.push\(\{label:[\w$]+\((["'`])Elevation\3\),value:[\w$]+\(\3\{n\} m\3,\{n:[\w$]+\(Math\.round\()([\w$]+\.value)\.groundM(\)\)\}\)\}\))/g,
    '$1(gaM=>{try{gaM=Math.round($4.groundM-globalThis.gaGeoid($4.center.lat,$4.center.lon))+0}catch{return}$2gaM$5})()/*ga-sea-level*/'],
  // gev/src/layers/cctv/lifecycle.js: Cameras asked for the ground under every camera on Earth, 115 requests, and the limit is 90 a minute: cameras, planes and ships in view then stood at a guessed height. Nothing is asked ahead now;
  // a camera in view asks for its own square, and one without an answer stands on the drawn ground, both the engine's own ways.
  [/[\w$]+\.ground\.resolveGroundPriors\(([\w$]+)\)/g, '$1.map(()=>null)/*ga-no-world-heights*/'],
  // gev/src/ui/views/panels/SpotConditions.vue: "100, None nearby" over a list of dams from 377 km on says Beyond 250 km; plate readers and street traffic, of which only what the view needs is loaded, say Loaded, not Within 250 km of Atlanta; and bike share,
  // which loads below 48 km, says so instead of none near New York. All in the engine's own translated words.
  [/(\{beyondOnly:([\w$]+),id:([\w$]+)\.layerId,[\s\S]{0,400}?:)(([\w$]+)\(([\w$]+)\|\|\2\?(["'`])none\7:\7nearby\7\))(?=[\s\S]{0,900}?,([\w$]+)=[\w$]+\(\(\)=>[\w$]+\.value\?([\w$]+)\(\7Outside the swath\7\))/g,
    '$1$2?$8.value:!$6&&/^(alpr-cameras|traffic)$$/.test($3.layerId)?$5("loaded"):(gaKm=>gaKm?$9("Fly below {km} km to a covered city",{km:gaKm[1]}):$4)($3.layerId==="bikeshare"&&/^Fly below (\\d+)/.exec(globalThis.__godsEyeView?.dataManager?.layers.get("bikeshare")?.module?.getStats().statusMessage))/*ga-count-words*/'],
  // gev/src/ui/styles/cockpit.css: the altitude scale had its higher numbers lower down, which no altimeter has. The makers meant it, as a mirror of the speed scale; that one has its own rule and stays.
  [/(\.cockpit-altitude-rim-scale>span\{top:calc\(50% )\+( \(var\(--slot\) \* 8%\)\);[^{}]*?rotateZ\(calc\(var\(--slot\) \* )-(1\.7deg\)\);)/g, '$1-$2$3/*ga-altitude-up*/'],
  // gev/server/providers/aircraft/enrichment.js puts maker and type together, and some types start with the maker: "Boeing BOEING 737-8200"
  [/(\.typeName=[\w$]+\(([\w$]+)\.typeName,[\w$]+\.typeName\))(?=\|\|null)/g, '$1?.replace(/^(.+?) \\1(?= )/i,"$$1")/*ga-maker-once*/'],
  // "189 kmS": the build drops a space at the start of a piece of the page
  [/(>=\.05&&([\w$]+)\.direction\?[^;]{0,60}?\{key:0\},\[[\w$]+\()(?=[\w$]+\([\w$]+\([\w$]+\)\(\2\.direction\)\))/g, '$1" "+/*ga-space*/'],
  // "1500 nearby · 1500 on screen" stood in four squeezed lines beside its name: a long count has its own line, as the engine's own "10.2K of 11K" has
  [/("data-count-cap":)([\w$]+\.count)\.cap(?=\})/g, '$1$2.cap||$2.text.length>12/*ga-count-line*/'],
  // a train at 2 km/h on its card was at 1 kt in the chart under it
  [/([\w$]+\([\w$]+\))\((["'`])\{n\} kt\2,\{n:([\w$]+\([\w$]+\))\(Math\.round\(([\w$]+\.value\[[\w$]+\.value\.length-1\])\)\)\}\)/g, '(/^(vehicle|train)$$/.test(globalThis.gaOpenCard?.()?.kind)?$1("{n} km/h",{n:$3(Math.round($4*1.852))}):$&)/*ga-train-speed*/'],
);
// 12-31: in a plane or ship ride on a window 1200 px or wider the engine moved its clock and position up, onto its own VIEW and ALT lines. Those now stand above them.
// 01-01: MILITARY FEED OFF and TRACK ACQUIRED were printed through the time beside them.
// 74 (gev/src/ui/styles/cockpit.css): the plates behind speed, height and compass let two thirds and more of the ground through, and heading and position had none: over sand or concrete the numbers could not be read. Same plates, same colour, darker; the compass one a step back, or it cuts through its own tilted letters.
export const RIDE_PLATES = '.cockpit-readout,.cockpit-heading-value,.cockpit-position-readout,.cockpit-altitude-rim-scale>span b{background:rgb(var(--color-surface-recessed-rgb)/.75);border-radius:4px}.cockpit-compass-tape:before{background:rgb(var(--color-surface-recessed-rgb)/.75);transform:translateZ(-20px)}.cockpit-compass-tape span{color:rgb(var(--color-text-tint-rgb)/.85)}';
export const RIDE_CORNER = '@media (min-width:1200px){body.cockpit-mode:has(.cockpit-position-readout) #intel-hud .hud-bottom-right{bottom:max(94px,min(11vh,118px) - 20px)!important}}.cockpit-signal-list strong{padding-inline-end:56px}';
export function rebrand(text) { return BRAND.reduce((s, [re, to]) => s.replace(re, to), text); }
// 12-21: translated text still said GEV. Only in the language files, and only inside a translated value ("english":"value"):
// keys must keep matching the code, and an all-caps setting name such as GEV_PREFER_CODEX_OAUTH is not the brand.
export const LANGUAGE_FILE = /^assets\/(ar|de|es|fr|he|it|ja|pt|ru|sv|uk|zh-CN|zh-Hant)-[^/]*\.js$/;
// The two search-box values also offer the chat we do not have; the clause as each language writes it, cut from those two values only.
const CHAT_CLAUSE = /،? أو اسأل GEV| oder GEV fragen|,? o pregunta a GEV|,? ou interrogez GEV|, או שאל את GEV| או שאלה ל-GEV| oppure chiedi a GEV|するか、GEVに質問| またはGEVに質問| ou pergunte ao GEV| или спросите GEV| eller fråga GEV| або запитайте GEV|，或向 GEV 提问| 或问 GEV|，或向 GEV 提問| 或問 GEV/g;
const SEARCH_VALUE = /((["'`])Search places, layers(?:(?!\2)[^\\\n])*\2\s*:\s*)(["'`])((?:\\[\s\S]|(?!\3)[^\\])*)\3/g;
// 12-31: English lines of our own stayed English in all 13 languages. Each takes that language's words for the engine line beside it; if the engine drops that line, ours stays English.
const OWN_WORDS = [
  ['Live flights, ships, satellites, cameras and weather on one 3D globe. Loading...', 'LOADING LIVE DATA'], ['Loading the map...', 'LOADING LIVE DATA'],
  ['SIMULATED — no live traffic data', 'Simulated'], ['Simulated (no live traffic data)', 'Simulated (no live flow on this road)'],
];
// 12-31: Contact and Privacy stayed English. The engine has neither word (its CONTACT is a radar target), so each language file gets ours; the engine then translates the two links itself (data-i18n), also when the language changes.
export const LINK_WORDS = { ar: ['اتصل بنا', 'الخصوصية'], de: ['Kontakt', 'Datenschutz'], es: ['Contacto', 'Privacidad'], fr: ['Contact', 'Confidentialité'], he: ['צור קשר', 'פרטיות'], it: ['Contatti', 'Privacy'], ja: ['お問い合わせ', 'プライバシー'],
  pt: ['Contato', 'Privacidade'], ru: ['Контакты', 'Приватность'], sv: ['Kontakt', 'Integritet'], uk: ['Контакти', 'Приватність'], 'zh-CN': ['联系我们', '隐私'], 'zh-Hant': ['聯絡我們', '隱私'] };
// "key": and its value, as the build writes them: any quote, a one-word key without quotes, a value used twice as a variable
const entry = (key) => new RegExp(`((?:(?<k>["'\`])${key.replace(/[.()]/g, '\\$&')}\\k<k>${/^\w+$/.test(key) ? `|(?<=[{,])${key}` : ''})\\s*:\\s*)((?<q>["'\`])(?:\\\\[^]|(?!\\k<q>)[^\\\\])*\\k<q>|[\\w$]+)`, 'g');
export function rebrandTranslations(source, language) {
  let text = source.replace(SEARCH_VALUE, (m, key, _, q, value) => `${key}${q}${value.replace(CHAT_CLAUSE, '')}${q}`);
  for (const [ours, theirs] of OWN_WORDS) { const words = entry(theirs).exec(text)?.[3] ?? JSON.stringify(ours); text = text.replace(entry(ours), (_, key) => key + words); }
  text = text.replace(entry('CLEAR'), (all, _, k, words) => `"Clear sky":${/^[\w$]/.test(words) ? `(gaSky=>gaSky[0]+gaSky.slice(1).toLowerCase())(${words})` : words.slice(0, 2) + words.slice(2).toLowerCase()},${all}`);
  const links = LINK_WORDS[language];
  if (links) text = text.replace(entry('Close'), (close) => `"Contact":"${links[0]}","Privacy":"${links[1]}",${close}`);
  // every string literal is consumed in turn, so a colon inside a key can never shift the pairing; only one after a colon is a value
  return text.replace(/(:\s*)?(["'`])((?:\\[\s\S]|(?!\2)[^\\])*)\2/g, (m, colon, q, value) => (colon ? `${colon}${q}${value.replace(/GEV(?![A-Z0-9_])/g, 'Atlas')}${q}` : m));
}

// ---- batch 16 (01-01) ---- the worst finds of the blind tester's second round, all faults of the repo; check-built-map.mjs stops the build unless each rule marked ga-... matched exactly once.
// 32 (gev/src/keylessGeocoder.js, src/locations.js placeFramingViewport): the place service answers "Cairo" and "Moscow" with the province of that name: the middle of Cairo's is 31 km out in the desert. The engine has its own list of 31,827 cities:
// the one of that name inside the very box the service gave is the city. A province counts only when it is no bigger than such a city's own (200 km corner to corner) and holds a city of a million with its name; Delaware and Toledo stay what
// they are. Under 10 km off nothing changes, so London and New York stay to the metre, and a village never takes the place of a big city of its name.
export const cityPoint = (name, lat, lng, types, box) => { try {
  const plain = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), [west, north, east, south] = box, flat = Math.cos(lat * Math.PI / 180), km = (a, b) => Math.hypot(a, b * flat) * 111;
  const people = types.includes('locality') ? 0 : types.includes('administrative_area_level_1') && km(north - south, east - west) < 200 ? 1e6 : Infinity;
  const at = globalThis.gaCities?.find((c) => c[3] >= people && c[1] < north && c[1] > south && c[2] > west && c[2] < east && plain(c[0]) === plain(name)); // the list is the largest first
  return at && km(at[1] - lat, at[2] - lng) > 10 ? [at[1], at[2], ['locality']] : [lat, lng, types];
} catch { return [lat, lng, types]; } };
// 36 (gev/src/library/extent.js): ZOOM went to the middle of everything a set holds. With Guam in it the middle of the US is open ocean, and the nautical charts say "the whole world", so Africa. An American set that reaches the mainland now
// shows the mainland; every other area gets a sixth of room on each side, or its outermost points lie behind the panels. A set that loads only from close by keeps its own place.
// 77: Germany's own map calls itself worldwide (so Ghana), and the box of Norway's maps has its middle in Sweden: those open on Germany, and on the coast round Bergen, where land and sea maps both have something to show.
export const zoomArea = (area, entry) => {
  if (!area || Number.isFinite(area.maxAltitudeM)) return area;
  if (entry?.id === 'bkg-topplus-open') return { west: 5.5, south: 47, east: 15.5, north: 55.2 };
  if (/^kartverket-/.test(entry?.id)) return { west: 1.3, south: 57.9, east: 9.3, north: 62.9 };
  const land = entry?.coverage ?? {}, wide = area.east - area.west, high = area.north - area.south;
  if (String(land.countries) === 'US' && wide > 100 && land.bbox?.[2] > -70) return { west: -125, south: 24, east: -66, north: 50 };
  return { ...area, west: area.west - wide / 6, east: area.east + wide / 6, south: area.south - high / 6, north: area.north + high / 6 };
};
// 39 (gev/src/library/formats.js): "value: 0.139 / end_measure: ..." on the map are the supplier's own column names. A line gets words only where the entry's own description in the repo gives the unit (BfS: µSv/h; Fintraffic: knots and course,
// 102.3 and 360 mean unknown). Iceland's names the things, not the unit: its words are translated, the number stays as it came. The camera type in Amsterdam stands alone.
// 70: a port alert of 2020 read "alertlevel: RED" and nothing else, its date only under More details as 1,607,774,400,000. The list goes back to 2019, so the date stands beside the alert. The order of the list is worked out before this.
export const plainFields = (lines, set) => lines.flatMap((line) => {
  const [, field, raw] = /^(\w+): (.*)$/.exec(line) ?? [], value = raw?.replace(/^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)(?::[\d.]+)?(?:Z|\+00:00)$/, (_, day, time) => field === 'date' && time === '00:00' ? day : `${day} ${time} UTC`); // 148: a date, not a computer's
  if (field === 'alertlevel' && set.fromdate > 1e11) return [`Alert of ${set.fromdate = new Date(set.fromdate).toISOString().slice(0, 10)}: ${value.toLowerCase()}`];
  if (field === 'n_affectedports') return [`Ports affected: ${value}`];
  if (/^(end_measure|objectnummer)$/.test(field) || field === 'sog' && +value >= 102.3 || field === 'cog' && +value >= 360) return [];
  // batch 24 (01-02): any other column name becomes words, and a unit that ends the name (_mw, _kt, temp_c) is one too; damkategori is a class without a key. The ships of a strait are its entry's "annual vessel transits", not ships there now. A unit in the name or on a line of its own goes behind the number.
  if (!field || field === 'damkategori') return field ? [] : [line];
  if (/^units?$/.test(field) && lines[0].startsWith('value: ')) return [];
  const unit = { mw: ' MW', kt: ' kn', c: ' °C' }[/_(mw|kt|c)$/i.exec(field)?.[1].toLowerCase()] ?? (field === 'value' ? /^units?: (.*)$/.exec(lines[1])?.[1].replace(/^/, ' ') : '') ?? '';
  const word = { Hiti: 'Air temperature', Vindhradi: 'Wind speed', Veghiti: 'Road temperature', Dags: 'Measured', idriftsattaar: 'In use since', FATALS: 'Deaths', HARM_EVNAME: 'First hit', HOURNAME: 'Hour', WEATHERNAME: 'Weather', VALID_ISO: 'Valid from', EXPIRE_ISO: 'Expires', OCC_CLS: 'Use', PrimSource: 'Main source', n_turbines: 'Turbines', industry_top1: 'Main industry', rec_type: 'Type', raw_text: 'Report', temp_c: 'Temperature', city_name: 'City', state_code: 'State', alertlevel: 'Alert level', areaDesc: 'Area', eventAwarenessName: 'Warning', magnitudeValue: 'Magnitude', vessel_count_total: 'Ships a year' }[field]
    ?? (/^(value|sog|cog|typeGedetailleerd)$/.test(field) ? null : field.replace(/_(mw|kt|c|0\d+)$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('_', ' ').toLowerCase().replace(/^./, (a) => a.toUpperCase()));
  return [word ? `${word}: ${value}${unit}` : field === 'value' && set.end_measure ? `Gamma dose rate: ${value} µSv/h` : field === 'sog' ? `Speed: ${value} kn` : field === 'cog' ? `Course: ${value}°` : field === 'typeGedetailleerd' ? value : set.timeseries ? `Water level: ${value}${unit}` : `Value: ${value}${unit}`];
});
BRAND.push(
  // 31 (gev/node_modules/@cesium/engine ScreenSpaceCameraController.js): Cesium keeps the place on the ground the last wheel turn, pinch or tilt aimed at, and takes it again when the mouse has not moved since. After a flight that place is where
  // one was before: one notch over Oslo threw the map back to Togo. A drag was dead, or after one begun in the sky three times too fast. Every flight of the engine first says so in one place (src/render/cesium/camera.js, command); Cesium now forgets its old aim there. -1 is Cesium's own "nothing remembered".
  // The scene and the kind of command have the same short name in the built file, one inside the other: hence gaKind.
  [/(,[\w$]+=)([\w$]+)=>([\w$]+)\.fire\(\{kind:\2\}\)(?=,[\w$]+=[\w$]+\(\{scene:([\w$]+),widget:)/g, '$1gaKind=>{let gaCam=$4.screenSpaceCameraController;for(let gaKey of["_zoomMouseStart","_rotateMousePosition","_tiltCenterMousePosition"])gaCam?.[gaKey]&&(gaCam[gaKey].x=-1);$3.fire({kind:gaKind})}/*ga-fresh-aim*/'],
  // 32
  [/(\.then\(([\w$]+)=>\(\{meta:\2\.meta,rows:)(\2\.rows)(?=,cells:)/g, '$1globalThis.gaCities=$3/*ga-cities*/'],
  [/(,([\w$]+)=[\w$]+\(([\w$]+)\);)(?=return\{lat:([\w$]+),lng:([\w$]+),name:([\w$]+),label:[\w$]+\(\3\)\|\|\6,types:\2,)/g, (_, head, types, place, lat, lng, name) => `${head}[${lat},${lng},${types}]=(${cityPoint})(${name},${lat},${lng},${types},${place}.extent)/*ga-city-point*/;`],
  // the engine's own cure for a city far off the middle of its box (40 km round the city) began at 300 km; for a city it begins at 60. Regions and countries stay.
  [/(if\(Array\.isArray\(([\w$]+)\)&&\(\2\.includes\((["'`])country\3\)[^]{0,900}?\.spanKm<=)300(?=\|\|)/g, '$1(Array.isArray($2)&&$2.includes("locality")?60:300)/*ga-city-box*/'],
  // 36
  [/(function [\w$]+\()([\w$]+)(\)\{var [\w$]+,[\w$]+;return)(\(\([\w$]+=[\w$]+\.layers\.get\([\w$]+\()\2(\)\)\)==null\|\|\([\w$]+=[\w$]+\.module\)==null\|\|\([\w$]+=[\w$]+\.getExtent\)==null\?void 0:[\w$]+\.call\([\w$]+\)\)\?\?null)(?=\}async function [^]{0,700}?\?\[\]:([\w$]+)\.filter\()/g,
    (_, head, id, mid, get, rest, entries) => `${head}gaId${mid}(${zoomArea})(${get}gaId${rest},${entries}.find(gaSet=>gaSet.id===gaId))/*ga-zoom-area*/`],
  // 37 (gev/docs/CURRENT-STATE.md:912 names it): the aurora forecast carries stray numbers along the equator, painted as a green band over Africa. No aurora comes within 10 degrees of it; the aurora is the only set read this way.
  [/(!Number\.isFinite\(([\w$]+)\[2\]\)\|\|Math\.abs\(\2\[1\]\)>90)(?=\)[\w$]+\+=1;else)/g, '$1||Math.abs($2[1])<10/*ga-no-equator*/'],
  // 38 (gev/src/library/layers.js minimumTerrainLevelFor): sea depths, land register and two more are drawn from close by only, and far out their row said just DRAPED over an unchanged map. It now says the engine's own "zoom in to load this layer". Measured on the map: for zoom 11 the first pieces come at about 90 km on a desktop and between 60 and 50 on a phone, for zoom 14 at 11.5 km.
  [/function ([\w$]+)(?=\([\w$]+\)\{var [\w$]+,[\w$]+;let [\w$]+=\(\w+==null\|\|\([\w$]+=[\w$]+\.source\)==null\?void 0:[\w$]+\.minZoom\)\?\?0;if\()/g, 'globalThis.gaFromLevel=$1/*ga-from-level*/;$&'],
  [/(library-tiles:\$\{([\w$]+)\.id\}`\)\},async destroy\(\)\{[^{}]{0,120}\},getStats\(\)\{return [^{}]{0,20}\?[^{}]{0,20}\?\{[^{}]{0,60}\}:[\w$]+\?)(?=\{count:1,countLabel:[\w$]+\((["'`])DRAPED\3\),(lastUpdate:[\w$]+),)/g,
    '$1globalThis.__godsEyeView?.viewer?.camera?.positionCartographic?.height>(globalThis.document?.body.classList.contains("mobile-shell")?12e7:2e8)/2**(globalThis.gaFromLevel($2)+1)?{count:0,$4,status:"zoom-in",statusMessage:"zoom in to load this layer"}/*ga-draped-far*/:'],
  // 39
  [/(\b([\w$]+)\.__gevDetails=[^;]{0,300}?:)([\w$]+)(?=\/\*ga-gauge-words\*\/)/g, (_, head, set, lines) => `${head}(${plainFields})(${lines},${set})/*ga-field-names*/`],
  // 40 (gev/src/ui/views/panels/LayerCard.vue): NEAREST stood on a plane parked at Bournemouth, 68 km off, above nearer ones in the air: the list has two parts and the first got the badge. With planes listed in the air as well, none has it.
  [/(\(\{layerId:([\w$]+)\.layerId,layerName:\2\.name,icon:\2\.icon,count:([\w$]+)\.length,items:\3,firstIndex:[\w$]+,noBadge:![\w$]+)(?=\}\))/g, '$1||$2.overheadRows.length>0/*ga-no-badge*/'],
  // 57 (gev/src/ui/inspectorSpatialIndex.js): a wreck in view was measured from the middle of the map, one beyond from the edge of the view: 14 km stood below 47. All from the middle now.
  [/(\?\{edgeKm:([\w$]+),rowKm:)([\w$]+)=>\2\(\3\)\|\|([\w$]+)\(\3\)(?=\}:\{edgeKm:\4,rowKm:\4\})/g, '$1$4/*ga-from-middle*/'],
  // 43 (owner 12-24: choices that need a key we do not have are not listed): the road sources TomTom and Hybrid, Google's "Search nearby sites", and the library entries the server says it cannot give. One already added stays, so it can be removed.
  [/\.\.\.([\w$]+)\.length>1(?=\?\1\.map\(([\w$]+)=>\(\{id:`roads-\$\{\2\}`)/g, '...!1/*ga-one-road-source*/'],
  [/(return )[\w$]+\.enabled(?=\?\{chips:\[\{id:(["'`])search-nearby\2)/g, '$1!1/*ga-no-nearby*/'],
  [/(\{var ([\w$]+);return\(\(\2=[\w$]+\.get\(([\w$]+)\.id\)\)==null\?void 0:\2\.listed\)!==!1)(?=\}\)\.map\([^]{0,300}?added:([\w$]+)\.added\.includes\()/g, '$1&&($2?.available!==!1||$4.added.includes($3.id))/*ga-can-be-had*/'],
  [/Road traffic; live congestion needs your own TomTom key\./g, 'Road traffic, simulated.'],
  [/(about:[\w$]+\((["'`])Road traffic, simulated\.\2\),sources:\[)\[(["'`])TomTom\3,[\w$]+\((["'`])[^"'`]*\4\),(["'`])https:\/\/www\.tomtom\.com\/\5\](?=\])/g, '$1/*ga-no-tomtom*/'],
  // 44: nobody outside America reads that in "FAA SUA". Not in the name: that is the key of the translations.
  [/(source:(["'`]))FAA SUA\2/g, '$1FAA · US only$2/*ga-airspace-us*/'],
  // 50 (gev/src/layers/launches/panel.js): during a replay the card showed the height of the satellite today, 551 km with the rocket still on the pad. No height and speed until the replay is over.
  [/(,)([\w$]+=[^;]{0,120}?\.height:null,([\w$]+)=[\w$]+==null\?void 0:[\w$]+\.speedMps;)(?=([\w$]+)\._missionTelemetry=\{distance:Number\.isFinite\(([\w$]+)\))/g, '$1$2$4._replayCameraLaunchId&&($5=$3=null)/*ga-replay-height*/;'],
  // 51: the card's title was the rocket, FALCON 9 BLOCK 5; the mission's own name is in the same record.
  [/(\.shortMissionLabel\()([\w$]+)\.name(?=,32\)\.toUpperCase\(\),provider:)/g, '$1$2.missionName||$2.name/*ga-mission-name*/'],
  // 58 (gev/src/ui/styles/recent-imagery.css): the rule for the A and B tags also took the arrow in the round handle and pushed it out of its circle. And picking B took the previewed A away: nothing was compared. The A one sees is then pinned.
  [/(#recent-imagery-split-line) span(?=\{)/g, '$1>span/*ga-split-arrow*/'],
  [/(!!\([^;]{0,60}\|\|([\w$]+)\(\)\.preview\);[^]{0,120}?,setAssignment\(([\w$]+),[\w$]+\)\{[^]{0,260}?\?\([\w$]+!==[\w$]+&&[\w$]+\(\),!1\):\()(?=([\w$]+)&&([\w$]+)\[([\w$]+)\[\3\]\]===\4&&)/g, '$1$4&&!$5.a&&($5.a=$2().a)/*ga-keep-a*/,'],
  // 60: "feels -0": -0.3 rounded
  [/(\(`number`,Intl\.NumberFormat,[\w$]+\)\.format\()([\w$]+)(?=\))/g, '$1$2===0?0:$2/*ga-no-minus-zero*/'],
  // 61 (gev/src/layers/streetLevel/index.js): its row asks for lastUpdate, the layer says loadedAt: "never" beside 689 streets
  [/(countNoun:[^{}]{0,80}?,)(loadedAt:)([\w$]+\.loadedAt)(?=,recordsRevision:)/g, '$1lastUpdate:$3/*ga-street-time*/,$2$3'],
);
// 46: ON and OFF in Chinese and Japanese were 9 px: a smudge. 56: a place or distance that starts with a number takes its direction from its first letter in Hebrew and Arabic, as the engine does for its other lists. 61: the date beside the slider and 62: the scale under the lightning colours go on a second line instead of over the edge.
// 01-01 (ui/views/panels/LayerCard.vue): in Context a tap on "Shipwrecks 1,298" did nothing, only the small arrow beside it opened the card. On a phone the arrow's own finger field (tap-area.css) covers the whole line.
// 73 (ui/styles/spot-conditions.css): a layer with a long name pushed the lower half of the Context card out of its panel. The engine's own cure for the list next to it (entity-card.css .view-context__blocks).
// 01-01 (gev/src/ui/mobileShell.js, touchstart): on a phone a pull downwards closes the open card, except on buttons and sliders. In a 360 street photo one drags down to look up, and the card closed.
BRAND.push([/(\[contenteditable\]:not\(\[contenteditable="false"\]\), \[role="slider"\], \[role="button"\])(?=(["'`])\))/g, '$1, .sl-photo-pano']);
// 01-01 (ui/AircraftScene and the like): the 3D plane, bus or ship on a card is a small Cesium of its own, which keeps every touch for itself and does nothing with it: a swipe begun there did not scroll the card, and sideways it fills most of it.
export const SMALL_SLIPS = 'html:is(:lang(zh),:lang(ja)) :is(.panel-layer-toggle,.data-toggle-btn){font-size:12px!important}html[dir=rtl] :is(.nearby-lists__name,.nearby-lists__meta){unicode-bidi:plaintext}html[dir=rtl] .nearby-lists__name{text-align:right}.data-toggle-slider-value{white-space:normal}.view-context__weather-scale-foot small{white-space:normal}.view-context__weather .spot-conditions__weather-facts dd{white-space:normal!important}body.mobile-shell .layer-card .view-context__block-head{position:relative}body.mobile-shell .layer-card .layer-card__toggle{position:static}body.mobile-shell .layer-card .layer-card__toggle::after{inset:0;width:auto;height:auto;transform:none}.spot-conditions{grid-template-columns:minmax(0,1fr)}body.mobile-shell .aircraft-hero :is(.cesium-widget,canvas){touch-action:pan-y!important}';
// 33, 34. Runs before the engine, in words every old browser knows (no ?. and no =>). The engine cannot start without these two (Safari before 16.4, March 2023): it stood on a black page with a line of code. Such a visitor now gets one sentence and our
// text pages; Cesium is held back, so neither the engine nor our own buttons appear. Safari before 17.4 has no AbortSignal.any: the map starts there, but most of its requests failed.
// The engine asks once for its icon font; a slow answer left every icon a dot for the whole visit. It is asked again once the page has loaded, and twice later.
// 75: the loading sentence is hidden until the 7 MB main script has picked the language: 20 seconds of bare logo on a slow phone. Who gets English (address, then own choice, then browser, as in gev/src/i18n/locale.js) reads it at once; everybody else waits as before.
// 01-01, batch 20 (repo: ui/styles/world-timeline.css): the time bar comes seconds after the globe, and the search box jumped 88 px up from under the finger. On a visit that opens on the globe its room is kept from the start; on <html>, so the bar's own measured room on <body> wins the moment it is there.
// Nobody is left with an empty strip: without a bar the room goes 20 seconds after the loading screen (the bar came 12 seconds after it at the latest).
export const TIME_BAR_ROOM = 'html.ga-room:has(>.mobile-shell){animation:ga-room 20s}html.ga-room:has(#loading-screen:not(.hidden)){animation-play-state:paused}@keyframes ga-room{from,to{--world-timeline-lift:88px}}';
export const START_FILE = 'ga-start.js';
export const START_JS = `(function () {
  var old = typeof OffscreenCanvas === 'undefined', page = document.documentElement;
  try { new RegExp('(?<!a)b'); } catch (e) { old = true; }
  if (old) {
    Object.defineProperty(window, 'Cesium', { value: undefined });
    document.body.innerHTML = '<main id="ga-old-browser" style="max-width:34rem;padding:24px;color:#fff;font:18px/1.5 sans-serif"><p>This browser is too old for the 3D map. Update it, or open the map in another browser.</p><p><a style="color:#4fe3ff" href="https://godsatlas.com/">What the map shows, and where its data comes from</a></p></main>';
    return;
  }
  try { if (!location.hash) page.className += ' ga-room'; if (/^en/i.test((/[?&]lang=([^&]*)/.exec(location.search) || [])[1] || localStorage.getItem('gev:locale:v1') || navigator.language)) page.removeAttribute('data-locale-pending'); } catch (e) {}
  if (!AbortSignal.any) AbortSignal.any = function (signals) {
    var all = new AbortController();
    Array.from(signals).forEach(function (one) { if (one.aborted) all.abort(one.reason); else one.addEventListener('abort', function () { all.abort(one.reason); }, { once: true, signal: all.signal }); });
    return all.signal;
  };
  function icons() {
    if (page.hasAttribute('data-icons-missing')) document.fonts.load('20px "Material Symbols Outlined"', 'close').then(function (faces) { if (faces.length) page.removeAttribute('data-icons-missing'); }, function () {});
  }
  addEventListener('load', icons); setTimeout(icons, 3000); setTimeout(icons, 15000);
})();
`;
export const startFirst = (html) => html.includes(START_FILE) ? html : html.replace('<script defer src="/cesium/Cesium.js">', `<script defer src="/${START_FILE}"></script>$&`);
OWN_WORDS.push(['Road traffic, simulated.', 'Simulated']);
// ---- end of batch 16 ----
BRAND.push(
  // 01-01, batch 20 (ours): the card said ONEWEB 21 and the map beside it still FALCON 9 BLOCK 5. The same name on the map's three tags (gev/src/layers/launches: the site, the replay, the payload).
  [/\b([\w$]+)(?:==null\?void 0:\1)?\.name(?=,2[26]\)\.toUpperCase\(\))/g, '$1?.missionName||$1?.name/*ga-tag-name*/'],
  // batch 20 (repo). A card of the search before stayed open over the place flown to ("shipwrecks near Dover" under a card of Seattle), and over the set a ZOOM went to. The engine's own way to close a card, once the flight has arrived or begun; not a card the visitor opened on the way.
  [/function ([\w$]+)(?=\(\{dismiss:[\w$]+=!1\}=\{\}\)\{)/g, 'globalThis.gaCloseCard=$1/*ga-close-card*/;$&'],
  [/(if\(([\w$]+)\))(([\w$]+)=await \2\(([`"'])fly_to_location\5,\{query:[\w$]+\.place,waitForArrival:!0\}\));?(?=else)/g, '$1{let gaKey=globalThis.gaOpenCard?.()?.key;$3;gaKey&&$4?.ok===!0&&globalThis.gaOpenCard()?.key===gaKey&&globalThis.gaCloseCard()/*ga-plan-closes*/}'],
  // The same with the layer already on: the search then offers "Show Shipwrecks in Dover", which flies by another way. The engine has just made sure that no other card was opened meanwhile.
  [/(\{name:([\w$]+),query:\2\},[\w$]+,[\w$]+\);return\})(?=\}else if\([\w$]+\.kind===([`"'])layer\3\))/g, '$1globalThis.gaCloseCard?.()/*ga-count-closes*/'],
  [/(zoomTo:([\w$]+)=>[\w$]+\.runImmediateNavigation\(([`"'])layer\3,\(\)=>[\w$]+\([\w$]+,\2\)\)!==!1)/g, '$1&&(globalThis.gaCloseCard?.(),!0)/*ga-zoom-closes*/'],
);
// 72 (gev/src/data/localGeojsonCore.js flyToPart): a tap on a shape flew to 5 km above its middle, whether a dam or a warning area 1,000 km wide, which then was one flat colour. The engine has the shape's size at hand: from four times
// its radius up, all of it is in view on a phone and on a desktop. FLY TO (gev/src/ui/entityContextBridge.js framingFlight) stood 8 km off everything it has no distance of its own for; the card knows the box round its shape.
export const areaRange = (box) => box ? Math.min(8e6, 222e3 * Math.hypot(box.north - box.south, (box.east - box.west + 360) % 360 * Math.cos((box.north + box.south) * Math.PI / 360))) : 0;
BRAND.push(
  [/(\?\{lon:([\w$]+)\.carrier\.record\.lon,lat:\2\.carrier\.record\.lat\}:\2\.flyTo;[^{}]{0,200}?\{lon:[\w$]+\.lon,lat:[\w$]+\.lat,height:)5e3(?=\},)/g, '$1Math.min(8e6,Math.max(5e3,4*($2.sphere?.radius??0)))/*ga-whole-area*/'],
  [/(=[\w$]+\[([\w$]+)\.kind\]\?\?)([\w$]+)(?=,[\w$]+=\([\w$]+==null\?void 0:[\w$]+\.rangeM\)\?\?)/g, (_, head, card, near) => `${head}Math.max(${near},(${areaRange})(${card}.outline))/*ga-fly-to-area*/`],
);

// ---- batch 28 (01-02) ----
// 152 (gev/src/layers/launches/panel.js scheduleMissionRosterPreview): on a computer a rocket's card closed and the list came back under a mouse that lay still; the engine took that for pointing at a row and flew from California to New Zealand. For 0.8 s after a card closes no row flies the map; pointing at one later does, as before.
BRAND.push([/([\w$]+)\._selectedLaunchId=([\w$]+),(?=\1\._explicitSelection=)/g, '$&$1.gaClosedAt=$2?0:Date.now(),/*ga-card-closed*/'],
  [/([\w$]+&&!([\w$]+)\._selectedLaunchId&&)(?=\2\._enabled&&\(\2\._missionRosterHoverTimer&&)/g, '$1Date.now()-($2.gaClosedAt??0)>800&&/*ga-still-mouse*/']);
// ---- batch 27 (01-02) ----
// 137 (gev/src/app/smartLayersPause.js): Smart layers waits while a story plays and woke on its last picture: an earthquake story ended under thousands of planes. It waits as long as the story is open; the engine marks that on the page (stories-scene) and already watches the mark.
BRAND.push([/(([\w$]+)!=null&&\2\.contains\((["'`])scene-playback-mode\3\))(?=\|\|[\w$]+!=null&&\([\w$]+=[\w$]+\.cockpitView\))/g, '$1||$2!=null&&$2.contains("stories-scene")/*ga-story-alone*/']);
// ---- batch 25 (01-02) ----
// 124 (gev/src/ui/spotConditions.js weatherLook): a clear sky and the button that empties something are one word in the engine, so the weather said Erase in all 13 languages (Borrar, Leeren). The sky gets its own line; its words are the engine's own for CLEAR weather, in rebrandTranslations.
BRAND.push([/(label:[\w$]+\()(["'`])Clear\2(?=\),icon:(["'`])sunny\3)/g, '$1$2Clear sky$2']);
// ---- batch 24 (01-02) ----
// (gev/src/ui/libraryBrowser.js libraryRowMatches): the library's search promises name, provider or country and knew countries by two letters only: sweden, netherlands and united kingdom found nothing, nor did Allemagne (116) or "norway dams".
// The browser's own country names, in English and in the visitor's language; every typed word has to be there, in any order. The gamma probes nowhere say radiation.
export const libraryWords = (entry) => {
  const at = globalThis.document?.documentElement.lang || 'en', names = (globalThis.gaLands ??= {})[at] ??= ['en', at].flatMap((l) => ['long', 'short'].map((style) => new Intl.DisplayNames([l, 'en'], { type: 'region', style })));
  return (entry.coverage.countries || []).flatMap((c) => /^[A-Z]{2}$/.test(c) ? names.map((n) => n.of(c)).concat(c === 'US' ? 'USA' : []) : []).concat(entry.id === 'bfs-gamma-dose-rate' ? 'radiation' : []);
};
BRAND.push([/(\.\.\.([\w$]+)\.coverage\.countries\|\|\[\])(\]\.join\((["'`]) \4\)\.toLocaleLowerCase\(\))\.includes\(([\w$]+)\)/g, (_, head, entry, join, q, typed) => `${head},...(${libraryWords})(${entry})${join}.split("\\n").some(gaText=>${typed}.split(/\\s+/).every(gaWord=>gaText.includes(gaWord)))/*ga-library-words*/`]);
// ---- batch 21 (01-01) ----
// 99 (gev/src/data/localGeojsonCore.js, localGeojsonLod.js): of a big set only 200 to 420 are drawn, chosen from everything above the horizon, in the order of the supplier's file, and those already drawn stay. Over Cologne all of Germany stood in line: the
// Rhine, late in a list sorted by river, had no dots while the list beside it named its gauges; Germany's radiation probes stopped at the Dutch border. What is on the screen now comes first, by the engine's own test for that; the rest keeps its order behind it.
BRAND.push([/(([\w$]+)\[[\w$]+\]=\{id:([\w$]+)\.id,priority:\3\.priority)(,distanceM:[\w$]+\([\w$]+,\3\.base\),inView:[\w$]+\(\3\.base\)\}\}let [\w$]+=[\w$]+\(\2,\{cameraHeightM:([\w$]+)\.height,incumbentIds:)[\w$]+(?=\}\)[^]*?\.planes\?\?\([\w$]+\.planes=([\w$]+)\([\w$]+\)\),([\w$]+)\([\w$]+\.planes,)/g, '$1+($7($2.gaFrame??=$6($5)??[],$3,null,$3.part?.sphere?.radius??0)?0:1e4)/*ga-frame-first*/$4void 0']);
// Same list as deny-built-restricted-data in data/proxy-allowlist.json. The UCS satellite and imaging sensor packs are approved (2026-11-24) and ship:
// until 12-20 this line still deleted them, so the live globe asked for imagingSensors-*.js and got 404.
const RESTRICTED_NAME = /(^|\/)(cctv_ground_heights)(-[A-Za-z0-9_-]{8})?\.(json|js|geojson)$|(^|\/)events\/(?!bhote-koshi-2026\/)/;
// Source files (inside the GEV checkout) whose CONTENT must not be anywhere in the output, under any name.
export const RESTRICTED_SOURCES = ['src/data/local_data/cctv_ground_heights'];
const relOf = (base, f) => relative(base, f).split(sep).join('/');
const sha = (b) => createHash('sha256').update(b).digest('hex');

// Distinctive values (long decimals, long strings) from a restricted text file; survives renaming and re-minifying.
function fingerprints(text) {
  const all = [...new Set(text.match(/-?\d{1,3}\.\d{5,}|"[^"\\\n]{24,120}"/g) || [])].map((t) => t.replace(/^"|"$/g, ''));
  const step = Math.max(1, Math.floor(all.length / 200));
  return all.filter((_, i) => i % step === 0).slice(0, 200);
}

export function restrictedProblems(outDir, gevDir) {
  const problems = [], marks = [], hashes = new Map();
  for (const s of RESTRICTED_SOURCES) {
    if (!existsSync(join(gevDir, s))) { problems.push(`restricted source folder missing in the GEV checkout, cannot check content: ${s}`); continue; }
    for (const f of walk(join(gevDir, s))) {
      if (/(README\.md|source\.json)$/i.test(f)) continue;
      const buf = readFileSync(f), name = relOf(gevDir, f);
      hashes.set(sha(buf), name);
      if (/\.(json|geojson|geojsonl)$/.test(f)) marks.push([name, fingerprints(buf.toString('utf8'))]);
    }
  }
  const outFiles = walk(outDir);
  const texts = [];
  for (const f of outFiles) {
    const name = relOf(outDir, f), buf = readFileSync(f);
    if (RESTRICTED_NAME.test(name)) problems.push(`restricted file in output: ${name}`);
    if (hashes.has(sha(buf))) problems.push(`restricted content in output: ${name} is a copy of ${hashes.get(sha(buf))}`);
    if (/\.(json|js|geojson|geojsonl|txt|html|czml)$/.test(f) && !name.startsWith('cesium/')) texts.push([name, buf.toString('utf8')]);
  }
  // 20 or more of one file's sampled values (or half, for small files) inside one output file = that data was copied in.
  for (const [src, list] of marks) {
    const need = Math.max(3, Math.min(20, Math.ceil(list.length / 2)));
    for (const [name, text] of texts) {
      let hit = 0;
      for (const m of list) if (text.includes(m) && ++hit >= need) { problems.push(`restricted content in output: ${name} contains data from ${src}`); break; }
    }
  }
  return problems;
}

// Restricted files by name are removed (the proxy also refuses them: data/proxy-allowlist.json deny-built-restricted-data).
export function stripRestricted(dir) { for (const f of walk(dir)) if (RESTRICTED_NAME.test(relOf(dir, f))) rmSync(f); }

// MIT: the notice goes with every copy of the engine. The build left it out until 12-20 (checker). A missing LICENSE stops the build.
export const shipLicence = (dir, engineDir) => copyFileSync(join(engineDir, 'LICENSE'), join(dir, 'LICENSE-engine.txt'));

// 12-30: the search box takes the room the two hidden buttons left (its own words were cut to "Search places, layers, fli..." on a phone).
// 01-01: and the microphone in a story's search, which is always dead.
export const HIDE_AI_BUTTONS = '#gev-voice-button,#gev-chat-button,.entity-card__action--ask-icon,#gev-stories .cx-ic[disabled]{display:none!important}body #gev-omnibar{width:calc(var(--omnibar-dock-width) - 12px)!important}body #gev-omnibar .omnibar-results{left:-6px!important;right:-6px!important}';
// 01-01 (gev/src/ui/views/panels/Omnibar.vue runPlan): "fires in africa" kept its list of suggestions over Africa until every fire had loaded. 1.5 seconds after Enter the list is out of the way; when something fails the box is no longer busy and list and message are back.
export const SEARCH_LIST_ASIDE = '#gev-omnibar:has(input[aria-busy=true]) .omnibar-results{visibility:hidden;transition:visibility 0s 1.5s}';
// owner 12-20: the engine's first-load Stories promo (#hPop, inside #gev-stories) covers the layer panel title; on a phone about 40% of the screen. The Stories button stays.
// the Stories screens draw the engine's eye inline (svg.eye), not from a file: hide its shapes and show our logo in its place
// 12-23: without that key the Local news section is only a key notice; with one section left, hide the switch.
// 12-31: without a Mapillary token its button was red, did nothing, and told visitors to add a key. The engine marks a photo source so only while its key is missing or refused, so it is back with a token.
export const HIDE_NEWS_SECTIONS = '.news-readout__field:has(>.news-readout__sections){display:none!important}[data-chip-id^="sl-provider-"].chip-error{display:none!important}';
export const OUR_MARK = 'svg.eye>*{visibility:hidden}svg.eye{background:url(/logo.svg) center/contain no-repeat}';
// 12-22 (rule 6): on a phone the engine squeezes the Data Layers box, so its rows spill out under Tools and Authoring. Let the box be as tall as its list.
// 12-22: the full-height box left the inner list a scroll box with nothing to scroll that still held every swipe (overscroll contain).
export const PHONE_LAYER_LIST = 'body.mobile-shell #left-panel-stack>.ui-panel:not(.collapsed){flex:0 0 auto!important;height:auto!important;max-height:none!important}body.mobile-shell #data-toggles{overflow:visible!important;overscroll-behavior:auto!important}';
// 12-30: OFF, unchosen options and source lines were 30% white on near black (2.4 to 1). 60% is about 6 to 1.
export const READABLE_DIM = ':root{--text-dim:rgba(232,234,237,.6)}';
// owner 12-22: the Layers tab at the bottom left in bold green, so a new visitor finds the layer list; not while Context or More is open, or two tabs look chosen
export const GREEN_LAYERS_TAB = 'body.mobile-shell:not([data-mobile-sheet="context"],[data-mobile-sheet="more"]) [data-mobile-sheet="layers"],body.mobile-shell:not([data-mobile-sheet="context"],[data-mobile-sheet="more"]) [data-mobile-sheet="layers"] *{color:#2bff88!important;font-weight:800!important}body.mobile-shell:not([data-mobile-sheet="context"],[data-mobile-sheet="more"]) [data-mobile-sheet="layers"]{box-shadow:inset 0 0 0 2px #2bff88;border-radius:12px}';
// owner 12-22 ("do what's best"): phone help. No welcome card (the map and layer list come first); a Close button that presses
// the open panel's own tab.
// Back-button handling was tried and removed: it broke share links.
export const ROBOTS_TXT = 'User-agent: *\nAllow: /\n';
// 12-27: the 1.7 MB engine script in <head> held back the loading screen (first picture 5.6 s on a slow phone, 1.3 s with defer).
// Deferred and module scripts run in page order, so it still runs before the app.
export const deferEngine = (html) => html.replace('<script src="/cesium/Cesium.js">', '<script defer src="/cesium/Cesium.js">');
export const PHONE_HELP_FILE = 'ga-phone-help.js';
// 12-27: Google reads only the first 2 MB of a file (developers.google.com/search/docs/crawling-indexing/googlebot) and the engine script is 5.7 MB,
// so its result for us read "Error: Cesium is not defined". Anyone whose browser cannot load the engine now gets this instead.
export const NO_MAP_TEXT = `<h1 style="font:600 24px/1.3 sans-serif">God's Atlas: live 3D map of planes, ships and satellites</h1><p>See live flights, ships, satellites, public cameras, weather, earthquakes and wildfires on one 3D globe. Free, in your browser, no account.</p><p>Tap a plane for its height, speed and heading, or search a place to fly there.</p><p>The 3D map did not load here. Reload the page or try another browser.</p><p><a style="color:#4fe3ff" href="https://godsatlas.com/sources/">Where the data comes from</a> &middot; <a style="color:#4fe3ff" href="https://godsatlas.com/about/">About and contact</a></p>`;
export const PHONE_HELP_JS = `(() => {
  if (typeof Cesium === 'undefined') {
    const box = document.getElementById('loading-screen');
    if (box) { const say = document.createElement('main'); say.id = 'ga-no-map'; say.style.cssText = 'max-width:34rem;padding:24px;color:#fff;font:16px/1.5 sans-serif;text-align:left'; say.innerHTML = ${JSON.stringify(NO_MAP_TEXT)}; box.replaceChildren(say); document.querySelectorAll('.gev-view').forEach((v) => v.remove()); document.querySelectorAll('#ga-no-map p').forEach((x) => { x.style.margin = '12px 0'; }); }
    return;
  }
  // ga-alpr-empty (12-23, all screen sizes): the plate-reader host answers 404 for a tile with no cameras, and the engine then drops the whole view (Boston). Read it as empty.
  const realFetch = globalThis.fetch;
  if (realFetch) globalThis.fetch = async (...args) => {
    const res = await realFetch.apply(globalThis, args);
    const url = String(args[0]?.url ?? args[0]);
    return res.status === 404 && url.startsWith('https://tiles.dontgetflocked.com/cameras-') && url.split('?')[0].endsWith('.mvt') ? new Response(new Uint8Array(), { status: 200 }) : res;
  };
  const start = () => {
    // ga-map-tap (12-31): a finger's tap on the map ends with a click, and it lands on whatever the tap has just brought up: Data attribution (the sources then covered the whole screen), our Close, the
    // sheet's backdrop. The engine means to ignore it on Data attribution (repo: gev/src/ui/credits/CreditsView.vue:121), but takes it for a key press. A click that ends a tap on the map now stays on the map.
    const onMap = (e) => e.target.closest?.('#cesiumContainer');
    let mapTap = false, ended = 0;
    document.addEventListener('pointerdown', (e) => { ended = 0; mapTap = e.pointerType === 'touch' && !!onMap(e); }, true);
    document.addEventListener('pointerup', (e) => { if (mapTap) ended = e.timeStamp; }, true);
    // ga-news-source (12-31): the map card of a tapped story says "Source: site" with an arrow, but behind an open panel a tap on the map only closes the panel. A tap on that card now opens the article; so does the card of a strike (01-01).
    const story = (e) => { const y = e.clientY - (document.getElementById('world-overlay-root')?.getBoundingClientRect().top ?? 0);
      return globalThis.gaCards?.().find((r) => /^(selected-report|ghostmaps-card):/.test(r.entryId) && r.entry.activate && e.clientX >= r.x && e.clientX <= r.x + r.w && y >= r.y && y <= r.y + r.h)?.entry; };
    document.addEventListener('click', (e) => {
      const late = ended && e.isTrusted && e.timeStamp - ended < 400 && !onMap(e), open = !late && e.isTrusted && e.target.id === 'mobile-sheet-backdrop' && story(e);
      if (late || open) { e.preventDefault(); e.stopImmediatePropagation(); if (open) open.activate(); }
    }, true);
    // ga-in-sight (12-30): on a phone the panel opened at its top, flight counts, with the playing station or the missions far below. Once it has drawn, bring them up.
    for (const [event, part] of [['gev:radio-selected', '.radio-stations'], ['gev:radio-show-stations', '.radio-stations'], ['gev:context-missions', '.nearby-missions']])
      document.addEventListener(event, () => setTimeout(() => document.querySelector('body.mobile-shell[data-mobile-sheet="context"] .view-context ' + part)?.scrollIntoView({ block: 'start' }), 400));
    // ga-place-pin (12-31): nothing on the map said which building is the hospital one had searched. The engine's own pin stands on it while its card is open. A city is seen from higher up and gets none.
    // On a phone the card right below says the name; beside the pin it ran under the Stories button. The owner keeps it out of the visitor's own drawings.
    // 01-01: so for a wreck picked from a list: one of hundreds of equal signs, and the engine marks it only when it is tapped. An animal gets none: the engine draws its photo at height 0, so the pin stood on another animal.
    let pin, pinned, picked;
    document.addEventListener('gev:place-pick', ({ detail }) => { picked = detail; });
    setInterval(() => {
      const card = globalThis.gaOpenCard?.(), { viewer, dataManager } = window.__godsEyeView ?? {};
      const place = card?.layerId === 'shipwrecks' ? dataManager.isEnabled('shipwrecks') && { name: card.title, latitude: card.lat, longitude: card.lon }
        : picked?.name && document.querySelector('#entity-card[data-layer="place"]')?.textContent.includes(picked.name) && viewer.camera.positionCartographic.height <= 5000 && picked;
      const label = place && (card?.layerId === 'shipwrecks' || !document.body.classList.contains('mobile-shell')) ? place.name : ''/* a wreck's ring alone is lost among the signs */, at = place && Number.isFinite(place.latitude) ? [label, place.latitude, place.longitude].join() : '';
      if (at !== pinned) { pin?.then((r) => r.ids.forEach((id) => window.__gevAnnotations.remove(id))); pin = null; pinned = at; }
      if (at) pin ||= window.__gevAnnotations?.annotate({ type: 'pin', manual: true, label, latitude: place.latitude, longitude: place.longitude, color: 'cyan' }, { owner: 'ga-place' });
    }, 1000);
    const make = (id, text, act) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; b.addEventListener('click', act); b.dataset.worldOverlayOccluder = ''/* the engine's own mark: no labels under it */; document.body.appendChild(b); return b; };
    make('ga-close', '\\u2715', () => { document.querySelector('button[data-mobile-sheet="' + document.body.getAttribute('data-mobile-sheet') + '"]')?.click(); document.querySelector('#entity-card[data-layer="cctv"] .entity-card__close')?.click()/* a camera hidden with its panel kept its video place */; }).ariaLabel = 'Close'; // 01-01: a round X; with the word it lay over labels and headlines; only its spoken name is still English
  };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
`;
// 12-31: the engine's status lines (SIMULATED now stays) start at 112 px and ran under Close, which ends at 132: with a panel open they start below it.
export const PHONE_HELP_CSS = '#ga-close{display:none;position:fixed;z-index:2000;min-height:44px;width:44px;padding:0;border-radius:22px;border:1px solid #fff6;background:#000d;color:#fff;font:600 15px/20px sans-serif}body.mobile-shell[data-mobile-sheet] #ga-close{display:block;left:12px;top:88px}@media (max-height:500px){body.mobile-shell[data-mobile-sheet] #ga-close{left:auto;right:12px;top:4px}}:is(.ui-embed,.cockpit-mode,.scene-playback-mode,.recording-mode,.ui-clean-view,.stories-mode) #ga-close{display:none!important}body:has(#loading-screen:not(.hidden),.corner-picker.is-open,#gev-omnibar.has-results,.omnibar-has-results) #ga-close{display:none!important}@media (min-height:501px){html[dir=rtl] body.mobile-shell #ga-close{left:auto;right:12px}body.mobile-shell[data-mobile-sheet] :is(#traffic-sync-chip,#cctv-sync-chip){margin-top:28px}}@media (max-height:500px){body.mobile-shell[data-mobile-sheet] #traffic-sync-chip{top:6px}body.mobile-shell[data-mobile-sheet] #cctv-sync-chip{top:44px}}';
// 12-31 Draw on a phone (repo: gev/src/annotations/drawTool.js finishes on Enter or a double click, cancels on Esc, and its hint sits in the sheet): a finger could draw but never finish, undo or cancel,
// and the first tap beside the sheet only closed it. While Draw is on, a bar on the map says what to do and has the three buttons, and the map above the sheet takes the taps.
// Under Layers and More the map takes no taps and the bar would lie on Close, Privacy and Contact: it waits until that panel is closed.
// The name of a finished shape slides up with the map (ours: LAYER_CHECK_CSS moves the map and left that one label behind, 200 px from its shape).
export const PHONE_DRAW_JS = `(() => {
  if (typeof Cesium === 'undefined') return;
  const NEXT = { area: ['Tap 3 points on the map', 'Tap 2 more points', 'Tap 1 more point'], line: ['Tap 2 points on the map', 'Tap 1 more point'], rect: ['Drag a box, or tap two corners', 'Tap the opposite corner'], free: ['Draw around the area with your finger'], pin: ['Tap where the point goes'] };
  let bar, timer, said, refused = 0; // said: what we wrote, not what is on the page, so a browser translation of it stays
  const tool = () => window.__gevDrawTool;
  const say = () => {
    const d = tool(), n = d?.session?.vertices.length ?? 0, next = NEXT[d?.shape]?.[n], drag = /^(rect|free)$/.test(d?.shape);
    if (refused !== n) refused = 0;
    const [line, undo, finish] = bar.children, text = refused ? 'No shape yet: tap a point further away' : next || (drag ? d.diagnostics().cameraHeld ? 'Lift your finger to finish' : 'No shape yet: draw a loop, not a line' : // the engine holds the map still only while the finger is down
      d?.shape === 'pin' ? 'Tap Finish, or tap another spot' : 'Tap Finish, or add more points');
    if (said !== text) line.textContent = said = text;
    undo.hidden = drag || !n; finish.hidden = drag || !!next;
  };
  const DO = {
    Undo: () => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true })),
    Finish: async () => { const d = tool(), n = d.session.vertices.length; if (!(await d.finish()) && d.active) { refused = n; say(); } },
    Cancel: () => tool().setActive(false),
  };
  const build = () => {
    bar = document.createElement('div'); bar.id = 'ga-draw';
    const line = document.createElement('p'); line.setAttribute('role', 'status'); bar.append(line);
    for (const name of ['Undo', 'Finish', 'Cancel']) { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.dataset.do = name; b.addEventListener('click', () => { DO[name](); say(); }); bar.append(b); }
    document.body.append(bar);
  };
  const follow = () => {
    const on = document.body.classList.contains('gev-drawing');
    if (on && !timer) { if (!bar) build(); say(); timer = setInterval(say, 200); } else if (!on && timer) { clearInterval(timer); timer = 0; refused = 0; }
  };
  const start = () => new MutationObserver(follow).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
`;
export const PHONE_DRAW_CSS = '#ga-draw{display:none}body.mobile-shell.gev-drawing #ga-draw{position:fixed;z-index:158;left:50%;bottom:156px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 12px;border-radius:16px;background:#000d;color:#fff;font:15px/20px sans-serif}#ga-draw p{flex:1 1 auto;align-self:center;margin:0;text-align:center}#ga-draw button{min-height:44px;min-width:84px;padding:0 14px;border-radius:22px;border:1px solid #fff6;background:#222;color:#fff;font:600 15px/20px sans-serif}#ga-draw button[hidden]{display:none}#ga-draw [data-do=Finish]{background:#2bff88;border-color:#2bff88;color:#000}@media (min-height:501px){#ga-draw:has([data-do=Finish]:not([hidden])) p{flex-basis:100%}}body.mobile-shell.gev-drawing[data-mobile-sheet] #ga-draw{bottom:calc(var(--mobile-sheet-cover,0px) + 44px)}body.mobile-shell.gev-drawing[data-mobile-sheet="context"] #mobile-sheet-backdrop{visibility:hidden}body.mobile-shell #draw-hint{display:none}body.mobile-shell[data-mobile-sheet] .gev-screen-whiteboard{translate:0 calc(-1*var(--ga-slide))}body.mobile-shell:is([data-mobile-sheet="layers"],[data-mobile-sheet="more"]) #ga-draw{display:none}';
// owner 12-29 ("build a button for all the layers maybe"): one button on the map; each tap opens the next layer where it looks best.
export const TOUR_JS = readFileSync(new URL('./ga-tour.js', import.meta.url), 'utf8');
// Mike 12-30: visits also show in Google Analytics; the site's text pages carry the same file (site/src/layouts/Base.astro).
export const VISITS_JS = readFileSync(new URL('./google-visits.js', import.meta.url), 'utf8');
// 01-01: sideways, in a Space Station ride one starts oneself, the button lay on the station's card: without words beside it, it stands above.
export const TOUR_CSS = '#ga-tour-dock{position:fixed;z-index:2001;top:28px;left:calc(50% + 120px);display:flex;flex-direction:column;align-items:flex-start;gap:8px;pointer-events:none;font:600 16px/20px sans-serif}#ga-tour{pointer-events:auto;flex:none;white-space:nowrap;min-width:44px;min-height:44px;padding:0 14px;border-radius:22px;border:1px solid #2bff8880;background:#000b;color:#2bff88;font:600 14px/18px sans-serif;cursor:pointer}#ga-tour-say{max-width:182px;box-sizing:border-box;padding:6px 14px;border-radius:14px;background:#000c;color:#fff;text-align:center}#ga-tour-say:empty{display:none}body.cockpit-mode:not(.mobile-shell) #ga-tour-say{margin-top:20px}body.mobile-shell #ga-tour-dock{top:130px;left:12px;flex-direction:row}html[dir=rtl] body.mobile-shell #ga-tour-dock{left:auto;right:12px;flex-direction:row-reverse}body[data-mobile-sheet]:not(.cockpit-mode) #ga-tour-dock,:is(.ui-embed,.scene-playback-mode,.recording-mode,.ui-clean-view,.stories-mode) #ga-tour-dock,body:has(#loading-screen:not(.hidden),.corner-picker.is-open,#gev-omnibar.has-results,.omnibar-has-results) #ga-tour-dock{display:none}@media (max-width:1150px){body:not(.mobile-shell) #ga-tour-dock{left:346px}body:not(.mobile-shell,.cockpit-mode) #ga-tour{white-space:normal;max-width:140px}body:not(.mobile-shell,.cockpit-mode) #ga-tour-say{margin:72px 0 0 -70px;max-width:160px}}@media (max-width:1023px){body.cockpit-mode:not(.mobile-shell) #ga-tour-dock{left:calc(50% + 120px)}}body:not(.mobile-shell) #cockpit-orbital-over{top:1px}@media (max-height:500px){body.mobile-shell #ga-tour-dock{top:78px}html[dir=rtl] body.mobile-shell #ga-tour-dock{left:150px;right:auto;flex-direction:column}body.mobile-shell.cockpit-orbit #ga-tour-dock:has(>#ga-tour-say:empty){top:16px}}';
// 12-22: a phone turned sideways is wider than 720px, so it got the desktop screen squeezed into 390px of height. Short touch screens get the phone layout. Not the station ride's ZOOM box: the phone's is as wide as the screen, sideways an empty bar under everything (01-01).
const SHORT_TOUCH = '(max-width: 720px), (max-height: 500px) and (pointer: coarse)';
export const sidewaysPhone = (s) => s.replace(/(@media ?)\(max-width: ?720px\)(?=\s*\{(?!\s*\.cockpit-orbital-optics))/g, `$1${SHORT_TOUCH}`).replace(/(["'`])\(max-width: ?720px\)\1/g, `$1${SHORT_TOUCH}$1`);
// Owner 12-30 ("wish the globe wasn't so fuzzy"): the engine loads satellite tiles over a zoom level too coarse on phones, and a phone that reports 4 cores or fewer (or nothing) gets Low: coarser still, drawn at 1 pixel in 3. Full tile detail everywhere; Low is drawn at Balanced's 1.5.
export const sharpGlobe = (s) => s.replace(/(\bterrainDetail: ?)0?\.(?:4|6|85)(?=,)/g, (_, key) => `${key}1`).replace(/(\bdprCap: ?)1(?=,\s*msaa: ?0\b)/g, (_, key) => `${key}1.5`)
  .replace(/\)\?1(:Math\.min\(\w+,\s*Math\.max\()1(?=,\s*Number\()/g, ')?2$12'); // map labels, phone and laptop: at 1 pixel the font's slashed 0 read as 8 (quake 6.0 as 6.8)
// 12-31, Stories on a phone. The shade behind the credit line is placed from the screen's edge, but Stories shrinks that line (scale .8), so the shade hung over the middle of the map as a dark bar.
// And the shot read-out was printed through the caption of the video card: it steps aside while a card shows (the shot number is also at the top), and always sideways (01-01): there it lay over the chapter card and Share.
// 01-01, every screen: the story's name, shot number and place are pale blue with a pale blue glow: over snow they could not be read. They stand on a dark ground now (a dark shadow was tried: not enough).
/* .ex-hint: batch 23, 118 (gev/src/ui/styles/stories.css keeps it on one line, longer than the phone in five languages) */
export const STORIES_PHONE = 'body.mobile-shell #gev-stories .ex-hint{white-space:normal;width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;text-align:center}body.stories-mode #gev-credits::before{content:none!important}body.mobile-shell:has(.bhote-embedded-callout:not([hidden])) #ovClock{visibility:hidden}@media (max-height:500px){body.mobile-shell #ovClock{visibility:hidden}}#gev-stories :is(.h-tag,.st-map .ov-clock){background:#000a!important;box-shadow:0 0 0 5px #000a;text-shadow:none}';
export const HIDE_STORIES_POPUP = '#gev-stories #hPop{display:none!important}';
// 01-01 (gev/src/ui/styles/entity-card.css .aircraft-hero__value): white words over a white plane on its own card. They stand on a small dark plate, no wider than the word.
export const HERO_WORDS = '.aircraft-hero__value{justify-self:start;max-width:100%;padding:0 4px;background:#0007;border-radius:3px}';
// owner 12-24 (ponytail cuts): map choices nobody can tap.
// 01-01, batch 20 (ours: every stop of the green button switches the round mask off, &sc=0; repo: ui/styles/overlays.css then puts a dark plate behind the title). On a phone only the logo is left of the title: a black box. Tried: the mask left on. On a computer it blacked out half of every stop.
export const PHONE_CUTS = '.visual-presets__chip.unavailable{display:none!important}body.mobile-shell #title-bar h1::before{display:none!important}';
// 12-30: the engine flies a tapped thing to the middle of the screen, where a phone's card then covers it. While the card sheet (Context) is open the map and its labels slide up until the tapped
// thing is in the middle of what still shows (01-01: always half of the cover before, which pushed a thing it does not fly to off the top, or left it under the card), never down and never past the
// map's own lower edge. With nothing tapped the middle of the map counts.
// 01-01: under Layers and More too: they left black sky and the top edge of the globe, so one could not see what a layer does. Not sideways: there they cover nearly everything.
// It waits 0.1 s (ga-wait): the card opens a frame or two before the engine draws the thing's label, and the map jumped twice. The engine's own lift while following would then count twice (ga-map-above-sheet turns it off).
// 12-30: the Directions form says to pick a point on the globe, but on a phone the tap hit the invisible sheet cover and only closed the form. While a pick is waiting the cover is gone.
// Layer check 12-24. The camera's expand button covered the
// TfL logo (top right). On a satellite card map (earthquakes, fires) the credit is one long line, cut off in the engine's
// small picture: only those get the full card width, at the engine's own height, and the line wraps. A docked camera's bar gets that width too: in the small picture's place it lost its words and the edge of Show here. Street maps already wrap their credit (12-31: ours made every card map a tall strip that pushed the buttons off the screen).
// 12-31: that slide puts the top of the map, and any label there, above the screen: the card of a tapped news pin lost its headline. #ga-above lies over just that hidden strip with the engine's own mark
// (no label here), so the engine writes the card under the pin. Sideways ga-label-beside does the job (tried without it: the card went behind the panel): there it has no width, so it bars nothing,
// but its height still tells the engine that the map has moved.
export const NO_LABELS_ABOVE = '<i id="ga-above" data-world-overlay-occluder></i>';
// 01-01, batch 20 (repo: ui/styles/mobile-shell.css): two fingers on the map above an open card enlarged the page, for good: the map forbids that, the invisible cover over it did not.
export const LAYER_CHECK_CSS = 'body.mobile-shell[data-mobile-sheet="context"]:has([data-place-picking]) #mobile-sheet-backdrop{visibility:hidden}#mobile-sheet-backdrop{touch-action:none}body.mobile-shell[data-mobile-sheet]{--ga-slide:clamp(0px,var(--ga-tapped,50dvh) - (100dvh - var(--mobile-sheet-cover,0px))/2,var(--mobile-sheet-cover,0px));animation:ga-wait .1s}@keyframes ga-wait{from,to{--ga-slide:0px}}body.mobile-shell[data-mobile-sheet] :is(#cesiumContainer,#world-overlay-root){translate:0 calc(-1*var(--ga-slide))}#ga-above{display:none}body.mobile-shell[data-mobile-sheet] #ga-above{display:block;position:fixed;inset:auto 0 100%;height:var(--ga-slide)}@media (max-height:500px){body.mobile-shell[data-mobile-sheet]:not([data-mobile-sheet="context"]){--ga-slide:0px}#ga-above{width:0}}.cctv-preview__expand{top:auto!important;bottom:6px!important}body.mobile-shell #entity-card:has(.close-up-map__credit--imagery,.entity-hero--docked)>:is(.entity-hero,.entity-card__head){grid-column:1/-1!important}body.mobile-shell #entity-card .close-up-map__credit--imagery{white-space:normal!important}';
// What a search engine reads at go-live (invisible to visitors; noindex is set elsewhere and untouched): the map is the only page worth listing.
export const SEARCH_META = '<meta name="description" content="Free live 3D globe: flights, ships, satellites, wildfires, earthquakes, weather and public cameras. No account."><link rel="canonical" href="https://live.godsatlas.com/">';

// What a shared link shows (owner 12-24, "make it go viral"): the engine page has no preview tags and its title is only the name.
export const SHARE_TITLE = "God's Atlas: live 3D globe of flights, ships, satellites and fires";
export const SHARE_TEXT = 'Watch thousands of planes and satellites move on a free live 3D globe, plus ships and wildfires. No account.';
export const SHARE_META = `<meta property="og:type" content="website"><meta property="og:site_name" content="God's Atlas"><meta property="og:url" content="https://live.godsatlas.com/"><meta property="og:title" content="${SHARE_TITLE}"><meta property="og:description" content="${SHARE_TEXT}"><meta property="og:image" content="https://godsatlas.com/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"God's Atlas","alternateName":["Gods Atlas","godsatlas.com"],"url":"https://live.godsatlas.com/"}</script>`;
export const shareTags = (html) => html.includes('property="og:title"') || !html.includes('</head>') ? html
  : html.replace(/<title>[^<]*<\/title>/, `<title>${SHARE_TITLE}</title>`).replace('</head>', `${SHARE_META}</head>`);

export function rebrandDist(dir) {
  for (const f of walk(dir)) if (/\.md$/i.test(f)) rmSync(f); // the engine's own notes: no page uses them and they carry the old brand
  const rel = (f) => relative(dir, f).split(sep).join('/');
  const text = walk(dir).filter((f) => /\.(html|js|json|css|webmanifest)$/.test(f) && !rel(f).startsWith('cesium/') && !/LICENSE/i.test(rel(f)));
  const content = new Map(text.map((f) => [f, readFileSync(f, 'utf8')]));
  // 12-17 reviewer of 7248315: renamed files are cached a year, so a name must change whenever the written bytes can.
  // Bytes = this script's rules applied to the engine's original file (whose Vite name already covers its imports):
  // hash the original plus this script, never a half-rewritten copy.
  const original = new Map(content), rules = createHash('sha256').update(readFileSync(fileURLToPath(import.meta.url))).digest('hex');
  const changed = new Set();
  for (const [f, s] of content) { const named = LANGUAGE_FILE.test(rel(f)) ? rebrandTranslations(rebrand(s), LANGUAGE_FILE.exec(rel(f))[1]) : rebrand(s), out = /\.(js|css)$/.test(f) ? sharpGlobe(sidewaysPhone(named)) : named; if (out !== s) { content.set(f, out); changed.add(f); } }
  const renamed = new Map(); // old basename -> new basename
  let todo = [...changed].filter((f) => rel(f).startsWith('assets/'));
  while (todo.length) {
    for (const f of todo) {
      const name = basename(f), dot = name.lastIndexOf('.');
      const fresh = `${name.slice(0, dot)}-ga${createHash('sha256').update(rules).update(original.get(f)).digest('hex').slice(0, 8)}${name.slice(dot)}`;
      renamed.set(name, fresh);
    }
    const next = [];
    for (const [f, s] of content) {
      let out = s;
      for (const [from, to] of renamed) out = out.split(from).join(to);
      if (out !== s) {
        content.set(f, out); changed.add(f);
        // a file already renamed keeps its new name; a newly changed asset is renamed in the next pass
        if (rel(f).startsWith('assets/') && !renamed.has(basename(f))) next.push(f);
      }
    }
    todo = next;
  }
  for (const f of changed) writeFileSync(f, content.get(f));
  // owner 12-20: the mic and CHAT buttons showed an error to every visitor (they need a paid AI key we do not have), so they are hidden here.
  // Only the two buttons: the search bar and timeline keep their places (looked at live 12-20). Remove this when an AI key is added (plan.md item 11).
  const index = join(dir, 'index.html');
  if (existsSync(index)) {
    const html = readFileSync(index, 'utf8');
    if (html.includes('</head>') && !html.includes('id="ga-no-voice"')) writeFileSync(index, html.replace('</head>', `<style id="ga-no-voice">${PHONE_HELP_CSS}${HIDE_NEWS_SECTIONS}${HIDE_AI_BUTTONS}${SEARCH_LIST_ASIDE}${HERO_WORDS}${HIDE_STORIES_POPUP}${STORIES_PHONE}${PHONE_LAYER_LIST}${SIDEWAYS_FIXES}${PHONE_BRIDGE}${GREEN_LAYERS_TAB}${READABLE_DIM}${OUR_MARK}${PRIVACY_CSS}${ABOUT_CSS}${PHONE_CUTS}${LAYER_CHECK_CSS}${EMPTY_BRIEF}${SCENE_STOP}${FAILED_NAMES_CSS}${PHONE_DRAW_CSS}${SMALL_SLIPS}${TIME_BAR_ROOM}${RIDE_PLATES}${RIDE_CORNER}${TOUR_CSS}</style>${html.includes('rel="canonical"') || html.includes('name="description"') ? '' : SEARCH_META}</head>`));
    else if (!html.includes('id="ga-no-voice"')) console.warn('rebrand-dist: index.html has no </head>; the AI buttons are NOT hidden');
  }
  if (existsSync(index)) {
    const html = readFileSync(index, 'utf8');
    writeFileSync(join(dir, PHONE_HELP_FILE), PHONE_HELP_JS);
    appendFileSync(join(dir, PHONE_HELP_FILE), PHONE_DRAW_JS);
    appendFileSync(join(dir, PHONE_HELP_FILE), TOUR_JS);
    appendFileSync(join(dir, PHONE_HELP_FILE), VISITS_JS);
    writeFileSync(join(dir, 'robots.txt'), ROBOTS_TXT);
    if (!html.includes(PHONE_HELP_FILE)) writeFileSync(index, html.replace('</head>', `<script src="/${PHONE_HELP_FILE}" defer></script></head>`));
  }
  if (existsSync(index)) {
    const html = readFileSync(index, 'utf8');
    if (!html.includes('id="ga-privacy"')) writeFileSync(index, html.replace('</body>', `<div id="ga-links">${PRIVACY_LINK}${ABOUT_LINK}</div>${NO_LABELS_ABOVE}</body>`));
  }
  if (existsSync(index)) writeFileSync(index, deferEngine(shareTags(readFileSync(index, 'utf8'))));
  if (existsSync(index)) { writeFileSync(index, startFirst(readFileSync(index, 'utf8'))); writeFileSync(join(dir, START_FILE), START_JS); }
  // owner 12-16: our logo, never the engine's eye (SPEC S28)
  const OUR_LOGO = new URL('../../site/public/logo.svg', import.meta.url);
  for (const f of ['logo.svg', 'favicon.svg']) if (existsSync(join(dir, f))) copyFileSync(OUR_LOGO, join(dir, f));
  // the engine's home-screen icons are drawn from its eye: ours take their place by name, and one we have no drawing for is left out
  const icons = join(dir, 'icons'), ours = fileURLToPath(new URL('./icons/', import.meta.url));
  if (existsSync(icons)) for (const f of readdirSync(icons)) { rmSync(join(icons, f), { recursive: true }); if (existsSync(join(ours, f))) copyFileSync(join(ours, f), join(icons, f)); }
  for (const f of text) if (renamed.has(basename(f))) renameSync(f, join(dirname(f), renamed.get(basename(f))));
  return { changed: changed.size, renamed: renamed.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: rebrand-dist.mjs <dist folder>'); process.exit(2); }
  stripRestricted(dir);
  const problems = restrictedProblems(dir, dirname(resolve(dir))); // dist sits inside the engine checkout (/app/dist)
  if (problems.length) { console.error(`restricted data in the map build:\n${problems.join('\n')}`); process.exit(1); }
  const { changed, renamed } = rebrandDist(dir);
  shipLicence(dir, dirname(resolve(dir)));
  console.log(`rebrand-dist: ${changed} files renamed to God's Atlas in ${dir}; ${renamed} asset files given new names`);
}
