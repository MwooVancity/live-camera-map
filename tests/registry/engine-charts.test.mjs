// T09 edges for one-reading layers drawn by the engine (site/src/lib/engine-charts.mjs).
import assert from 'node:assert/strict';
import { CHARTS, subSolar } from '../../site/src/lib/engine-charts.mjs';
import { engineEntries } from '../../ops/deploy/engine-layers.mjs';

// edge 1: a job with no rows yet gives 0 features, never a crash or a made-up card
for (const id of Object.keys(CHARTS)) assert.deepEqual(CHARTS[id].features({ rows: [] }), [], `${id}: empty rows`);
// edge 2: drought picks the NEWEST "All US" week whatever the row order, and the trend compares with the week before
const d = CHARTS.drought.features({ rows: [
  { area: 'All US', week: '2026-11-24T00:00:00.000Z', d0: 1, d1: 30, d3: 5 },
  { area: 'Lower 48 states', week: '2026-12-01T00:00:00.000Z', d0: 1, d1: 99, d3: 9 },
  { area: 'All US', week: '2026-12-01T00:00:00.000Z', d0: 1, d1: 31.64, d3: 6.82 },
] });
assert.equal(d.length, 1);
assert.match(d[0].properties.name, /31\.6% of area/);
assert.match(d[0].properties.info2, /^\+1\.6 points vs week of 2026-11-24/);
// edge 3: southern aurora sits on the South Pole and says S, not a negative N
const a = CHARTS.aurora.features({ rows: [{ hemisphere: 'South', peak: 16, cells50: 0, southmost: -67, forecastFor: '2026-12-10T02:47:00.000Z' }, { hemisphere: 'junk' }] });
assert.equal(a.length, 1);
assert.ok(a[0].geometry.coordinates[1] < -89);
assert.match(a[0].properties.info1, /67°S/);
// edge 4: Kp missing = "Unknown", lowest level, not NaN; the sub-solar point stays on the globe
const s = CHARTS.spacewx.features({ asof: '2026-06-21T12:00:00Z', rows: [{ what: 'Solar wind speed', now: '411 km/s' }] });
assert.match(s[0].properties.name, /Kp Unknown/);
assert.equal(s[0].properties.level, 'low');
const [lat, lon] = subSolar('2026-06-21T12:00:00Z');
assert.ok(Math.abs(lat - 23.4) < 1 && Math.abs(lon) < 2, `sub-solar at June noon UTC: ${lat},${lon}`);
assert.ok(Math.abs(subSolar('2026-01-01T23:59:00Z')[1]) <= 180);
// edge 5: every chart layer reaches the engine as a dataset of our own file (licence gate still applies: engine-layers ok())
const { entries } = engineEntries();
for (const id of Object.keys(CHARTS)) {
  const e = entries.find((x) => x.id === 'ga-' + id);
  assert.ok(e && e.kind === 'dataset' && e.source.url.endsWith(`/engine-data/${id}.geojson`), `${id}: not an engine dataset`);
}
console.log(`engine-charts: ${Object.keys(CHARTS).length} one-reading layers pass`);
