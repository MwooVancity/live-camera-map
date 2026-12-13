// R3 (ops/harness/hard-rules.json): an engine mapping (site/src/lib/layer-looks.mjs ENGINE) must draw the SAME data as our job.
// Each engine layer declares what one drawn thing is (its fields); our job's sample rows (data/conditions/layers.json) must be
// that thing. Caught 12-10: heat -> local-firms (heat = counts per satellite, the engine draws single fire detections).
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { ENGINE } from '../../site/src/lib/layer-looks.mjs';
import { PARTS } from '../../ops/importers/layers.mjs';

// engine layer -> fields every drawn item needs. `from` = where our job keeps those items (default rows).
const CONTRACT = {
  earthquakes: { fields: ['lat', 'lon', 'mag'] },
  'local-firms': { fields: ['lat', 'lon'] }, // one fire detection
  wind: { fields: ['model', 'run', 'valid'] }, // a gridded model run
  'weather-cyclones': { fields: ['name', 'lat', 'lon', 'wind'] },
  satellites: { fields: ['id', 'tilt', 'epoch'] }, // one satellite orbit (NORAD id, inclination, epoch)
  'rocket-launches': { fields: ['name', 'net', 'lat', 'lon'] },
  radio: { fields: ['name', 'stream', 'lat', 'lon'], from: 'pts' },
  flights: { fields: ['flight', 'feet'] }, // one aircraft
  'drone-airspace': { fields: ['name', 'low', 'high'] },
  'local-dams': { fields: ['lat', 'lon'], from: 'pts' },
  'local-datacenters': { fields: ['lat', 'lon'], from: 'pts' },
  shipwrecks: { fields: ['name', 'lat', 'lon'] },
  rail: { fields: ['train', 'lat', 'lon'] },
  military: { fields: ['lat', 'lon'] }, // one aircraft (engine /api/military: adsb.lol ac[].lat/lon)
  'fire-perimeters': { fields: ['name', 'lat', 'lon'] }, // one fire (engine /api/fire-perimeters rows)
  'wildlife-sightings': { fields: ['lat', 'lon', 'time'] }, // one sighting (engine /api/acartia/sightings rows)
  transit: { fields: ['route', 'lat', 'lon'] }, // one bus/tram (engine /api/transit/vehicles: routeId, lat, lon)
};
// where a job keeps the engine's items when it is not the contract default (cityplanes: aircraft per city, in `top`)
const PATH = { cityplanes: (p) => p.rows.flatMap((r) => r.top || []) };

export function check(part, engineId, snap) {
  const c = CONTRACT[engineId];
  if (!c) return `${part} -> ${engineId}: engine layer has no declared contract in mapping-contract.test.mjs`;
  const items = (PATH[part] ? PATH[part](snap) : snap?.[c.from || 'rows']) || [];
  if (!items.length) return PARTS[part]?.mayBeEmpty ? null : `${part} -> ${engineId}: no sample rows to compare`;
  for (const [i, r] of items.slice(0, 20).entries()) {
    const gone = c.fields.filter((f) => r == null || typeof r !== 'object' || r[f] == null || r[f] === '');
    if (gone.length) return `${part} -> ${engineId}: sample row ${i} lacks ${gone.join(', ')} (${JSON.stringify(r).slice(0, 80)})`;
  }
  return null;
}

const parts = JSON.parse(readFileSync(new URL('../../data/conditions/layers.json', import.meta.url), 'utf8')).parts;

// edge cases, each fails without its guard
assert.match(check('heat', 'local-firms', parts.heat), /lacks lat, lon/, 'old heat -> local-firms mapping must fail');
assert.match(check('quakes', 'nope', parts.quakes), /no declared contract/, 'unknown engine layer must fail');
assert.match(check('quakes', 'earthquakes', { rows: [] }), /no sample rows/, 'empty sample must not pass silently');
assert.match(check('quakes', 'earthquakes', { rows: [parts.quakes.rows[0], { ...parts.quakes.rows[0], lat: null }] }), /row 1 lacks lat/, 'a bad later row must fail');
assert.match(check('quakes', 'earthquakes', { rows: ['x'] }), /lacks/, 'non-object row must fail');

// the real mappings
const bad = Object.entries(ENGINE).map(([p, e]) => check(p, e, parts[p])).filter(Boolean);
assert.deepEqual(bad, [], 'engine mappings that do not draw our data:\n' + bad.join('\n'));
console.log(`mapping-contract: ${Object.keys(ENGINE).length} mappings match their engine contract`);
// T13 12-12: the heat counts table routes to the engine's own fire layer, which draws each detection.
import { tablesOf, SILOS as SILOS_T13 } from '../../site/src/lib/layer-pages.mjs';
{
  const silo = SILOS_T13.find((s) => s.slug === 'hazards');
  const t = tablesOf(silo, { heat: { rows: [{ source: 'VIIRS_SNPP_NRT', n: 5 }], fetchedAt: new Date().toISOString() } }, [], () => '#').find((x) => x.id === 'heat');
  assert.equal(t?.link?.href, '/map/?layer=local-firms', 'heat table must link to the engine fire layer');
}
