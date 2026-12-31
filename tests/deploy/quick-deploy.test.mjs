// Owner 12-17: "Shouldn't it only take a few minutes? It's a code change." One build, one deploy, nothing fetched.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const y = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
test('the deploy fetches no data: the engine does that for each visitor (owner 12-20, host only)', () => {
  assert.doesNotMatch(y, /importers|layers\.json|OPENAQ|EIA_KEY|NPS_API|OCM_KEY/);
});

test('production and server-deploy restore no cache: their jobs hold the Cloudflare token (zizmor cache-poisoning, 12-30)', () => {
  const server = readFileSync(new URL('../../.github/workflows/server-deploy.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  for (const w of [y, server]) assert.doesNotMatch(w, /actions\/cache|^\s+(package-manager-)?cache: (?!false)/m);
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
  const deploy = read('server-deploy.yml');
  assert.ok(deploy.indexOf('workflow run side-by-side.yml') > deploy.indexOf('map-smoke.mjs'));
});

test('server-deploy pictures: the input exists, gates the every-layer checks, and only the pictures job may start workflows', () => {
  const d = readFileSync(new URL('../../.github/workflows/server-deploy.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.match(d, /\n  workflow_dispatch:\n    inputs:\n      pictures:\n(        .*\n)*?        type: boolean\n/);
  for (const name of ['Live gap check', 'Visitor journey check']) {
    assert.match(d, new RegExp(`- name: ${name}.*\\n        if: inputs\\.pictures && `), name);
  }
  const [deploy, pictures] = d.split('\n  pictures:\n');
  assert.doesNotMatch(deploy, /actions: write|gh workflow run/);
  assert.match(deploy, /answered: \$\{\{ steps\.smoke\.outcome == 'success' \}\}/);
  assert.match(deploy, /id: smoke\n(        .*\n|          .*\n)*?.*map-smoke\.mjs/);
  assert.match(pictures, /needs: deploy\n/);
  assert.match(pictures, /if: \$\{\{ !cancelled\(\) && inputs\.pictures && needs\.deploy\.outputs\.answered == 'true' \}\}/);
  assert.match(pictures, /permissions:\n      actions: write\n/);
  assert.match(pictures, /gh workflow run side-by-side\.yml/);
});
