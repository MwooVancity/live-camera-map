// Owner 12-17: "Shouldn't it only take a few minutes? It's a code change." One build, one deploy, nothing fetched.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const y = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
test('the deploy fetches no data: the engine does that for each visitor (owner 12-20, host only)', () => {
  assert.doesNotMatch(y, /importers|layers\.json|OPENAQ|EIA_KEY|NPS_API|OCM_KEY/);
});

test('production runs once a day: no rebuild-chain, no job that re-dispatches it (owner 12-17 "we can do once a day")', async () => {
  const { existsSync } = await import('node:fs');
  assert.ok(!existsSync(new URL('../../.github/workflows/rebuild-chain.yml', import.meta.url)), 'rebuild-chain.yml must stay deleted');
  assert.doesNotMatch(y, /\n  chain:|gh workflow run/, 'production must not start another run');
  assert.match(y, /cron: '\d+ \d+ \* \* \*'/, 'one daily cron');
});

test('no workflow starts production (only its own daily cron or a person); verifier caught map-freshness 12-17', async () => {
  const { readdirSync } = await import('node:fs');
  const dir = new URL('../../.github/workflows/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const w = readFileSync(new URL(f, dir), 'utf8');
    assert.doesNotMatch(w, /gh\s+workflow\s+run\s+['"]?production/, f + ': gh workflow run production');
    assert.doesNotMatch(w, /workflows\/production\.yml\/dispatches/, f + ': dispatches API');
    assert.doesNotMatch(w, /workflow_run:[\s\S]*?workflows:\s*\[?[^\]\n]*['"]?production['"]?/, f + ': workflow_run on production');
    assert.doesNotMatch(w, /repository_dispatch/, f + ': repository_dispatch');
  }
});

test('production has exactly one schedule cron and is started only by schedule or a person', () => {
  assert.equal(y.match(/cron:/g).length, 1, 'exactly one cron');
  const on = y.slice(y.indexOf('\non:'), y.indexOf('\npermissions:'));
  assert.deepEqual([...on.matchAll(/^  (\w+):/gm)].map((m) => m[1]).sort(), ['schedule', 'workflow_dispatch']);
});

test('engine-update pictures start only after the new map is up, never alongside the deploy', () => {
  const read = (f) => readFileSync(new URL(`../../.github/workflows/${f}`, import.meta.url), 'utf8');
  const gev = read('gev-update.yml'), deploy = read('server-deploy.yml');
  assert.doesNotMatch(gev, /workflow run side-by-side/);
  assert.match(gev, /workflow run server-deploy\.yml --ref main -f pictures=true/);
  assert.ok(deploy.indexOf('workflow run side-by-side.yml') > deploy.indexOf('map-smoke.mjs'));
});
