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

test('flights says why the whole world shows few planes (owner 12-14)', async () => {
  const { layerOf } = await import('../src/lib/layers.mjs');
  assert.match(layerOf('?layer=flights').limit, /OpenSky.*licence.*Zoom in/);
});
