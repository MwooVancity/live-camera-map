// Hazards hub cards (DESIGN.md 4/5) and road stretch towns (plan: /roads/i-210/ "Xxx (1)").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { hazardCards } from '../src/lib/pages.mjs';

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

// Review 2026-12-20: the camera list stopped refreshing 12-14, so a layer page never counts or ranks by it.
test('layer pages and map cards promise no nearby road cameras', () => {
  for (const f of ['../src/lib/layer-pages.mjs', '../src/lib/layer-single.mjs', '../../ops/deploy/engine-entries.json']) assert.doesNotMatch(readFileSync(new URL(f, import.meta.url), 'utf8'), /road cameras?\b/i, f);
});

// Verifier 2026-12-20: text shown only with the globe built in still linked /cameras/, which the local build never renders. Read the source instead.
test('no page source links a deleted section', () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  for (const f of walk('src').filter((x) => /\.(astro|mjs|js)$/.test(x))) assert.doesNotMatch(readFileSync(f, 'utf8'), /href=\\?["'`]\/(cameras|roads|corridors|passes|near|status|saved|guides|briefing|observability|work-zones)\//, f);
});
