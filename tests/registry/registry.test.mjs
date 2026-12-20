// The saved camera list that feeds the globe's camera layer: every row usable, every source and region known, and the licence gate bites.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countryOf, ENGINE_PACK_IDS } from '../../ops/importers/lib/registry.mjs';
import { buildRows } from '../../ops/exports/camera-exports.mjs';

const j = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8'));
const cams = j('data/camera-registry/cameras.json'), sources = j('data/camera-registry/sources.json'), perms = j('data/source-permissions.json').sources;

test('every camera has an id of its source, a place on Earth, a web link, a known region and a source row; no id twice', () => {
  const known = new Set(sources.map((s) => s.id));
  assert.ok(cams.length > 20000, String(cams.length));
  assert.equal(new Set(cams.map((c) => c.id)).size, cams.length);
  for (const c of cams) assert.ok(c.id.startsWith(c.sourceId + '-') && Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180 && (c.lat || c.lon) && /^https?:\/\//.test(c.officialUrl) && countryOf(c.regionSlug) && known.has(c.sourceId), JSON.stringify(c));
  assert.ok(ENGINE_PACK_IDS.filter((id) => known.has(id)).length >= 10, 'pack ids no longer match the source rows');
  assert.equal(countryOf('nowhere'), null);
});

test('licence gate: a source with no licence, no credit or a closed row gives no camera; an open one does', () => {
  const cam = cams.find((c) => c.sourceId === 'hongkong-traffic'), src = sources.find((s) => s.id === cam.sourceId);
  const n = (s, p = perms) => buildRows([cam], [s], p).rows.length;
  assert.equal(n(src), 1);
  assert.equal(n({ ...src, license: 'unverified' }), 0);
  assert.equal(n({ ...src, attribution: '' }), 0);
  assert.equal(n(src, perms.map((p) => (p.id === 'hongkong-traffic-cameras' ? { ...p, mustNotShip: true } : p))), 0);
  assert.equal(n(src, []), 0);
});
