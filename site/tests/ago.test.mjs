// 12-14 reviewer: cards said "Observed 1 hours ago" (aqhi 89, snowdepth 15, jmawarn 14).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ago } from '../src/lib/layer-pages.mjs';

test('engine age words (gev/src/ui/contextTime.js:10-17); bad or missing time says so', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  assert.equal(ago('2026-12-14T11:00:00Z', now), '1 h ago');
  assert.equal(ago('2026-12-14T09:00:00Z', now), '3 h ago');
  assert.equal(ago('2026-12-14T11:50:00Z', now), '10 min ago');
  assert.equal(ago('2026-12-14T11:59:30Z', now), '30 s ago');
  assert.equal(ago('2026-12-10T12:00:00Z', now), '4 d ago');
  assert.equal(ago('bad', now), 'Time unknown');
  assert.equal(ago(null, now), 'Time unknown');
});

test('flights no longer claims the world view is empty once OpenSky is on (owner 12-14)', async () => {
  const { layerOf } = await import('../src/lib/layers.mjs');
  assert.equal(layerOf('?layer=flights').limit, null);
});

test('slow data past its age limit stays shown (marked stale); live warnings do not (owner 12-14)', async () => {
  const { freshPart } = await import('../src/lib/layer-pages.mjs');
  const now = Date.parse('2026-12-14T12:00:00Z');
  const parts = { nukeout: { asof: '2026-12-05T00:00:00Z', rows: [{}] }, dwdwarn: { asof: '2026-12-13T00:00:00Z', rows: [{}] }, travel: { asof: '2026-10-01T00:00:00Z', rows: [{}] } };
  assert.equal(freshPart(parts, 'nukeout', now)?.stale, true, '9-day-old EIA report is shown, dated');
  assert.equal(freshPart(parts, 'dwdwarn', now), null, 'a day-old weather warning is not shown as current');
  assert.equal(freshPart(parts, 'travel', now), null, 'over 30 days: hidden');
});

// 12-14 build speed: the 41 MB layer file and 9 MB health file are parsed once per file version, not once per page.
import { loadLayers as loadLayersOnce } from '../src/lib/layer-pages.mjs';
import { writeFileSync as wfs, mkdtempSync, utimesSync } from 'node:fs';
import { join as pjoin } from 'node:path';
import { tmpdir } from 'node:os';
test('loadLayers parses a file once, and again after it changes', () => {
  const f = pjoin(mkdtempSync(pjoin(tmpdir(), 'll-')), 'layers.json');
  wfs(f, JSON.stringify({ parts: { a: { rows: [] } } }));
  const first = loadLayersOnce(f);
  assert.equal(loadLayersOnce(f), first, 'second call reuses the parsed object');
  wfs(f, JSON.stringify({ parts: { b: { rows: [] } } })); utimesSync(f, new Date(), new Date(Date.now() + 5000));
  assert.ok(loadLayersOnce(f).b, 'a changed file is read again');
});

// 12-14 card wording (reviewer): coral heat stress rounded; rivers without a NOAA flood stage say so; numeric port region codes hidden.
import { GLOBE as G2 } from '../src/lib/layer-pages.mjs';
test('card wording: rounded coral, flood stage, port region', () => {
  assert.match(G2.coral.item({ lat: 0, lon: 0, level: 0, name: 'Reef', dhw: 4.969, anom: null, sst: null })[4][0], /Heat stress 5\.0 degree/);
  assert.match(G2.rivflood.item({ lat: 0, lon: 0, status: 'minor', obs: 3, flood: null, at: null }, [], new Date())[4][1], /No flood stage set by NOAA/);
  assert.equal(G2.ports.item({ lat: 0, lon: 0, name: 'P', region: '48350' }, [])[4][0], 'Region not given');
});
