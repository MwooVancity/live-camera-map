// Hazards hub cards (DESIGN.md 4/5) and road stretch towns (plan: /roads/i-210/ "Xxx (1)").
import test from 'node:test';
import assert from 'node:assert/strict';
import { hazardCards } from '../src/lib/pages.mjs';
import { stretchTowns } from '../src/lib/stretch.mjs';

test('hazard cards: four cards, live fact with source time, missing feed says UNAVAILABLE (never zero)', () => {
  const asof = '2026-12-16T10:00:00Z', now = new Date('2026-12-16T11:00:00Z');
  const parts = { quakes: { asof, rows: [{ mag: 4.2, place: 'A' }, { mag: 6.1, place: 'Off Chile' }] }, cyclones: { asof, rows: [] } };
  const c = Object.fromEntries(hazardCards(parts, now).map((x) => [x.id, x]));
  assert.deepEqual(Object.keys(c), ['quakes', 'fires', 'alerts', 'cyclones']);
  assert.equal(c.quakes.fact, 'M 6.1 strongest: Off Chile');
  assert.equal(c.quakes.asof, asof);
  assert.equal(c.quakes.href, '/layers/hazards/earthquake-map/');
  assert.equal(c.fires.state, 'unavailable');
  assert.equal(c.fires.fact, null);
  assert.equal(c.cyclones.fact, 'No active storms with an advisory'); // fresh feed, no storms: a true statement, not UNAVAILABLE
  assert.equal(c.alerts.href, '/layers/weather/'); // 12-18 review: #alerts is not drawn when the alerts table is empty
});

test('hazard cards: an old feed shows its last good value marked stale; old empty storms list is not "no storms" (owner 12-16)', () => {
  const old = '2026-12-10T10:00:00Z', now = new Date('2026-12-16T11:00:00Z');
  const c = Object.fromEntries(hazardCards({ quakes: { asof: old, rows: [{ mag: 5.5, place: 'B' }] }, cyclones: { asof: old, rows: [] } }, now).map((x) => [x.id, x]));
  assert.equal(c.quakes.fact, 'M 5.5 strongest: B');
  assert.equal(c.quakes.state, 'stale');
  assert.equal(c.quakes.asof, old);
  assert.equal(c.cyclones.state, 'unavailable');
});

test('stretch towns: placeholder "Xxx" and street/ramp names are never a town choice', () => {
  const cam = (city, at) => ({ city, regionSlug: 'california', regionName: 'California', at });
  const t = stretchTowns([cam('Pasadena', 1), cam('Xxx', 2), cam('Baseline St Onramp', 3), cam('E. Fifth St', 4), cam('Azusa', 5)], (c) => c.at);
  assert.deepEqual(t.map((x) => x.name), ['Pasadena', 'Azusa']);
});
