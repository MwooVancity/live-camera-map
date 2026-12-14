// 12-14 reviewer: cards said "Observed 1 hours ago" (aqhi 89, snowdepth 15, jmawarn 14).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ago } from '../src/lib/layer-pages.mjs';

test('one hour reads "1 hour ago", more read "hours"', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  assert.equal(ago('2026-12-14T11:00:00Z', now), '1 hour ago');
  assert.equal(ago('2026-12-14T09:00:00Z', now), '3 hours ago');
  assert.equal(ago('2026-12-14T11:50:00Z', now), 'Under an hour ago');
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
