// Q14: data/gev-parity.json must describe the PINNED engine (ops/upstream-base.txt), be complete, and have no unreviewed rows.
// Fails if: the engine pin moves without regenerating (off-pin), complete flips back to false, a row is left unreviewed,
// or a pinned engine source file has no row (re-run: node ops/audit/gev-file-coverage.mjs --add).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const root = new URL('../../', import.meta.url);
const d = JSON.parse(readFileSync(new URL('data/gev-parity.json', root), 'utf8'));
const pin = readFileSync(new URL('ops/upstream-base.txt', root), 'utf8').split(/\s/)[0];

test('gev-parity is generated against the pinned engine', () => assert.equal(d.pin, pin));
test('gev-parity is complete with no unreviewed rows', () => {
  assert.equal(d.complete, true);
  assert.deepEqual(d.rows.filter((r) => !['in-map', 'in-site', 'gap', 'excluded'].includes(r.status)).map((r) => r.key), []);
});
// Q1: until owner approves SPEC S14, the second renderer stays but must say it is a limited preview, not the engine.
test('layer-page globe is labelled a limited preview', () => {
  assert.match(readFileSync(new URL('site/src/components/LayerGlobe.astro', root), 'utf8'), /<b>Limited preview:<\/b>/);
});
// M11: every BUILT page that draws the dot globe (lg-earth) shows the label; fails on a stale or copied unlabelled globe.
test('every built page with the dot globe shows the limited-preview label', { skip: !existsSync(new URL('site/dist/layers', root)) && 'site not built' }, () => {
  const bad = readdirSync(new URL('site/dist/layers', root), { recursive: true }).filter((f) => f.endsWith('.html'))
    .map((f) => [f, readFileSync(new URL('site/dist/layers/' + f.replaceAll('\\', '/'), root), 'utf8')])
    .filter(([, h]) => h.includes('lg-earth') && !h.includes('Limited preview:')).map(([f]) => f);
  assert.deepEqual(bad, []);
});
test('every pinned engine source file has a parity row', { skip: !existsSync(new URL('gev/src', root)) && 'engine checkout not linked' }, () => {
  const r = spawnSync(process.execPath, ['ops/audit/gev-file-coverage.mjs', '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
