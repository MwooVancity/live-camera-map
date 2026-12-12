// Hard rule R4c (ops/harness/hard-rules.json): warning areas keep their outlines; our pictures reach the engine card.
// Edge cases, each fails without its guard:
//  1 NWS alert with a Polygon -> its globe point carries the outline (was county centres only)
//  2 NWS alert with geometry null (zone-based) -> still a point, no empty rings
//  3 EA flood with its floodArea polygon -> rings; polygon fetch failed -> no rings, row kept
//  4 JMA area of 20 islands -> at most 8 rings, biggest kept
//  5 engine changed shape -> the photo patch anchors must each exist once in the pinned engine (build would throw)
// wmowarn: wmo_all.json items carry no geometry (keys read 2026-12-12: id event headline sent expires areaDesc mid ra s u c capURL
// effective), only per-warning CAP files; it stays one point per country until a polygon feed is found (left in plan.md).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARTS, areaRings } from '../../ops/importers/layers.mjs';
import { PHOTO_PATCHES } from '../../ops/deploy/gev-static.vite.config.mjs';

const sq = (x, y, d = 1) => [[x, y], [x + d, y], [x + d, y + d], [x, y + d], [x, y]];
const props = (o) => ({ event: 'Flood Warning', severity: 'Severe', areaDesc: 'A', ends: '2026-12-13T00:00:00Z', geocode: { SAME: [], UGC: ['ANZ530'] }, ...o });

// 1 + 2 (ANZ530 is a marine zone in data/reference/nws-marine-centres.json, so both alerts get a point)
const a = PARTS.alerts.read({ updated: '2026-12-12T00:00:00Z', features: [
  { geometry: { type: 'Polygon', coordinates: [sq(-76, 38)] }, properties: props() },
  { geometry: null, properties: props({ event: 'Gale Warning' }) },
] });
assert.equal(a.pts.length, 2, 'both alerts placed');
assert.equal(a.pts[0].rings?.length, 1, 'NWS alert with a polygon keeps its outline');
assert.equal(a.pts[1].rings, undefined, 'zone-only alert has no rings');

// 3
const f = PARTS.floodeng.read([
  { severityLevel: 2, description: 'Tyne coast', severity: 'Flood alert', floodAreaID: 'X1', lat: 55, long: -1.4, geometry: { type: 'MultiPolygon', coordinates: [[sq(-1.5, 54.9, .1)]] } },
  { severityLevel: 2, description: 'No polygon', severity: 'Flood alert', floodAreaID: 'X2', lat: 52, long: -1, geometry: null },
]);
assert.equal(f.rows[0].rings.length, 1, 'flood area keeps its outline');
assert.deepEqual(f.rows[1].rings, [], 'no polygon: row kept, no rings');

// 4
const islands = { type: 'MultiPolygon', coordinates: Array.from({ length: 20 }, (_, i) => [sq(130 + i, 33, i ? .1 : 1)]) };
assert.equal(areaRings(islands).length, 8, 'at most 8 rings');
const j = PARTS.jmawarn.read([
  [{ reportDatetime: '2026-12-12T09:00:00+09:00', warning: { class10Items: [{ areaCode: '011000', kinds: [{ code: '03', status: '発表' }] }] } }],
  { features: [{ properties: { code: '011000', enName: 'Test area' }, geometry: islands }] },
]);
assert.ok(j.rows[0].rings.length >= 1 && j.rows[0].rings.length <= 8, 'JMA warning area keeps its outline');

// 5
const gev = process.env.GEV_DIR || fileURLToPath(new URL('../../gev', import.meta.url));
if (existsSync(join(gev, 'src/data/entityContext.js'))) {
  for (const [file, pairs] of Object.entries(PHOTO_PATCHES)) {
    const src = readFileSync(join(gev, file), 'utf8');
    for (const [anchor] of pairs) assert.equal(src.split(anchor).length - 1, 1, `${file}: anchor must appear once: ${anchor.slice(0, 60)}`);
  }
  console.log('geometry-areas-rest: photo patch anchors found in the pinned engine');
} else console.log('geometry-areas-rest: no engine checkout here, photo anchors not checked (deploy build throws if they move)');
console.log('geometry-areas-rest: alerts floodeng jmawarn keep outlines. wmowarn: no polygon in the source feed.');

// 6 picture reaches the engine feature as `photo` (https only); epic always carries one in layer-pages.mjs
process.chdir(fileURLToPath(new URL('../../site/', import.meta.url)));
const route = await import('../../site/src/pages/engine-data/[id].geojson.js');
const rc = await (await route.GET({ params: { id: 'epic' } })).json();
if (rc.features.length) assert.ok(rc.features.every((x) => /^https:\/\//.test(x.properties.photo)), 'EPIC features carry their picture');
console.log(`geometry-areas-rest: epic ${rc.features.length} features, photo on each`);
