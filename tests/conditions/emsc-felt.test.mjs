// 12-14: EMSC felt reports were hidden on every page because the list was dated by its newest quake (26 h old on a quiet day)
// while the list itself (past 7 days, growing counts) was current. Edge cases: quiet day, empty feed, rows older than 7 days.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emscRows } from '../../ops/importers/layers.mjs';
import { freshPart } from '../../site/src/lib/layer-pages.mjs';
const now = new Date('2026-12-15T00:00:00Z');
const ev = (h, n) => ({ ev_id: n, ev_mag_value: 3, ev_region: 'X', ev_event_time: new Date(now - h * 36e5).toISOString().replace('Z', ' UTC'), ev_nbtestimonies: 20, ev_latitude: 1, ev_longitude: 2 });
test('a quiet day (newest quake 26 h old) still shows the current 7-day list', () => {
  const r = emscRows([ev(26, 1), ev(50, 2)], now);
  const p = freshPart({ emscfelt: { ...r, fetchedAt: now.toISOString() } }, 'emscfelt', now);
  assert.ok(p && p.rows.length === 2);
});
test('rows older than 7 days are dropped; an old fetch still hides the layer', () => {
  assert.equal(emscRows([ev(24 * 8, 1)], now).rows.length, 0);
  const r = emscRows([ev(2, 1)], now);
  assert.equal(freshPart({ emscfelt: { ...r, fetchedAt: new Date(now - 30 * 36e5).toISOString() } }, 'emscfelt', now), null);
});
