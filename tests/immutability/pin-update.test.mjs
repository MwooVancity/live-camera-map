// Run: node --test tests/immutability/pin-update.test.mjs   (GEV_DIR=<candidate checkout> to test a new upstream pin)
// Hard rule R10 (ChatGPT P13): our build-time additions must still fit the engine before the pin moves.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { addOurLayers, STUBS } from '../../ops/deploy/gev-static.vite.config.mjs';

const GEV = process.env.GEV_DIR || 'gev';
const catalog = join(GEV, 'src/library/catalog.js');
const ours = JSON.parse(readFileSync('ops/deploy/engine-entries.json', 'utf8'));

test('our entries are injected and the engine list is kept', () => {
  const code = readFileSync(catalog, 'utf8');
  const out = addOurLayers().transform(code, catalog.replace(/\\/g, '/'));
  assert.ok(out.includes('[...LIBRARY_MANIFESTS, ...'), 'engine manifests dropped');
  assert.ok(out.includes('[...ledgerRows, ...'), 'engine ledger dropped');
  for (const e of ours.entries.slice(0, 3)) assert.ok(out.includes(JSON.stringify(e.id)), `entry ${e.id} missing`);
});

test('no share token or id collides with the engine ledger', () => {
  const eng = JSON.parse(readFileSync(join(GEV, 'src/library/ledger.json'), 'utf8'));
  const toks = new Set(eng.map((r) => r[1])), ids = new Set(eng.map((r) => r[0]));
  for (const [id, tok] of ours.ledger) { assert.ok(!toks.has(tok), `token ${tok} (${id}) taken by engine`); assert.ok(!ids.has(id), `id ${id} taken by engine`); }
});

test('restricted-data stubs still point at real engine files', () => {
  for (const f of Object.keys(STUBS)) assert.ok(existsSync(join(GEV, f)), `stubbed file moved: ${f}`);
});

test('the checked-out engine is the pinned commit, unchanged', { skip: !!process.env.GEV_DIR }, () => {
  const pin = readFileSync('ops/upstream-base.txt', 'utf8').split(/\s/)[0];
  assert.equal(execFileSync('git', ['-C', GEV, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), pin);
  assert.equal(execFileSync('git', ['-C', GEV, 'status', '--porcelain'], { encoding: 'utf8' }).trim(), '', 'engine checkout has edits');
});
