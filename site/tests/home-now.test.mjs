// 12-16 owner: Happening-now cards keep the last good value with its age; the hero still is the newest capture, dated by its file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nowCard, newestShot, ago } from '../src/lib/home-now.mjs';
const now = Date.parse('2026-12-16T12:00:00Z'), fact = (p) => `M ${p.rows[0].mag}, ${p.rows[0].place}`;
const quakes = { asof: '2026-12-16T03:00:00Z', rows: [{ mag: 5.7, place: 'Bonin Islands' }] };
test('fresh feed: value, not stale', () => {
  const c = nowCard({ quakes }, quakes, 'quakes', fact, now);
  assert.equal(c.fact, 'M 5.7, Bonin Islands'); assert.equal(c.stale, false);
});
test('feed too old (freshPart null): last good value with its age, not UNAVAILABLE', () => {
  const c = nowCard({ quakes }, null, 'quakes', fact, now);
  assert.equal(c.fact, 'M 5.7, Bonin Islands'); assert.equal(c.stale, true); assert.equal(c.age, '9 h ago');
});
test('never a value: unavailable', () => {
  assert.equal(nowCard({}, null, 'quakes', fact, now).fact, null);
  assert.equal(nowCard({ quakes: { rows: [] } }, null, 'quakes', fact, now).fact, null);
});
test('ago', () => { assert.equal(ago(5 * 6e4), '5 min ago'); assert.equal(ago(3 * 864e5), '3 d ago'); });
test('newest still wins, caption date from its name', () => {
  assert.deepEqual(newestShot(['quakes-2026-12-13.webp', 'quakes-2026-12-15.webp', 'x.png']), { src: '/globe-shots/quakes-2026-12-15.webp', date: '15 Dec 2026' });
  assert.equal(newestShot([]), null);
});
test('home page uses them, no hard-coded still', () => {
  const s = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  assert.ok(s.includes('nowCard(') && s.includes('newestShot(') && !s.includes('quakes-2026-12-13.webp'));
});
// 12-18 code review: a fresh feed with nothing listed is 'none', never UNAVAILABLE; a never-filled feed stays UNAVAILABLE
test('fresh empty feed is none, not unavailable', () => {
  const fresh = { asof: '2026-12-18T00:00:00Z', rows: [] };
  const c = nowCard({ cyclones: fresh }, fresh, 'cyclones', () => 'x', Date.parse('2026-12-18T01:00:00Z'));
  assert.equal(c.fact, null); assert.equal(c.none, true); assert.equal(c.time, fresh.asof);
  assert.equal(nowCard({}, null, 'cyclones', () => 'x').none, undefined, 'never a value: still unavailable');
});
