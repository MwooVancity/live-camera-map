// Hazards hub cards (DESIGN.md 4/5) and road stretch towns (plan: /roads/i-210/ "Xxx (1)").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hazardCards } from '../src/lib/pages.mjs';
import { near } from '../src/lib/layer-pages.mjs';
import { distKm } from '../src/lib/geo.mjs';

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

test('topic hubs and the layer list do not link the deleted camera site (2026-12-20)', () => {
  for (const f of ['[silo].astro', 'index.astro']) assert.doesNotMatch(readFileSync(new URL('../src/pages/layers/' + f, import.meta.url), 'utf8'), /href="\/(cameras|roads|near|status)\//, f);
});

// near() uses a 1-degree grid for speed; it must count exactly what a full scan counts, including across the date line.
const scan = (cams, p, km) => cams.filter((c) => distKm(c.lat, c.lon, p.lat, p.lon) <= km).length;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cams = Array.from({ length: 3000 }, () => ({ lat: rnd() * 170 - 85, lon: rnd() * 360 - 180 }));
cams.push({ lat: 51.5, lon: 179.9 }, { lat: 51.5, lon: -179.9 }, { lat: 84.9, lon: 10 }, { lat: NaN, lon: 1 });

test('grid near() equals a full scan for random points, the date line and the far north', () => {
  const pts = [...Array.from({ length: 300 }, () => ({ lat: rnd() * 170 - 85, lon: rnd() * 360 - 180 })), { lat: 51.5, lon: 180 }, { lat: 51.5, lon: -180 }, { lat: 84.5, lon: 0 }];
  for (const p of pts) for (const km of [5, 100, 400]) assert.equal(near(cams, p, km), scan(cams.filter((c) => Number.isFinite(c.lat)), p, km), `${p.lat},${p.lon} ${km} km`);
});
