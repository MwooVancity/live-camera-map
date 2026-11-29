import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { buildDoc, run, TFL_ID } from '../../ops/importers/tfl-roads.mjs';
const now = new Date('2026-11-29T13:00:00Z');
const row = (o = {}) => ({ id: 'T1', point: '[-0.31411,51.511686]', severity: 'Serious', category: 'Works', comments: ' Signals  in place ', currentUpdate: 'Flowing', lastModifiedTime: '2026-11-29T12:00:00Z', startDateTime: '2026-11-28T11:05:00Z', endDateTime: '2026-11-30T16:00:00Z', location: 'A4020', status: 'Active', hasClosures: false, ...o });
test('an active row is kept with lat and lon the right way round', () => { const [i] = buildDoc([row()], now).items; assert.equal(i.lat, 51.511686); assert.equal(i.lon, -0.31411); assert.equal(i.text, 'Signals in place'); });
test('ended, not started, inactive, outside London, broken point, unknown severity, no text: dropped', () => {
  for (const o of [{ endDateTime: '2026-11-29T12:59:00Z' }, { startDateTime: '2026-11-30T00:00:00Z' }, { startDateTime: 'x' }, { status: 'Closed' }, { point: '[51.5,-0.3]' }, { point: 'x' }, { point: 'null' }, { severity: 'Odd' }, { comments: '' }]) assert.equal(buildDoc([row(), row(o)], now).items.length, 1, JSON.stringify(o));
});
test('not a list, or a list with no usable row, is refused; an empty list is a true zero', () => { assert.throws(() => buildDoc({}, now)); assert.throws(() => buildDoc([row({ point: 'x' })], now), /shape/); assert.equal(buildDoc([], now).items.length, 0); });
test('failed fetch keeps the old file; closed licence never fetches; the licence row is enabled', async () => {
  const f = join(mkdtempSync(join(tmpdir(), 'tfl-')), 'a.json'); writeFileSync(f, '{"items":[1]}');
  const perms = JSON.parse(readFileSync(new URL('../../data/source-permissions.json', import.meta.url), 'utf8')).sources;
  assert.ok(perms.find((s) => s.id === TFL_ID)?.enabled);
  assert.equal((await run({ fetcher: async () => { throw new Error('502'); }, outFile: f, perms, log: () => {} })).written, false); assert.equal(readFileSync(f, 'utf8'), '{"items":[1]}');
  let hit = false; await run({ fetcher: async () => { hit = true; }, outFile: f, perms: [], log: () => {} }); assert.equal(hit, false);
});
