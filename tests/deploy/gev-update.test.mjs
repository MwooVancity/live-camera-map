// Run: node --test tests/deploy/gev-update.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { holdReasons } from '../../ops/deploy/gev-update-gate.mjs';
import { STUBS } from '../../ops/deploy/gev-static.vite.config.mjs';

const tree = (over = {}) => {
  const d = mkdtempSync(join(tmpdir(), 'gevu-'));
  const files = { LICENSE: 'MIT\n---\nnotes', 'DATA_SOURCES.md': '| **A** | use | CC BY | x |\n', 'package.json': '{"scripts":{"build":"x"}}', ...Object.fromEntries(Object.keys(STUBS).map((f) => [f, 'x'])), ...over };
  for (const [f, t] of Object.entries(files)) if (t !== null) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t); }
  return d;
};
const hold = (over) => holdReasons(tree(), tree(over), ['known/']).join();

test('an update with the same terms passes, with a new source row or an inventoried folder', () => {
  assert.equal(hold({}), '');
  assert.equal(hold({ LICENSE: 'MIT\n---\nother notes', 'DATA_SOURCES.md': '| **A** | use | CC BY | x |\n| **B** | use | CC0 | x |\n', 'src/data/local_data/known/a.json': '1' }), '');
  assert.equal(hold({ 'DATA_SOURCES.md': '| **A** | use | CC BY 4.0, credit the agency | x |\n' }), '', 'wording change passes (owner 12-15)');
});
test('each change of terms or of what runs at install holds the update', () => {
  assert.match(hold({ LICENSE: 'Commercial\n---\n' }), /code licence/);
  assert.match(hold({ LICENSE: null }), /code licence/);
  assert.match(hold({ 'DATA_SOURCES.md': '| **A** | use | CC BY-NC | x |\n' }), /licence turned restrictive: \*\*A/);
  assert.match(hold({ 'DATA_SOURCES.md': '| **A** | use | CC BY. Closed to new keys; ends 31 Dec 2026 | x |\n' }), /turned restrictive/);
  assert.match(hold({ 'DATA_SOURCES.md': null }), /unreadable/);
  assert.match(hold({ 'src/data/local_data/new/a.json': '1' }), /no licence row: new/);
  assert.match(hold({ [Object.keys(STUBS)[0]]: null }), /restricted file moved/);
  assert.match(hold({ 'package.json': '{"scripts":{"postinstall":"x"}}' }), /install script/);
});
test('the job that runs GEV code has no write token, and the deploy runs GEV only in the sandbox', () => {
  const y = readFileSync('.github/workflows/gev-update.yml', 'utf8'), at = y.search(/^  pin:/m), check = y.slice(y.search(/^  check:/m), at), pin = y.slice(at);
  assert.ok(at > 0);
  assert.ok(!/contents: write|secrets\./.test(check));
  assert.ok(!/git clone|npm |docker/.test(pin));
  // production no longer builds GEV (static map deleted 12-16); gev-update builds it only in the sandbox
  const p = readFileSync('.github/workflows/production.yml', 'utf8');
  assert.ok(!/npx vite build|build-static-map\.mjs gev|build-map-sandboxed/.test(p));
  assert.ok(y.includes('build-map-sandboxed.sh') && (readFileSync('ops/deploy/build-map-sandboxed.sh', 'utf8').match(/-e MAPILLARY_CLIENT_TOKEN/g) || []).length === 2);
});

// owner 12-16 rule 10: only "won't build or start" holds an engine update; the live map is the server stack, not the old static build (12-17)
test('only the real server stack holds an engine update; a static-build failure turns the run red instead', () => {
  const y = readFileSync('.github/workflows/gev-update.yml', 'utf8');
  const ok = y.slice(y.indexOf('- id: ok'), y.indexOf('run:', y.indexOf('- id: ok')));
  assert.match(ok, /steps\.server\.outcome == 'success'/);
  assert.doesNotMatch(ok, /steps\.build\.outcome/);
  assert.match(y, /steps\.build\.outcome \}\}" = success \] \|\| bad="\$bad static-build"/);
});
