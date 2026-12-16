// Run: node --test tests/conditions/host-limits.test.mjs
// T15 / P9: each host's published limit (data/host-limits.json, read on the operator's page) spaces our requests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fetch, gapMs } from '../../ops/importers/layers.mjs';

const { hosts } = JSON.parse(readFileSync(new URL('../../data/host-limits.json', import.meta.url), 'utf8'));

test('every row names its proof: https URL, quote, perMinute number or null', () => {
  for (const [h, r] of Object.entries(hosts)) {
    assert.match(r.url, /^https:\/\//, h);
    assert.ok(r.quote?.length > 10, h);
    assert.ok(r.perMinute === null || (Number.isFinite(r.perMinute) && r.perMinute > 0), h);
  }
});

test('every listed host is still used by an importer (no stale rows)', () => {
  const dir = new URL('../../ops/importers/', import.meta.url), lib = new URL('lib/', dir);
  const src = [...readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => readFileSync(new URL(f, dir), 'utf8')), ...readdirSync(lib).filter((f) => f.endsWith('.mjs')).map((f) => readFileSync(new URL(f, lib), 'utf8'))].join('\n');
  for (const h of Object.keys(hosts)) assert.ok(src.includes('//' + h), `${h} is in host-limits.json but no importer calls it`);
});

test('scheduled calls per day stay under each published daily quota (H3: adsb.lol 500/day per IP)', async () => {
  const { PARTS } = await import('../../ops/importers/layers.mjs');
  const cron = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8').match(/cron: '\S+ (\S+) \* \* \*'/);
  assert.ok(cron, 'production.yml cron is no longer daily or "every N hours"; update this test');
  const runs = cron[1].startsWith('*/') ? 24 / +cron[1].slice(2) : cron[1].split(',').length; // 12-16: daily cron = 1 run
  assert.equal(runs, 1, 'production deploys once a day (12-16 attacker: every 3 h only burned minutes)');
  for (const [h, r] of Object.entries(hosts).filter(([, r]) => r.perDay)) {
    const perRun = Object.values(PARTS).flatMap((p) => p.urls ?? (p.url ? [p.url] : [])).filter((u) => new URL(u).host === h).length;
    assert.ok(perRun * runs <= r.perDay, `${h}: ${perRun} calls x ${runs} runs = ${perRun * runs}/day > published ${r.perDay}/day`);
  }
});

test('two requests to a limited host are spaced by its published limit; unlisted hosts are not slowed', async () => {
  const at = [], real = globalThis.fetch;
  globalThis.fetch = async () => { at.push(Date.now()); return new Response('{}'); };
  try {
    assert.equal(gapMs('api.openaq.org'), 1000);
    await Promise.all([fetch('https://api.openaq.org/v3/a'), fetch('https://api.openaq.org/v3/b')]);
    assert.ok(at[1] - at[0] >= 990, `openaq asked twice ${at[1] - at[0]} ms apart (limit 60/min)`);
    assert.equal(gapMs('example.org'), 0);
    const t = Date.now(); await fetch('https://example.org/x'); assert.ok(Date.now() - t < 500);
  } finally { globalThis.fetch = real; }
});
