// Truth hook: the 12-08 lie must be blocked; a proven claim and a plain reply must pass.
import test from 'node:test';
import assert from 'node:assert/strict';
import { check } from './hook-truth.mjs';
const passes = (r) => typeof r !== 'string'; // pass = null (no claim) or { ok, logged }

const user = (t) => ({ type: 'user', message: { content: t } });
const say = (t) => ({ type: 'assistant', message: { content: [{ type: 'text', text: t }] } });
const tool = (cmd = '') => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command: cmd } }] } });

test('12-08 lie: "can\'t go on a globe" with no check is blocked', () => {
  assert.match(check([user('why not alerts?'), say("NWS alerts can't go on a globe.")]), /no tool ran/);
});
test('claim after a tool run but with no proof named is blocked', () => {
  assert.match(check([user('status?'), tool(), say('It is done now.')]), /no proof on the same line/);
});
test('claim with a tool run and named proof passes', () => {
  assert.ok(passes(check([user('pushed?'), tool('git log -1 # 5df7be6'), say('Pushed: commit 5df7be6 on main.')])));
});
test('reply with no claim passes', () => {
  assert.ok(passes(check([user('hi'), say('Building the alerts layer next.')])));
});

// 12-13: the cause claims that slipped
test('cause claim with no proof is blocked', () => {
  assert.match(check([user('why blank?'), tool('ls'), say('The sun layer is honest-empty: its data aged past the limit.')]), /no proof on the same line/);
});
test('proof named but never read this turn is blocked', () => {
  assert.match(check([user('why blank?'), tool('ls'), say('Blank because of plan.md item 15.')]), /was not read or run this turn/);
});
test('cause claim whose proof was read this turn passes', () => {
  assert.ok(passes(check([user('why blank?'), tool('cat data/places.json'), say('Blank because data/places.json is from 12-10.')])));
});
test('a sentence marked guess passes', () => {
  assert.ok(passes(check([user('why?'), tool('ls'), say('My guess: it is blank because the feed was down.')])));
});

// 12-13 owner: "no claim ever unless tested and logged": each claim line needs its own proof
test('second claim line without its own proof is blocked even if another line has proof', () => {
  assert.match(check([user('status?'), tool('git log -1 # 5df7be6'), say('Pushed: commit 5df7be6.\nThe chain works now.')]), /no proof on the same line/);
});
test('a passed claim is returned for the log with its proof', () => {
  const r = check([user('pushed?'), tool('git log -1 # 5df7be6'), say('Pushed: commit 5df7be6 on main.')]);
  assert.equal(r.logged[0].proof, '5df7be6');
});

// 12-17 audit #37: proof must be a result, not a word
const result = (text) => ({ type: 'user', message: { content: [{ type: 'tool_result', content: text }] } });
test('a named file that does not exist on disk is not proof, even if it was mentioned this turn', () => {
  assert.match(check([user('why?'), tool('cat nope/ghost-file.json'), say('Blank because nope/ghost-file.json is old.')]), /no proof on the same line/);
});
test('a backticked word that only showed up in tool output (not a command run) is not proof', () => {
  assert.match(check([user('why?'), tool('ls'), result('foo-bar-baz'), say('Fixed because `foo-bar-baz` changed.')]), /no proof on the same line/);
});
test('a backticked command that was actually run is proof', () => {
  assert.ok(passes(check([user('why?'), tool('npm run build'), say('Fixed because `npm run build` passes now.')])));
});

// 12-17 audit #36/#56: the claims log was never written (no ops/logs dir in a fresh checkout; the catch swallowed it)
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync as wf, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const runHook = (inp) => {
  const d = mkdtempSync(join(tmpdir(), 'truth-')); mkdirSync(join(d, 'harness'));
  copyFileSync(new URL('./hook-truth.mjs', import.meta.url), join(d, 'harness', 'hook-truth.mjs'));
  const t = join(d, 't.jsonl');
  wf(t, [user('pushed?'), tool('git log -1 # 5df7be6'), say('Pushed: commit 5df7be6 on main.')].map((x) => JSON.stringify(x)).join('\n'));
  execFileSync(process.execPath, [join(d, 'harness', 'hook-truth.mjs')], { input: JSON.stringify(inp(t)), cwd: d });
  return d;
};
test('a passed claim is written to logs/claims.jsonl even when the logs dir does not exist yet', () => {
  const d = runHook((t) => ({ transcript_path: t }));
  assert.match(readFileSync(join(d, 'logs', 'claims.jsonl'), 'utf8'), /"proof":"5df7be6"/);
});
test('a hook fault is written to logs/hook-errors.log, not swallowed', () => {
  const d = runHook(() => ({ transcript_path: join(tmpdir(), 'no-such-transcript-xyz.jsonl') }));
  assert.ok(existsSync(join(d, 'logs', 'hook-errors.log')));
});

// 12-20 owner: layers may be called ready only after a fresh, filled-in layer walk was read this turn
test('layer-ready gate: wordings, skipped lines, stale and unfilled walks', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, utimesSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  const cwd = mkdtempSync(join(tmpdir(), 'lw-')); mkdirSync(join(cwd, 'ops/reports/layer-walk/2099-01-01'), { recursive: true });
  const walk = 'ops/reports/layer-walk/2099-01-01/index.txt', file = join(cwd, walk);
  writeFileSync(file, 'Layer walk 2099-01-01 on x\nwhales   ORCA labels');
  const read = tool(`cat ${walk} # layer walk 2099`);
  for (const w of ['All layers are ready.', 'layers work', 'every layer works fine', 'layers are OK', 'layers are live', 'All 26 layers look great', 'layers are fixed', 'layers are good'])
    assert.match(check([user('ok?'), tool('ls'), say(w)], cwd), /LAYER RULE/, w);
  assert.match(check([user('ok?'), tool('ls'), say(`All layers are ready, see ${walk}`)], cwd), /not read this turn/, 'named but not read');
  assert.ok(passes(check([user('ok?'), read, say(`All layers are ready: ${walk}`)], cwd)), 'fresh and filled in passes');
  assert.ok(passes(check([user('ok?'), tool('ls'), say('The layers are ready, a guess: unverified.')], cwd)));
  assert.ok(passes(check([user('ok?'), tool('ls'), say('Layers committed; tests ready to run.')], cwd)), 'git and test lines are skipped');
  assert.ok(passes(check([user('hi'), say('Building the layers list next.')], cwd)));
  writeFileSync(file, 'Layer walk 2099-01-01\nwhales  (a person or critic writes one plain line here)');
  assert.match(check([user('ok?'), read, say(`All layers are ready: ${walk}`)], cwd), /no visitor line/, 'placeholder rows');
  writeFileSync(file, 'Layer walk 2099-01-01\nwhales ok'); const old = new Date(Date.now() - 48 * 3600e3); utimesSync(file, old, old);
  assert.match(check([user('ok?'), read, say(`All layers are ready: ${walk}`)], cwd), /older than 12 hours/, 'stale walk');
});
