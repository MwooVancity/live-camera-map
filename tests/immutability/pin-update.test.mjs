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

test('the military source is left out: the engine still has that one line, and still reads null as "not configured"', async () => {
  const { leaveOutMilitary, SOURCES_FILE, MILITARY_LINE } = await import('../../ops/deploy/gev-static.vite.config.mjs'), { readFileSync } = await import('node:fs');
  const src = readFileSync(join(GEV, SOURCES_FILE), 'utf8'), out = leaveOutMilitary().transform(src, 'C:\\x' + SOURCES_FILE.replaceAll('/', '\\') + '?v=1');
  assert.equal(src.split(MILITARY_LINE).length, 2, 'the line moved: Military Flights fails in red again for every visitor');
  assert.equal(out.code, src.replace(MILITARY_LINE, 'military: null,'));
  assert.equal(leaveOutMilitary().transform(src, '/src/other.js'), null);
  const { resolveCatalogSources } = await import((await import('node:url')).pathToFileURL((await import('node:path')).resolve(GEV, 'src/app/sourceComposition.js')).href);
  assert.equal(resolveCatalogSources({ military: null }).isConfigured('military'), false);
});
test('the build really uses both changes', () => {
  const cfg = readFileSync(new URL('../../ops/deploy/gev-static.vite.config.mjs', import.meta.url), 'utf8');
  assert.match(cfg, /plugins: \[stubRestricted\(\), leaveOutMilitary\(\), /);
});
