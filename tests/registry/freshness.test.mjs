// Hard rule R6 (ops/harness/hard-rules.json): never show stale data as current; one clock per build.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { freshPart, MAX_AGE_H, BUILD_NOW } from '../../site/src/lib/layer-pages.mjs';

const root = new URL('../../', import.meta.url);
const now = new Date('2026-12-10T12:00:00Z');
const id = Object.keys(MAX_AGE_H).find((k) => MAX_AGE_H[k] === 24);
// 1. a fresh fetch of an old record is still old: the source's own time wins over the fetch time
{ const r = freshPart({ [id]: { rows: [{}], asof: '2026-12-02T00:00:00Z', fetchedAt: now.toISOString() } }, id, now); assert.ok(r === null || r.stale === true, 'old asof + new fetch must be hidden or marked stale (12-14: slow data stays, dated)'); }
assert.ok(freshPart({ [id]: { rows: [{}], asof: '2026-12-10T06:00:00Z' } }, id, now), 'a 6 h old record must be fresh');
// 2. a time in the future is not "fresh"
assert.equal(freshPart({ [id]: { rows: [{}], asof: '2026-12-11T12:00:00Z' } }, id, now), null, 'future time must not count as fresh');
// 3. one clock: no freshness code may fall back to its own new Date() (12-10 orphan page)
for (const f of ['site/src/lib/layer-pages.mjs', 'site/src/lib/layer-single.mjs', 'site/src/pages/engine-data/[id].geojson.js'])
  assert.ok(!/now = new Date\(\)/.test(readFileSync(new URL(f, root), 'utf8')), `${f}: use BUILD_NOW, not a new clock`);
assert.ok(BUILD_NOW instanceof Date);
// report (not fail): layers hidden as stale in the stored data, so nobody has to ask which ones
const parts = JSON.parse(readFileSync(new URL('data/conditions/layers.json', root), 'utf8')).parts || {};
const stale = Object.keys(parts).filter((k) => MAX_AGE_H[k] !== null && MAX_AGE_H[k] !== undefined && !freshPart(parts, k));
console.log(`freshness: ok; stale in stored data now: ${stale.join(' ') || 'none'}`);
