// The "Show me something" button (owner 12-29): it only opens layers that exist, rides airline flights only, and never gets stuck.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOUR_JS, TOUR_CSS } from '../../ops/deploy/rebrand-dist.mjs';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

function page(states, { fetchFails = false, rows = [], time, hash = '' } = {}) {
  const made = {}, on = {}, clicked = [], body = new Set(), location = { hash }, asked = [];
  const el = () => ({ getClientRects: () => (body.has('loading') ? [] : [1]), classList: { contains: (c) => body.has(c) }, setAttribute() {}, append() {}, addEventListener(t, f) { this[t] = f; } });
  const document = { body: el(), createElement: () => { const e = el(); setTimeout(() => { made[e.id] = e; }); return e; }, querySelector: (s) => (rows.length && s === '#gev-omnibar input' ? box : null), querySelectorAll: (s) => (s.includes('option') ? (box.value ? rows.map(row) : []) : s.includes('cockpit-entry') && clicked.length ? [{ ...row('ENTER'), click: () => { clicked.push('ride'); body.add('cockpit-mode'); } }] : []), getElementById: () => null };
  const box = { value: '', focus() {}, blur() {}, dispatchEvent() {} }, row = (text) => ({ innerText: text, textContent: text, disabled: false, getClientRects: () => [1], click: () => clicked.push(text) });
  const fetch = async (u, o) => { asked.push(u); if (!(o?.signal instanceof AbortSignal)) throw new Error('a flight list that never answers must not hold the visitor'); if (fetchFails) throw new Error('down'); return { json: async () => ({ states, time }) }; };
  new Function('document', 'location', 'fetch', 'setTimeout', 'Cesium', 'addEventListener', 'Event', 'MutationObserver', TOUR_JS)(document, location, fetch, (f) => setTimeout(f), {}, (k, f) => { on[k] = f; }, class {}, class { constructor(f) { on.classes = f; } observe() {} });
  return { made, location, asked, on, clicked, box, body, tick: () => new Promise((r) => setTimeout(r, 30)) };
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
  assert.match(TOUR_CSS, /body\.mobile-shell #ga-tour-dock\{top:156px;left:100px;right:12px;align-items:flex-end\}/); // under the phone's right-hand buttons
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
