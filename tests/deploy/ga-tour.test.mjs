// The "Show me something" button (owner 12-29): it only opens layers that exist, rides airline flights only, and never gets stuck.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOUR_JS, TOUR_CSS } from '../../ops/deploy/rebrand-dist.mjs';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

function page(states, { fetchFails = false } = {}) {
  const made = {}, location = { hash: '' }, asked = [];
  const el = () => ({ classList: { contains: () => false }, setAttribute() {}, append() {}, addEventListener(t, f) { this[t] = f; } });
  const document = { body: el(), createElement: () => { const e = el(); setTimeout(() => { made[e.id] = e; }); return e; }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
  const fetch = async (u) => { asked.push(u); if (fetchFails) throw new Error('down'); return { json: async () => ({ states }) }; };
  new Function('document', 'location', 'fetch', 'setTimeout', 'Cesium', TOUR_JS)(document, location, fetch, (f) => setTimeout(f), {});
  return { made, location, asked, tick: () => new Promise((r) => setTimeout(r, 30)) };
}
const noonLon = () => { const l = (12 - ((Date.now() / 3600000) % 24)) * 15; return ((l + 540) % 360) - 180; };
const flight = (callsign, extra = {}) => Object.assign(['id', callsign, '', 0, Date.now() / 1000, noonLon(), 10, 2000, false], extra);

test('every stop opens a layer the site has, and the tour comes back round', async () => {
  const tokens = new Set([...read('site/src/lib/layers.mjs').matchAll(/token: ?'([^']+)'/g)].map((m) => m[1]));
  const p = page([flight('ANZ123')]); await p.tick();
  const seen = [];
  for (let i = 0; i < 10; i++) { p.made['ga-tour'].click(); await p.tick(); seen.push(p.location.hash); assert.ok(p.made['ga-tour-say'].textContent); }
  for (const h of seen) assert.ok(tokens.has(new URLSearchParams(h).get('l')), h);
  assert.equal(new Set(seen).size, 9);
  assert.equal(seen[9], seen[0]);
  assert.equal(p.asked.length, 1, 'the flight list is asked for once per ride, never in a loop');
});

test('only an airline flight in daylight is ridden; with none, or no answer, the next stop opens', async () => {
  const third = async (states, o) => { const p = page(states, o); await p.tick(); for (let i = 0; i < 3; i++) { p.made['ga-tour'].click(); await p.tick(); } return new URLSearchParams(p.location.hash).get('l'); };
  assert.equal(await third([flight('ANZ123 ')]), 'f');
  for (const bad of [flight('N280KX'), flight('GABCD'), flight(''), flight(null), flight('ANZ123', { 8: true }), flight('ANZ123', { 7: 11000 }), flight('ANZ123', { 5: noonLon() > 0 ? noonLon() - 180 : noonLon() + 180 })]) assert.equal(await third([bad]), 'a', JSON.stringify(bad));
  assert.equal(await third([], { fetchFails: true }), 'a');
});

test('the button hides where the engine runs full screen, except inside a ride, where Next must stay', () => {
  const list = /EXCLUSIVE_SURFACE_CLASSES = Object\.freeze\(\[([^\]]+)\]/.exec(read('gev/src/exclusiveSurfaces.js'))[1];
  for (const [, n] of list.matchAll(/'([a-z-]+)'/g)) if (n !== 'cockpit-mode') assert.ok(TOUR_CSS.includes(`.${n}`), n);
  assert.match(TOUR_CSS, /body\.cockpit-mode #ga-tour-dock\{/);
});
