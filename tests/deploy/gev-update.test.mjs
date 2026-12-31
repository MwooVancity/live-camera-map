// Run: node --test tests/deploy/gev-update.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync as makeTemp, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { holdReasons } from '../../ops/deploy/gev-update-gate.mjs';
// every folder goes when the run ends: 18,640 of them had piled up by 12-31
const mkdtempSync = (at) => { const d = makeTemp(at); process.on('exit', () => rmSync(d, { recursive: true, force: true })); return d; };
process.setMaxListeners(0);

const tree = (over = {}) => {
  const d = mkdtempSync(join(tmpdir(), 'gevu-'));
  const files = { LICENSE: 'MIT\n---\nnotes', 'DATA_SOURCES.md': '| **A** | use | CC BY | x |\n', 'package.json': '{"scripts":{"build":"x"}}', ...over };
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
  assert.match(hold({ 'package.json': '{"scripts":{"postinstall":"x"}}' }), /install script/);
});

// Mike 12-30: an engine update reaches visitors only after Claude has used it on the map. This workflow runs unknown engine code, so it holds nothing.
test('gev-update only reports: no write right, no secret, no push, no workflow start', () => {
  const y = readFileSync('.github/workflows/gev-update.yml', 'utf8').replaceAll('\r\n', '\n').replace(/^\s*#.*$/gm, '');
  assert.deepEqual(y.match(/^ *permissions:.*(\n +[\w-]+: (read|write|none).*)*/gm), ['permissions:\n  contents: read']);
  assert.match(y, /persist-credentials: false/);
  assert.doesNotMatch(y, /secrets\.|github\.token|GITHUB_TOKEN|GH_TOKEN|git (push|commit)|gh (workflow|api)|\/dispatches|\bssh\b|wrangler/);
  assert.deepEqual([...y.slice(y.indexOf('\njobs:')).matchAll(/^  ([\w-]+):$/gm)].map((m) => m[1]), ['check']);
});
test('the gev-update report names each fault and goes red; all well is green', () => {
  const y = readFileSync('.github/workflows/gev-update.yml', 'utf8').replaceAll('\r\n', '\n');
  const step = y.slice(y.indexOf('      - name: Report'));
  for (const [v, id] of [['TERMS', 'terms'], ['TESTS', 'tests'], ['SERVER', 'server']]) assert.ok(step.includes(`${v}: \${{ steps.${id}.outcome }}`), v);
  assert.doesNotMatch(step, /continue-on-error/);
  assert.deepEqual(step.match(/^ *if:.*$/gm), ['        if: ${{ !cancelled() && steps.pick.outputs.new }}'], 'the report runs after any failed check');
  const script = step.slice(step.indexOf('run: |\n') + 7).replace(/^ {10}/gm, '');
  const report = (over = {}, days = 6, leak = '') => {
    const temp = mkdtempSync(join(tmpdir(), 'gevr-'));
    writeFileSync(join(temp, 'brand-leak.txt'), leak);
    // git stands in for the age of the pinned engine
    const r = spawnSync('bash', ['-e'], { input: `git() { echo ${Math.floor(Date.now() / 1000) - days * 86400}; }\n${script}`, encoding: 'utf8', env: { ...process.env, RUNNER_TEMP: temp.replaceAll('\\', '/'), GITHUB_STEP_SUMMARY: '/dev/null', NEW: 'abc', DAY: 'd', TERMS: 'success', TESTS: 'success', SERVER: 'success', ...over } });
    rmSync(temp, { recursive: true });
    return `${r.status} ${r.stdout.match(/Problems:(.*)/)?.[1]}`;
  };
  assert.equal(report(), '0  none');
  for (const [v, says] of [['TERMS', /^1  terms\(/], ['TESTS', /^1  tests$/], ['SERVER', /^1  server\(/]])
    for (const bad of ['failure', 'cancelled', 'skipped', '']) assert.match(report({ [v]: bad }), says, `${v} ${bad}`);
  assert.match(report({}, 6, 'old name on screen'), /^1  brand\(old name on screen\)/);
  assert.match(report({}, 8), /^1  old\(/);
});
// the static map build is deleted (12-17): no workflow builds the engine outside the server stack
test('no static map build is left', () => {
  for (const f of ['production.yml', 'gev-update.yml']) assert.ok(!/npx vite build|build-static-map|build-map-sandboxed/.test(readFileSync('.github/workflows/' + f, 'utf8')), f);
});
