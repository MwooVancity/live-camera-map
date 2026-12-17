// Owner 12-17: "Shouldn't it only take a few minutes? It's a code change." A hand-started production deploy reuses the
// last deploy's feeds and camera health; only the daily schedule (or refresh=true) fetches again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const y = readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const stepIf = (name) => { const i = y.indexOf(`- name: ${name}`); assert.ok(i > 0, name); return y.slice(i, y.indexOf('\n      - ', i + 1)); };

test('feed refresh, 15-minute feeds and scoreboard run only on schedule or refresh=true', () => {
  for (const n of ['Refresh feeds and camera lists', 'Refresh the 15-minute feeds', 'Scoreboard from this deploy']) assert.match(stepIf(n), /if: github\.event_name == 'schedule' \|\| inputs\.refresh/, n);
  assert.match(y, /refresh: \{[^}]*type: boolean, default: false/);
});

test('camera health is reused on a hand-started deploy whatever its age', () => {
  const h = stepIf('Camera health check');
  assert.match(h, /inputs\.refresh \}\}" != "true" \] && \[ -s previous-health\.json \]/);
  assert.doesNotMatch(h, /"\$age" -lt 720/);
});
