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
// Q1/S14 (owner 12-12): the engine is the only globe. No second renderer file, and no built layer page draws the dot globe.
// LayerGlobe.astro came back (8f4e7b3) as a still + a button that iframes the engine: allowed. A renderer of our own is not.
test('no second globe renderer on layer pages', () => {
  const f = new URL('site/src/components/LayerGlobe.astro', root);
  if (!existsSync(f)) return;
  const src = readFileSync(f, 'utf8');
  assert.doesNotMatch(src, /lg-earth|three|globe\.gl|cesium|maplibre|drawArrays|getContext\(['"]2d/i, 'LayerGlobe draws its own globe');
  assert.match(src, /createElement\('iframe'\)/, 'LayerGlobe must embed the engine, not draw');
});
test('no built layer page draws the dot globe (lg-earth)', { skip: !existsSync(new URL('site/dist/layers', root)) && 'site not built' }, () => {
  const bad = readdirSync(new URL('site/dist/layers', root), { recursive: true }).filter((f) => f.endsWith('.html'))
    .filter((f) => readFileSync(new URL('site/dist/layers/' + f.replaceAll('\\', '/'), root), 'utf8').includes('lg-earth'));
  assert.deepEqual(bad, []);
});
test('every pinned engine source file has a parity row', { skip: !existsSync(new URL('gev/src', root)) && 'engine checkout not linked' }, () => {
  const r = spawnSync(process.execPath, ['ops/audit/gev-file-coverage.mjs', '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
