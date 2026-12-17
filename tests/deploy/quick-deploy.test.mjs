// Owner 12-17: "Shouldn't it only take a few minutes? It's a code change." A hand-started production deploy reuses the
// last deploy's feeds and camera health; only the daily schedule (or refresh=true) fetches again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const y = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const stepIf = (name) => { const i = y.indexOf(`- name: ${name}`); assert.ok(i > 0, name); return y.slice(i, y.indexOf('\n      - ', i + 1)); };

test('feeds are always refreshed (12-17: a reused saved copy shipped 7-day-old quakes live); only camera health is reused on hand deploys', () => {
  for (const n of ['Refresh feeds and camera lists', 'Refresh the 15-minute feeds']) assert.doesNotMatch(stepIf(n), /if: github\.event_name == 'schedule'/, n);
  assert.match(y, /refresh: \{[^}]*type: boolean, default: false/);
});

test('a hand-started deploy reuses the live /scoreboard.json instead of dropping it (Musk audit 12-17)', () => {
  const sc = stepIf('Scoreboard from this deploy');
  assert.doesNotMatch(sc, /\n        if:/, 'the step must run on every deploy');
  assert.match(sc, /"\$GITHUB_EVENT_NAME" = schedule \] \|\| \[ "\$\{\{ inputs\.refresh \}\}" = true \]/);
  assert.match(sc, /node ops\/reports\/scoreboard\.mjs/);
  assert.match(sc, /curl --fail[^\n]*-o site\/public\/scoreboard\.json "\$PUBLIC_SITE_URL\/scoreboard\.json"/);
});

test('camera health is reused on a hand-started deploy whatever its age', () => {
  const h = stepIf('Camera health check');
  assert.match(h, /inputs\.refresh \}\}" != "true" \] && \[ -s previous-health\.json \]/);
  assert.doesNotMatch(h, /"\$age" -lt 720/);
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
