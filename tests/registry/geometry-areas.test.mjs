// Hard rule R4b (ops/harness/hard-rules.json), part 1: warning importers keep their area outlines.
// Feeds a DWD-style warning through the real importer reader and checks rings survive; MultiPolygon stays several areas.
import assert from 'node:assert/strict';
import { PARTS, outerRings } from '../../ops/importers/layers.mjs';

assert.deepEqual(outerRings({ type: 'MultiPolygon', coordinates: [[[[0, 0], [1, 0], [1, 1], [0, 0]]], [[[5, 5], [6, 5], [6, 6], [5, 5]]]] }),
  [[0, 0, 1, 0, 1, 1, 0, 0], [5, 5, 6, 5, 6, 6, 5, 5]], 'two areas, each closed once');
const big = Array.from({ length: 500 }, (_, i) => [Math.cos(i / 80), Math.sin(i / 80)]); big.push(big[0]);
assert.ok(outerRings({ type: 'Polygon', coordinates: [big] })[0].length / 2 <= 82, 'outlines are thinned to about 80 points');

const sq = { type: 'Polygon', coordinates: [[[7, 50], [8, 50], [8, 51], [7, 51], [7, 50]]] };
const out = PARTS.dwdwarn.read({ features: [{ geometry: sq, properties: { EVENT: 'FROST', HEADLINE: 'h', AREADESC: 'a', SEVERITY: 'Minor', EXPIRES: '2026-12-12T00:00:00Z' } }] });
assert.equal(out.rows[0].rings?.length, 1, 'DWD warning must keep its outline (was reduced to a centre point)');
console.log('geometry-areas: DWD warnings keep outlines. Still open in R4b: alerts, floodeng, jmawarn, wmowarn outlines; photos in engine cards.');
