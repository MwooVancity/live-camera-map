// T7 12-12: the verifier refuted T04 T05 T06 because their commits named a test file the reader could not find.
// Guard: every *.test.mjs path a recent commit message names must exist in the tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

export const namedTests = (msg) => [...new Set(msg.match(/[\w./-]+\.test\.mjs/g) || [])];
export const missing = (msg, exists) => namedTests(msg).filter((p) => p.includes('/') && !exists(p));

test('finds paths in a message, ignores bare names', () => {
  assert.deepEqual(namedTests('T05: edge test tests/registry/a.test.mjs (R3); b.test.mjs'), ['tests/registry/a.test.mjs', 'b.test.mjs']);
  assert.deepEqual(missing('x tests/a.test.mjs b.test.mjs', () => false), ['tests/a.test.mjs']);
  assert.deepEqual(missing('no tests named', () => false), []);
});

test('every test path named in the last 60 commits exists', (t) => {
  let log;
  try { execFileSync('git', ['rev-parse', '--git-dir'], { stdio: 'pipe' }); } catch { return t.skip('no git'); }
  // audit 12-17 #39: CI's checkout is depth 1, so `log -60` saw one commit. Deepen it here; a failed deepen fails the test.
  if (execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'true') execFileSync('git', ['fetch', '--quiet', '--deepen=60'], { stdio: 'pipe' });
  log = execFileSync('git', ['log', '-60', '--format=%B'], { encoding: 'utf8' });
  const seen = Number(execFileSync('git', ['rev-list', '--count', '--max-count=60', 'HEAD'], { encoding: 'utf8' }).trim());
  const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'true';
  assert.ok(seen === 60 || !shallow, `only ${seen} commits visible in a shallow clone: the check would cover almost nothing`);
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  // 12-13: a test moved later (git mv) still counts when its new path exists
  const renames = new Map(execFileSync('git', ['log', '-60', '-M', '--diff-filter=R', '--name-status', '--format='], { encoding: 'utf8' })
    .split('\n').map((l) => l.split('\t')).filter((x) => /^R\d*$/.test(x[0]) && x.length === 3).map((x) => [x[1], x[2]]));
  // a test deleted on purpose later (or in the commit being made) is not a wrong name
  const gone = new Set((execFileSync('git', ['log', '-60', '--diff-filter=D', '--name-only', '--format='], { encoding: 'utf8' }) + execFileSync('git', ['diff', 'HEAD', '--diff-filter=D', '--name-only'], { encoding: 'utf8' })).split('\n'));
  assert.deepEqual(missing(log, (p) => gone.has(p) || existsSync(`${root}/${p}`) || (renames.has(p) && existsSync(`${root}/${renames.get(p)}`))), []);
});
