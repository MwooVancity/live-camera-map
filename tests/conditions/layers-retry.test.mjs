// 12-12: deploy 48969015408 lost 6 layers to one-off "fetch failed" errors and showed them blank. A network error gets
// one more try; a refusal (HTTP 429/403) or any other error never does (politeness rule).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { run } from '../../ops/importers/layers.mjs';

test('network error: one retry and the layer is fresh; 429 and other errors: no retry', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lretry-')), calls = {};
  const body = { features: [{ geometry: { coordinates: [-106, 52] }, properties: { location_id: 'A', location_name_en: 'P', aqhi: 2, observation_datetime: new Date().toISOString() } }] };
  const get = async (p, id) => {
    calls[id] = (calls[id] || 0) + 1;
    if (id === 'aqhi') { if (calls[id] === 1) throw new Error('fetch failed'); return body; }
    if (id === 'caalerts') throw new Error('HTTP 429');
    throw new Error('HTTP 500');
  };
  try {
    const logs = [];
    await run({ get, outFile: join(dir, 'l.json'), log: (m) => logs.push(m), retryMs: 0 });
    assert.equal(calls.aqhi, 2, 'network error retried once');
    assert.equal(calls.caalerts, 1, '429 never retried');
    assert.ok(Object.entries(calls).every(([id, n]) => id === 'aqhi' || n === 1), 'no other part retried');
    assert.ok(logs.includes('layers: 1 of ' + Object.keys(calls).length + ' parts fresh') || logs.some((l) => /^layers: 1 of/.test(l)), logs.filter((l) => /parts fresh/.test(l)).join());
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// 12-17: 12 layers read a static copy frozen since 12-16 and the log still said "76 of 78 fresh".
test('a working fetch with old source data is kept but not counted fresh', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lold-')), now = new Date('2026-12-17T12:00:00Z');
  const get = async (p, id) => { if (id === 'fires') return { fetchedAt: Date.parse('2026-12-16T00:23:49Z'), rows: [{ stableId: 'A', name: 'X', acres: 5, containedPct: 50, lat: 34, lon: -118 }] }; throw new Error('HTTP 500'); };
  try {
    const logs = [];
    await run({ get, outFile: join(dir, 'l.json'), now, log: (m) => logs.push(m), retryMs: 0 });
    assert.ok(logs.some((l) => /^layers fires: source time .* older than its 24 h limit/.test(l)), logs.filter((l) => /fires/.test(l)).join(' | '));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('only old data arrived: the new rows are still written (newer than the saved copy)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'lold2-')), now = new Date('2026-12-17T12:00:00Z');
  const get = async (p, id) => { if (id === 'fires') return { fetchedAt: Date.parse('2026-12-16T00:23:49Z'), rows: [{ stableId: 'A', name: 'X', acres: 5, containedPct: 50, lat: 34, lon: -118 }] }; throw new Error('HTTP 500'); };
  try {
    const r = await run({ get, outFile: join(dir, 'l.json'), now, log: () => {}, retryMs: 0 });
    assert.notEqual(r.written, false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('every part fails: the saved file is left byte for byte', async () => {
  const { writeFileSync, readFileSync } = await import('node:fs');
  const dir = mkdtempSync(join(tmpdir(), 'lfail-')), f = join(dir, 'l.json'), saved = '{"feed":"layers","parts":{"fires":{"rows":[1]}}}\n';
  writeFileSync(f, saved);
  try {
    const r = await run({ get: async () => { throw new Error('HTTP 500'); }, outFile: f, log: () => {}, retryMs: 0 });
    assert.equal(r.written, false);
    assert.equal(readFileSync(f, 'utf8'), saved);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
