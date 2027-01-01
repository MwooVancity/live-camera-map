// The "Show me something" button (owner 12-29): it only opens layers that exist, rides airline flights only, and never gets stuck.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOUR_JS, TOUR_CSS } from '../../ops/deploy/rebrand-dist.mjs';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

function page(states, { fetchFails = false, rows = [], time, hash = '' } = {}) {
  const made = {}, on = {}, steps = [], waits = [], clicked = [], body = new Set(), location = { hash }, asked = [];
  const el = () => ({ getClientRects: () => (body.has('loading') ? [] : [1]), classList: { contains: (c) => body.has(c) }, marks: {}, setAttribute(k, v) { this.marks[k] = v; }, append() {}, addEventListener(t, f) { this[t] = f; } });
  const document = { body: el(), createElement: () => { const e = el(); setTimeout(() => { made[e.id] = e; }); return e; }, querySelector: (s) => (rows.length && s === '#gev-omnibar input' ? box : null), querySelectorAll: (s) => (s.includes('option') ? (box.value ? rows.map(row) : []) : s.includes('cockpit-entry') && clicked.length ? [{ ...row('ENTER'), click: () => { clicked.push('ride'); body.add('cockpit-mode'); } }] : []), getElementById: (id) => (id === 'map-view-switch' ? { click: () => { steps.push('out of the ride'); body.delete('cockpit-mode'); } } : null) };
  const history = { state: null, replaceState: (s, t, url) => { steps.push(url); } };
  const box = { value: '', focus() {}, blur() {}, dispatchEvent() {} }, row = (text) => ({ innerText: text, textContent: text, disabled: false, getClientRects: () => [1], click: () => clicked.push(text) });
  const fetch = async (u, o) => { asked.push(u); if (!(o?.signal instanceof AbortSignal)) throw new Error('a flight list that never answers must not hold the visitor'); if (fetchFails) throw new Error('down'); return { json: async () => ({ states, time }) }; };
  new Function('document', 'location', 'fetch', 'setTimeout', 'Cesium', 'addEventListener', 'Event', 'MutationObserver', 'history', TOUR_JS)(document, location, fetch, (f, ms) => { waits.push(ms); return setTimeout(f); }, {}, (k, f, early) => { on[k] = f; if (k === 'popstate') on.early = early; }, class {}, class { constructor(f) { on.classes = f; } observe() {} }, history);
  return { made, location, asked, on, steps, waits, clicked, box, body, tick: () => new Promise((r) => setTimeout(r, 30)) };
}
const noonLon = () => { const l = (12 - ((Date.now() / 3600000) % 24)) * 15; return ((l + 540) % 360) - 180; };
const flight = (callsign, extra = {}) => Object.assign(['id', callsign, '', 0, Date.now() / 1000, noonLon(), 10, 2000, false, 130], extra);

test('every stop opens a layer the site has, and the tour comes back round', async () => {
  const tokens = new Set([...read('site/src/lib/layers.mjs').matchAll(/token: ?'([^']+)'/g)].map((m) => m[1]));
  const p = page([flight('ANZ123')]); await p.tick();
  const seen = [];
  for (let i = 0; i < 9; i++) { p.made['ga-tour'].click(); await p.tick(); seen.push(p.location.hash); assert.ok(p.made['ga-tour-say'].textContent); }
  for (const h of seen) assert.ok(tokens.has(new URLSearchParams(h).get('l')), h);
  assert.equal(new Set(seen).size, 8);
  assert.equal(seen[8], seen[0]);
  assert.ok(+new URLSearchParams(seen[1]).get('alt') < +/HANDOFF_FADE = Object\.freeze\(\{ from: ([\d_]+)/.exec(read('gev/src/layers/firms/policy.js'))[1].replaceAll('_', ''), 'fires can only be tapped below the height where the map fades them into a heat picture');
  assert.equal(p.asked.length, 1, 'the flight list is asked for once per ride, never in a loop');
});

test('only an airline flight in daylight is ridden; with none, or no answer, the next stop opens', async () => {
  const third = async (states, o) => { const p = page(states, o); await p.tick(); for (let i = 0; i < 3; i++) { p.made['ga-tour'].click(); await p.tick(); } return new URLSearchParams(p.location.hash).get('l'); };
  assert.equal(await third([flight('ANZ123 ')]), 'f');
  for (const bad of [flight('N280KX'), flight('GABCD'), flight(''), flight(null), flight('ANZ123', { 8: true }), flight('ANZ123', { 7: 11000 }), flight('GRA31', { 9: 10 }), flight('ANZ123', { 9: null }), flight('ANZ123', { 5: noonLon() > 0 ? noonLon() - 180 : noonLon() + 180 })]) assert.equal(await third([bad]), 'a', JSON.stringify(bad));
  assert.equal(await third([], { fetchFails: true }), 'a');
  const old = Date.now() / 1000 - 280; // the shared list may be 5 minutes old
  assert.equal(await third([flight('ANZ123', { 4: old - 10 })], { time: old }), 'f');
  assert.equal(await third([flight('ANZ123', { 4: old - 200 })], { time: old }), 'a');
});

test('the button hides where the engine runs full screen, except inside a ride, where Next must stay', () => {
  const list = /EXCLUSIVE_SURFACE_CLASSES = Object\.freeze\(\[([^\]]+)\]/.exec(read('gev/src/exclusiveSurfaces.js'))[1];
  for (const [, n] of list.matchAll(/'([a-z-]+)'/g)) if (n !== 'cockpit-mode') assert.ok(TOUR_CSS.includes(`.${n}`), n);
  assert.doesNotMatch(TOUR_CSS, /(?<!:not\()\.cockpit-mode[^{}]*\{display:none/);
});

const elsewhere = { isTrusted: true, target: { closest: () => null } };

test('the ride opens the exact name, never a town or a longer flight number, and says so only once inside', async () => {
  const p = page([], { rows: ['location_on Go to ISS (ZARYA) street', 'satellite_alt ISS (ZARYA) SATELLITES'] }); await p.tick();
  p.made['ga-tour'].click();
  assert.match(p.made['ga-tour-say'].textContent, /^Taking you/);
  await new Promise((r) => setTimeout(r, 300));
  assert.deepEqual(p.clicked, ['satellite_alt ISS (ZARYA) SATELLITES', 'ride']);
  assert.equal(p.made['ga-tour-say'].textContent, 'You are on the Space Station');
  const f = page([flight('UAL12')], { rows: ['flight UAL123 LIVE FLIGHTS'] }); await f.tick();
  for (let i = 0; i < 3; i++) f.made['ga-tour'].click();
  await new Promise((r) => setTimeout(r, 1500));
  assert.deepEqual(f.clicked, []);
  assert.match(f.made['ga-tour-say'].textContent, /not free just now/);
  assert.equal(f.box.value, '', 'our words left in the search box keep its list open, which hides the button');
});

test('a visitor who moves on is left alone: their search is not wiped and no ride starts', async () => {
  const p = page([], { rows: ['satellite_alt ISS (ZARYA) SATELLITES'] }); await p.tick();
  p.made['ga-tour'].click();
  p.box.value = 'paris';
  p.on.keydown(elsewhere);
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(p.box.value, 'paris');
  assert.deepEqual(p.clicked, []);
  assert.equal(p.made['ga-tour-say'].textContent, '');
  assert.match(TOUR_CSS, /#gev-omnibar\.has-results,\.omnibar-has-results\) #ga-tour-dock\{display:none\}/);
});

test('a visitor who taps the map mid-search does not find our words in the search box', async () => {
  const p = page([], { rows: ['location_on Go to ISS (ZARYA) street'] }); await p.tick();
  p.made['ga-tour'].click();
  let tapped = false; // tap the moment our words are typed, however slow or fast the machine is
  for (let i = 0; i < 5000 && !tapped; i++) { if (p.box.value === 'ISS (ZARYA)') { p.on.pointerdown(elsewhere); tapped = true; } else await new Promise((r) => setImmediate(r)); }
  assert.ok(tapped);
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(p.box.value, '');
  assert.deepEqual(p.clicked, []);
});

test('the words never outlive the place: leaving, or a ride that ends by itself, clears them', async () => {
  const inside = async () => { const p = page([], { rows: ['satellite_alt ISS (ZARYA) SATELLITES'] }); await p.tick(); p.made['ga-tour'].click(); await new Promise((r) => setTimeout(r, 300)); p.on.classes(); assert.equal(p.made['ga-tour-say'].textContent, 'You are on the Space Station'); return p; };
  const a = await inside(); a.on.pointerdown(elsewhere);
  assert.equal(a.made['ga-tour-say'].textContent, '');
  const b = await inside(); b.body.delete('cockpit-mode'); b.on.classes();
  assert.equal(b.made['ga-tour-say'].textContent, '');
  const c = await inside(); c.made['ga-tour'].click(); c.body.delete('cockpit-mode'); c.on.classes();
  assert.equal(c.made['ga-tour-say'].textContent, 'Fires seen from space today', 'the next stop keeps its own words');
});

test('a visitor who had layers on is told how to get them back, once; Back clears our words and stops a ride on its way', async () => {
  const rows = ['satellite_alt ISS (ZARYA) SATELLITES'], said = (p) => p.made['ga-tour-say'].textContent, ride = () => new Promise((r) => setTimeout(r, 300)), placed = () => new Promise((r) => setImmediate(r));
  const own = page([], { rows, hash: '#v=2&map=esri-imagery&l=e&lo=f.e.1' }); await own.tick(); own.made['ga-tour'].click(); await placed(); own.on.hashchange(); await ride();
  assert.equal(said(own), "You are on the Space Station. Your browser's Back button brings your layers back", 'our own step to the next place is not a Back');
  own.made['ga-tour'].click(); await own.tick(); own.on.hashchange();
  assert.equal(said(own), 'Fires seen from space today');
  own.on.hashchange(); // the visitor presses Back: the last place opens
  assert.equal(said(own), '');
  const none = page([], { rows, hash: '#v=2&map=esri-imagery&l=&lo=f.e.1' }); await none.tick(); none.made['ga-tour'].click(); await ride();
  assert.equal(said(none), 'You are on the Space Station', 'planes and satellites that come by themselves are not the visitor\'s layers');
  const away = page([], { rows }); await away.tick(); away.made['ga-tour'].click(); await placed(); away.on.hashchange(); away.on.hashchange(); await ride();
  assert.deepEqual(away.clicked, []);
});

test('an unused button shrinks to its icon once the visitor touches the map; one in use keeps Next', async () => {
  const p = page([]); await p.tick();
  p.body.add('loading'); p.on.pointerdown(elsewhere); p.body.delete('loading');
  assert.match(p.made['ga-tour'].textContent, /Show me something/, 'a tap on the loading screen must not shrink a button nobody has seen');
  p.on.pointerdown(elsewhere);
  assert.equal(p.made['ga-tour'].textContent, '\u25B6');
  p.made['ga-tour'].click(); p.on.pointerdown(elsewhere);
  assert.match(p.made['ga-tour'].textContent, /^Next/);
});

test('the button stays on the top edge, never on the map middle, its pins or the radio player; a link that opens a place gets only the small dot', async () => {
  assert.match(TOUR_CSS, /^#ga-tour-dock\{[^}]*top:28px;left:calc\(50% \+ 120px\)/); // beside the top buttons
  // 12-31: on the right it lay on RADIO in the phone cockpit and on the earthquakes. Upright: under the logo, above the cockpit's DISPLAY and RADIO (186px). Sideways: under the "LIVE AIS" line of a bridge.
  assert.match(TOUR_CSS, /body\.mobile-shell #ga-tour-dock\{top:130px;left:12px;flex-direction:row\}/);
  assert.match(TOUR_CSS, /@media \(max-height:500px\)\{body\.mobile-shell #ga-tour-dock\{top:78px\}/);
  // Arabic mirrors the phone: without the first, Next lies on the Stories button (reviewer saw it 12-31; the second was not looked at on screen)
  assert.match(TOUR_CSS, /\}html\[dir=rtl\] body\.mobile-shell #ga-tour-dock\{left:auto;right:12px;flex-direction:row-reverse\}/);
  assert.match(TOUR_CSS, /@media \(max-height:500px\)\{[^@]*\}html\[dir=rtl\] body\.mobile-shell #ga-tour-dock\{left:150px;right:auto;flex-direction:column\}/);
  assert.match(TOUR_CSS, /\}#ga-tour-say\{max-width:182px;/, 'the words box stays narrow: on a phone it stands beside Next');
  assert.ok(TOUR_CSS.includes('}#ga-tour-say:empty{display:none}'), 'without words there is no empty dark box');
  assert.match(TOUR_CSS, /^#ga-tour-dock\{[^}]*;pointer-events:none;[^}]*\}#ga-tour\{pointer-events:auto;/, 'the map under the words can be tapped, and Next can be pressed');
  assert.ok(TOUR_CSS.includes('}body.cockpit-mode:not(.mobile-shell) #ga-tour-say{margin-top:20px}'), 'a phone has the words beside the button: pushed down they no longer line up with it');
  assert.doesNotMatch(TOUR_CSS, /bottom:/, 'the lower half belongs to the pins, the radio player, the search box and the messages');
  const p = page([], { hash: '#v=2&lat=51.5&lon=-0.1&alt=9000&l=c' }); await p.tick();
  assert.equal(p.made['ga-tour'].textContent, '\u25B6');
  p.made['ga-tour'].click();
  assert.match(p.made['ga-tour'].textContent, /^Next/);
});

test('Next stays in one place from stop to stop: inside a ride it sits where it sits on the map', () => {
  // only a desktop window under 1024px still moves it: there the ride's own top buttons cover the map's place
  const moved = [...TOUR_CSS.matchAll(/([^{}]*cockpit-mode[^{}]*#ga-tour-dock[^{}]*)\{([^{}]*)\}/g)].filter(([, , r]) => /left|right|top/.test(r));
  assert.deepEqual(moved.map(([, s]) => s), ['body.cockpit-mode:not(.mobile-shell) #ga-tour-dock']);
  assert.ok(TOUR_CSS.includes('@media (max-width:1023px){body.cockpit-mode:not(.mobile-shell) #ga-tour-dock{'));
});

test('the "currently over" sign of a station ride ends where Next begins, whatever the name is (01-01: it ran under Next)', () => {
  const next = Number(/^#ga-tour-dock\{[^}]*left:calc\(50% \+ (\d+)px\)/.exec(TOUR_CSS)[1]), end = Number(/\}body:not\(\.mobile-shell\) #cockpit-orbital-over\{left:auto;right:calc\(50% - (\d+)px\);transform:none\}/.exec(TOUR_CSS)[1]);
  assert.ok(end < next && end > next - 20);
  // between 1024 and 1150 px Next stands at 346 px and is 78 wide: there the sign begins after it
  assert.match(TOUR_CSS, /max-width:1150px\)\{body:not\(\.mobile-shell\) #ga-tour-dock\{left:346px\}/);
  assert.match(TOUR_CSS, /@media \(min-width:1024px\) and \(max-width:1150px\)\{body:not\(\.mobile-shell\) #cockpit-orbital-over\{left:440px;right:auto\}\}/);
  assert.match(readFileSync(new URL('../../gev/src/ui/views/panels/CockpitOrbital.vue', import.meta.url), 'utf8'), /id="cockpit-orbital-over"/);
});

test('no map label lies under the button or its words: both carry the mark the engine looks for', async () => {
  const mark = /HOST_OCCLUDER_SELECTOR = '\[([a-z-]+)\]'/.exec(read('gev/src/overlays/worldOverlayChrome.js'))[1];
  const p = page([]); await p.tick();
  for (const id of ['ga-tour', 'ga-tour-say']) assert.ok(mark in p.made[id].marks, id);
});

test('Back opens the place of the last stop, not the spot of ocean its ride flew over', async () => {
  const rides = async () => { const p = page([], { rows: ['satellite_alt ISS (ZARYA) SATELLITES'] }); await p.tick(); p.made['ga-tour'].click(); await new Promise((r) => setTimeout(r, 300)); assert.ok(p.body.has('cockpit-mode')); return p; };
  const p = await rides(), station = p.location.hash;
  p.location.hash = 'v=2&lat=-40&lon=-120&alt=420000&l=s'; // the engine writes where the ride flies
  p.waits.length = 0; p.made['ga-tour'].click(); await p.tick();
  assert.deepEqual(p.steps, ['out of the ride', '#' + station], 'the stop keeps its own address before the next one opens');
  assert.ok(p.waits[0] >= 600, 'the ride needs its time to end before the next place opens');
  p.made['ga-tour'].click(); await p.tick();
  assert.equal(p.steps.length, 2, 'from the map the address is the visitor\'s own: Next never rewrites it');
  const own = page([]); await own.tick(); own.waits.length = 0; own.body.add('cockpit-mode'); own.made['ga-tour'].click(); await own.tick();
  assert.deepEqual(own.steps, ['out of the ride'], 'a ride the visitor began before the tour has no stop to go back to: its address is not wiped');
  assert.equal(own.waits[0], 600, 'his own ride needs its time to end too');
  // 12-31
  const fast = await rides(); fast.location.hash = 'v=2&lat=-40&lon=-120&alt=420000&l=s'; fast.waits.length = 0;
  fast.made['ga-tour'].click(); fast.made['ga-tour'].click(); await fast.tick();
  assert.deepEqual(fast.steps, ['out of the ride', '#' + station], 'a second quick tap on Next: the stop still keeps its address, written once');
  assert.ok(fast.waits[0] >= 600 && fast.waits[1] >= 600, 'and the second tap also waits until the ride has ended');
  const hisRide = async (p) => { p.steps.length = 0; p.body.add('cockpit-mode'); p.on.classes(); p.made['ga-tour'].click(); p.on.classes(); await p.tick(); return p.steps; };
  const ended = await rides(); ended.on.classes(); ended.body.delete('cockpit-mode'); ended.on.classes();
  assert.deepEqual(await hisRide(ended), ['out of the ride'], 'our ride over, then one he began himself: his own address stays');
  const map = page([]); await map.tick(); map.made['ga-tour'].click(); map.made['ga-tour'].click(); await map.tick();
  assert.deepEqual(await hisRide(map), ['out of the ride'], 'the same from a stop without a ride');
  const gone = page([], { rows: ['satellite_alt ISS (ZARYA) SATELLITES'] }); await gone.tick(); gone.made['ga-tour'].click(); await new Promise((r) => setImmediate(r)); gone.on.hashchange(); gone.on.hashchange(); // the second one is his Back
  assert.deepEqual(await hisRide(gone), ['out of the ride'], 'Back to his own place, then his own ride');
  const quick = await rides(); quick.on.hashchange(); quick.made['ga-tour'].click(); quick.on.hashchange(); await quick.tick();
  assert.deepEqual(quick.steps, ['out of the ride'], 'Back right after Next: the place he went back to is not overwritten');
  const q = await rides(); q.on.popstate();
  assert.deepEqual(q.steps, ['out of the ride'], 'Back inside a ride ends the ride');
  assert.equal(q.on.early, true, 'before the engine reads the address: a ride that ends later stops the camera on its way');
  q.on.popstate();
  assert.equal(q.steps.length, 1, 'on the map Back is the engine\'s alone');
});
