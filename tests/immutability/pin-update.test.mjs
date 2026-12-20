// Run: node --test tests/immutability/pin-update.test.mjs   (GEV_DIR=<candidate checkout> to test a new upstream pin)
// Hard rule R10 (ChatGPT P13): our build-time additions must still fit the engine before the pin moves.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { STUBS } from '../../ops/deploy/gev-static.vite.config.mjs';

const GEV = process.env.GEV_DIR || 'gev';

test('restricted-data stubs still point at real engine files', () => {
  for (const f of Object.keys(STUBS)) assert.ok(existsSync(join(GEV, f)), `stubbed file moved: ${f}`);
});

test('the checked-out engine is the pinned commit, unchanged', { skip: !!process.env.GEV_DIR }, () => {
  const pin = readFileSync('ops/upstream-base.txt', 'utf8').split(/\s/)[0];
  assert.equal(execFileSync('git', ['-C', GEV, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), pin);
  assert.equal(execFileSync('git', ['-C', GEV, 'status', '--porcelain'], { encoding: 'utf8' }).trim(), '', 'engine checkout has edits');
});
