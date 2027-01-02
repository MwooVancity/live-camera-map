// Did our changes really land in the BUILT map? Run by tests.yml after the same build and rebrand steps as ops/deploy/map.Dockerfile,
// so a rule that stopped matching (engine update, minifier) is red on push, not found on the live site. Usage: node check-built-map.mjs <dist>
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LINK_WORDS, TIME_BAR_ROOM } from './rebrand-dist.mjs';

export const MUST = ['ga-no-map', 'Show me something', '#ga-tour-dock{', 'map-view-switch', 'cockpit-orbital-details', '"@type":"WebSite"', '<script defer src="/cesium/Cesium.js">', 'Geomni UK Map data', 'Map news', 'SIMULATED — no live traffic data', '(sel-|view-)?ask', 'Open Waters AIS', 'Boston bike share', 'ga-no-voice', '(max-height: 500px) and (pointer: coarse)', 'id="ga-privacy"', 'Picture%20not%20shown', 'url.startsWith("data:")?"synthetic"', '[data-mobile-sheet="layers"]{box-shadow:inset 0 0 0 2px #2bff88', '--mobile-sheet-max-height:calc(100dvh - 110px)', ':has(#gev-omnibar.has-results', 'body.cockpit-bridge #gev-credits', 'id="ga-about"', '(Iceland): road camera list and images, accessed on ${new Date()', 'Air quality data: <a href="https://openaq.org/"', '>CC BY 4.0</a>`', 'Orbital data from CelesTrak (', 'Austin Transportation &amp; Public Works', 'Simulated (no live traffic data)', '.cctv-preview__expand{top:auto', 'Red: over 1 in 10 planes here report poor GPS, possible jamming.'];
// rules whose built form varies with the minifier's quotes
export const MUST_MATCH = [
  /title-accent["'`]\},\s*["'`]ATLAS["'`]|\("b",null,"ATLAS"/, // header wordmark, in the script (the loading screen's copy in index.html does not count)
  /\/\*ga-hospitals-in\*\//, // "hospitals in London" finds London's, not one in India
  /\/\*ga-place-range\*\//, /ga-place-pin/, // a hospital or house picked in the search has its streets round it and a pin on it
  /\/\*ga-plane-in-view\*\//, // a plane picked in the search is on the screen
  /\/\*ga-no-usb-row\*\//, // a phone's layer search says No layers match, not an empty heading
  /urlTemplate,tileSize:128,/, // sharp sea marks and ski pistes
  /gaCards\|\|=/, /gaCallouts\|\|=/, /\/\*ga-label-tap\*\//, // a tap on a name opens the thing with that name
  /\)\?2:Math\.min\(\w+,\s*Math\.max\(2,\s*Number\(/, // sharp map labels, phone and laptop (a 0 read as an 8)
  /\/\*ga-news-link\*\//, // a tapped news pin opens where its link is
  /\/\*ga-news-near\*\//, // a tap just beside a news pin opens the story, not its internal id
  /\/\*ga-news-place\*\//, // news known only to a state or country says so
  /\/\*ga-news-pins\*\//, // country-level news draws as tappable story markers
  /\.news-readout__field:has\(>\.news-readout__sections\)\{display:none/,
  /ga-alpr-empty/, // an empty plate-reader tile (404) must not drop the whole view
  /\/\*ga-label-beside\*\//, // sideways, with a card open, a label goes beside its thing: above it the screen ends
  /\/\*ga-tapped-spot\*\//, /\/\*ga-tapped-y\*\//, /\/\*ga-station-y\*\//, /\/\*ga-open-card\*\//, // that slide knows where the tapped thing stands
  /id="ga-above"/, // upright, with a card open, no label on the part of the map that slid above the screen
  /\/\*ga-map-above-sheet\*\//, // on a phone the map slides up with the card; without this the engine lifts a followed thing twice
  /\/\*ga-fire-spot\*\//, /\/\*ga-fire-strongest\*\//, /\/\*ga-fire-view\*\//, // a tap takes the strongest fire under the finger and keeps the height
  /\/\*ga-air-card\*\//, /globalThis\.gaCard=/, // a tap on an air quality dot opens its card
  /\/\*ga-sat-range\*\//, // with no satellite near the middle the card says Beyond 250 km, not None in view
  /Math\.max\(\.05\/\*ga-air-group\*\//, /\/\*ga-air-closer\*\//, // a tapped group of air quality dots comes apart
  /ga-news-source/, // on a phone a tap on the Source card of a story opens it, also with the panel open
  /ga-map-tap/, // the click that ends a tap on the map does not press what the tap brought up
  /\/\*ga-ghost-safe\*\//, /\/\*ga-ghost-no-file\*\//, // S2 reports: type (called unverified in the title), date, counts and source link only; no name of a person, home or charity
  /\/\*ga-no-code-title\*\//, // names, not codes, as titles
  /===(["'`])NO FIX\1\?[^:]*\/\*ga-one-report\*\//, /\/\*ga-whole-lines\*\//, // a bus card that does not contradict itself, whole lines
  /\/\*ga-wreck-coast\*\//, // FLY TO on a wreck keeps the coast in the picture
  /\/\*ga-animal-kept\*\//, // on a phone a tapped animal keeps its card
  /\/\*ga-small-country\*\//, // Monaco is shown, not the sea beside it
  /\/\*ga-iss\*\//, // "ISS" and Enter goes to the Space Station
  /\/\*ga-directions-form\*\//, // picking Directions in the search opens its From and To form
  /globalThis\.gaPoint=/, /\/\*ga-coordinates\*\//, // coordinates typed in the Directions form are a point, not an address
  /\/\*ga-route-in-view\*\//, // both ends of a route lie between the panels
  /\/\*ga-no-fake-cars\*\//, /\/\*ga-simulated-stays\*\//, // simulated street traffic never switches itself on, and the map says SIMULATED while it is drawn
  /\/\*ga-no-type\*\//, // a plane of unknown type is not called an airliner
  /\/\*ga-list-stays-radio\*\//, /\/\*ga-list-stays-missions\*\//, // on a phone switching Radio or Space Missions on keeps the Layers list open
  /ga-in-sight/, // the panel opens at the playing station, not at flight counts
  /\/\*ga-wild-zoom\*\//, // far out the wildlife row says zoom in, not "84,923 in view" over one pin
  /\/\*ga-overlay-row\*\//, /\/\*ga-no-storms\*\//, /\/\*ga-docked-photo\*\//, // Sea Marks, Ski Pistes and Cyclones say why nothing shows; a docked street photo is not called live
  /\/\*ga-aq-near\*\//, // far out the air quality row says zoom in while it is on, not Worldwide over one dot
  /\/\*ga-hint-fits\*\//, // the search hint is not cut in the middle on a phone
  /\/\*ga-no-empty-brief\*\//, // a ride opens on Live Signals, not on the Local page our proxy keeps empty
  /\.minDt=-300\/\*ga-no-standstill\*\//, // a plane first seen flies in the cockpit instead of standing still
  /\.now>1e12\?[\w$]+\.now:\/\*ga-mil-time\*\//, // military planes are dated by the feed, not by when our shared copy arrived
  /\/\*ga-radar-us\*\//, // the rain radar says it is US only
  /\/\*ga-radar-past\*\//, /\/\*ga-play\*\//, // Play on the time bar moves the map, and the radar stays on in the past
  /\/\*ga-cloud-cut\*\//, /\/\*ga-cloud-veil\*\//, /\/\*ga-cloud-edge\*\//, // Satellite clouds: Clouds only shows clouds, Full is not a grey veil, no ring round the pole
  /&&Math\.abs\([\w$]+-[\w$]+\.h\)<40\/\*ga-train-ground\*\//, // a train placed kilometres down is put on the ground at once, so FOLLOW never shows a black map
  /\/\*ga-docked-still\*\/[\s\S]{0,1000}\.value==="live"&&![\w$]+\.value\?"still"/, // a docked still picture is not called live
  /body\.scene-playback-mode:not\([^)]*\) #scene-stop-btn\{visibility:visible/, // STOP stays in sight while a scene plays
  /\/\*ga-lightning-view\*\//, // the lightning button shows the Americas, not open ocean
  /\/\*ga-ghost-undated\*\//, // an undated S2 event is not shown as this week's
  /\/\*ga-ghost-old\*\//, // an S2 list with nothing of the chosen age says so
  /\/\*ga-failed-names\*\//, // a red banner names the layer that failed
  /\/\*ga-play-first-tap\*\//, // Stories: the first tap on PLAY plays
  /\/\*ga-story-down\*\//, /\/\*ga-story-down-saved\*\//, // a story chapter shows the place it names, also in a returning visitor's saved copy
  /:not\(#gev-stories,#render-failure\)/, // Stories does not hide the engine's own Reload message
  /Tiangong model: made by the open-source project/, // not our name
  /ui-icon material-symbols-outlined notranslate/, /data-toggle-btn notranslate/, /data-auto-chip notranslate/, /data-count notranslate/, // a browser that translates the page leaves icons and ON/OFF alone
  /\/\*ga-import-error\*\//, // a file that cannot be read says so on the map
  /\/\*ga-reading\*\//, /\/\*ga-gauge-words\*\//, // a gauge card says Latest observation, not Index, and its label Water level: 4.18 ft
  /\/\*ga-no-welcome\*\//, // nobody gets the welcome card
  /inline:!0\}\/\*ga-osm-inline\*\//, // the OpenStreetMap credit is on the map line in the Streets view
];
// batches 12 to 15 (01-01): each of these must have matched exactly once; twice means it also changed something it was not written for
export const ONCE = ['late', 'late-badge', 'late-words', 'late-docked', 'words', 'list-words', 'no-fire-walk', 'no-fire-wall', 'clouds-global', 'clouds-links', 'plain-line', 'plain-rail-line', 'plain-train', 'plain-id', 'no-stop-number', 'one-heading', 'typed-range', 'iss-off', 'airlines', 'airline', 'no-blue-card', 'cctv-source', 'trains', 'line-or-vehicle', 'line-or-train', 'city-state', 'city-edge', 'layer-first', 'layer-runs', 'continent', 'continent-size', 'counted-size',
  'exact-name', 'geoid', 'sea-level', 'no-world-heights', 'count-words', 'altitude-up', 'maker-once', 'space', 'count-line', 'train-speed', 'rain', 'plain-title', 'plain-rail-title', 'iss-ride', 'vehicle-number', 'known-line', 'animal-view', 'tiangong', 'blank-name'].map((n) => `/*ga-${n}*/`);
// batch 16 (01-01)
ONCE.push(...['fresh-aim', 'cities', 'city-point', 'city-box', 'zoom-area', 'no-equator', 'from-level', 'draped-far', 'field-names', 'no-badge', 'from-middle', 'one-road-source', 'no-nearby', 'can-be-had', 'no-tomtom', 'airspace-us', 'replay-height', 'mission-name', 'split-arrow', 'keep-a', 'no-minus-zero', 'street-time', 'same-place', 'outside'].map((n) => `/*ga-${n}*/`));
MUST.push('<script defer src="/ga-start.js"></script><script defer src="/cesium/Cesium.js">', 'This browser is too old for the 3D map', '.nearby-lists__meta){unicode-bidi:plaintext}', '.data-toggle-slider-value{white-space:normal}');
// the old name with any apostrophe (plain, escaped, curly, HTML entity), as written or in capitals; ids such as gods-eye-view stay
const OLD_NAME = /(?:God|GOD)(?:'|\\'|’|\\u2019|&(?:#39|#x27|#8217|#x2019|apos|rsquo);)[sS] (?:Eye|EYE)/;
export const MUST_NOT = [OLD_NAME, 'GEV news', 'Regional sample · 250 nm radius', 'or ask the map', 'Blue Bikes', 'maximum-scale=1"', 'add TomTom key for live")', 'add TomTom key for live`)', /["'`]LOAD FAILED["'`]/, 'GitHub {commit} · {message}', 'live congestion needs your own'];

// What our style rules point at, looked for in the engine's own built files (our <style> in index.html would always match).
export const TARGETS = ['scene-stop-btn', 'scene-controls', 'scene-panel-inner', 'scene-playback-mode', 'cockpit-position-readout', 'hud-bottom-right', 'sl-provider-', 'chip-error', 'ovClock', 'bhote-embedded-callout', 'stories-mode', 'data-cockpit-brief-index', 'cockpit-brief-auto', 'mobile-sheet-backdrop', 'data-place-picking', 'view-switcher', 'cockpit-help', 'mission-replay-overlay-callout', 'map-view-switch', 'cockpit-orbital-details', 'data-entity-cockpit-entry', 'gev-credits', 'cctv-preview__expand', 'close-up-map__credit--imagery', '--mobile-sheet-cover', 'cesiumContainer', 'world-overlay-root', 'close-up-map', 'entity-card__head', 'entity-hero'];

MUST.push('/*ga-launch-near*/', '/*ga-launch-sites-stay*/', '/*ga-launch-dots*/'); // a tapped launch keeps the Earth big and the other launch dots
MUST.push('/*ga-camera-let-go*/', '/*ga-video-in-view*/', '/*ga-compass*/'); TARGETS.push('docked-view', 'selected-report:'); // a closed or left camera gives its video place back; the compass points north

MUST.push('1NnJYU17ulc', '-7rurBIgjgw'); // the Space Station's live video asks for NASA's streams of today, not the ended ones

MUST.push(...Object.values(LINK_WORDS).map(([contact, privacy]) => `"Contact":"${contact}","Privacy":"${privacy}"`)); // all 13 languages: without the engine's 'Close' entry these two fell back to English unseen

TARGETS.push('aircraft-hero__value', 'shipwreck-card:', 'scope-toggle', 'pp-toggle-group', 'cockpit-signal-list', 'cockpit-orbit', 'omnibar-results', 'command-dock'); // batch 15
MUST.push('[role="slider"], [role="button"], .sl-photo-pano');
ONCE.push('/*ga-library-words*/', '/*ga-story-alone*/', '/*ga-card-closed*/', '/*ga-still-mouse*/'); // batches 24, 27, 28
MUST_MATCH.push(/label:[\w$]+\((?:"|'|`)Clear sky(?:"|'|`)\),icon:/); // batch 25
ONCE.push('/*ga-frame-first*/'); // batch 21
// batch 18 (01-01): the whole warning area on a tap and on FLY TO; only fresh gauges, in all four water sets; the Context card inside its panel; a dark plate behind the cockpit's numbers
ONCE.push('/*ga-whole-area*/', '/*ga-fly-to-area*/'); MUST_MATCH.push(/(?:ga-fresh-gauge[^]*?){4}/); MUST.push('.spot-conditions{grid-template-columns:minmax(0,1fr)}body.mobile-shell .aircraft-hero :is(.cesium-widget,canvas){touch-action:pan-y!important}', 'body.cockpit-mode :is(.cockpit-altitude-rim,.cockpit-visor-status,.cockpit-position-readout){display:none!important}', '.cockpit-readout,.cockpit-heading-value,.cockpit-position-readout,');
TARGETS.push('.spot-conditions{', '.cockpit-readout{', '.cockpit-heading-value{', '.cockpit-compass-tape:before{', '.cockpit-altitude-rim-scale>span b{', '--color-surface-recessed-rgb');
// batch 20 (01-01): a place flown to closes the card of the place before; one name for a launch on all three map tags; the time bar's room; no page zoom over an open card
ONCE.push('/*ga-close-card*/', '/*ga-plan-closes*/', '/*ga-count-closes*/', '/*ga-zoom-closes*/'); MUST_MATCH.push(/(?:ga-tag-name[^]*?){3}/); MUST.push(TIME_BAR_ROOM, 'body.mobile-shell #title-bar h1::before{display:none!important}', '#mobile-sheet-backdrop{touch-action:none}'); TARGETS.push('--world-timeline-lift', 'loading-screen');
TARGETS.push('gev-drawing', '__gevDrawTool', 'gev-screen-whiteboard', 'draw-hint'); // Draw on a phone
MUST_MATCH.push(/#ga-draw\{/, /id = 'ga-draw'/, /\/\*ga-no-throw\*\//, /\/\*ga-draw-sheet\*\//); // a finger can finish a drawing; a quickly drawn box does not throw the map

export function missingTargets(dir) {
  const engine = readdirSync(dir, { recursive: true }).map(String).filter((f) => /^assets.*\.(js|css)$/.test(f)).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  return TARGETS.filter((s) => !engine.includes(s)).map((s) => `style target gone from the engine: ${s}`);
}

export function problems(dir) {
  const all = readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.(html|js|css|json|webmanifest)$/.test(f) && !/^cesium|LICENSE/i.test(f)).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  const logo = join(dir, 'logo.svg'), ours = new URL('../../site/public/logo.svg', import.meta.url);
  const badLogo = existsSync(logo) && readFileSync(logo).equals(readFileSync(ours)) ? [] : ['our logo.svg is not in the built map'];
  return [...badLogo, ...MUST_MATCH.filter((r) => !r.test(all)).map((r) => `missing from the built map: ${r}`), ...ONCE.filter((s) => all.split(s).length !== 2).map((s) => `in the built map ${all.split(s).length - 1} times, must be once: ${s}`), ...MUST.filter((s) => !all.includes(s)).map((s) => `missing from the built map: ${s}`), ...MUST_NOT.filter((s) => (s.test ? s.test(all) : all.includes(s))).map((s) => `still in the built map: ${s}`)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bad = [...problems(process.argv[2]), ...missingTargets(process.argv[2])];
  console.log(bad.join('\n') || `built map: all ${MUST.length + MUST_MATCH.length + ONCE.length + MUST_NOT.length + 1} checks pass`);
  process.exitCode = bad.length ? 1 : 0;
}
