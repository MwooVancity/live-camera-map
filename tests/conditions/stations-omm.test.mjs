// 12-17: the engine API serves CelesTrak OMM JSON for stations; the old text-only reader got 0 rows and kept stale ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTS } from '../../ops/importers/layers.mjs';

const ISS = { OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', EPOCH: '2026-12-16T20:51:56.045088', MEAN_MOTION: 15.49902583, ECCENTRICITY: 0.00070561, INCLINATION: 51.6312, RA_OF_ASC_NODE: 115.9453, ARG_OF_PERICENTER: 136.8403, MEAN_ANOMALY: 223.314, EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: 25544, ELEMENT_SET_NO: 999, REV_AT_EPOCH: 60007, BSTAR: 0.00010688616, MEAN_MOTION_DOT: 5.63e-5, MEAN_MOTION_DDOT: 0 };

test('stations: OMM JSON from the engine API gives rows, with the ISS orbit kept for the pass finder', () => {
  const r = PARTS.stations.read(JSON.stringify([ISS, { ...ISS, OBJECT_NAME: 'POISK', NORAD_CAT_ID: 36086 }]));
  assert.equal(r.rows.length, 2);
  assert.equal(r.rows[0].name, 'ISS (ZARYA)');
  assert.equal(r.rows[0].tilt, 51.6312);
  assert.equal(r.rows[0].minutes, 93);
  assert.equal(r.asof, '2026-12-16T20:51:56.045Z');
  assert.equal(JSON.parse(r.rows[0].omm).NORAD_CAT_ID, 25544);
  assert.equal(r.rows[1].omm, undefined);
});
