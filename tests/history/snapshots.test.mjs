// Layer history must never grow past 7 days (CLAUDE.md hard rule, owner 2026-12-06).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeSnapshot, readRange, KEEP_DAYS } from '../../ops/history/snapshots.mjs';

const day = 86400000;

test('every write deletes snapshots older than 7 days and keeps the rest', () => {
  const root = mkdtempSync(join(tmpdir(), 'hist-'));
  const t0 = new Date('2026-12-01T00:00:00Z');
  for (let d = 0; d < 20; d++) writeSnapshot(root, 'quakes', { d }, { now: new Date(t0.getTime() + d * day) });
  const left = readdirSync(join(root, 'quakes'));
  assert.equal(KEEP_DAYS, 7);
  assert.equal(left.length, 8, 'today plus the 7 days before it');
});

test('a foreign file in the folder is never deleted', () => {
  const root = mkdtempSync(join(tmpdir(), 'hist-'));
  writeSnapshot(root, 'tides', {}, { now: new Date('2026-12-01T00:00:00Z') });
  writeFileSync(join(root, 'tides', 'README.txt'), 'keep');
  writeSnapshot(root, 'tides', {}, { now: new Date('2026-12-30T00:00:00Z') });
  assert.deepEqual(readdirSync(join(root, 'tides')).sort(), ['2026-12-30T00-00-00.000Z.json', 'README.txt']);
});

test('bad layer ids and keepDays are refused (no path tricks, no "keep nothing")', () => {
  const root = mkdtempSync(join(tmpdir(), 'hist-'));
  assert.throws(() => writeSnapshot(root, '../etc', {}));
  assert.throws(() => writeSnapshot(root, 'a', {}, { keepDays: 0 }));
});

test('readRange returns snapshots inside the window, oldest first', () => {
  const root = mkdtempSync(join(tmpdir(), 'hist-'));
  const t = (h) => new Date(Date.UTC(2026, 11, 6, h));
  for (const h of [1, 3, 5]) writeSnapshot(root, 'fires', { h }, { now: t(h) });
  assert.deepEqual(readRange(root, 'fires', t(2), t(6)).map((x) => x.data.h), [3, 5]);
  assert.deepEqual(readRange(root, 'missing', t(0), t(9)), []);
});
