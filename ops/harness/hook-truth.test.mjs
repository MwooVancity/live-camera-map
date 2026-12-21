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
  assert.ok(passes(check([user('why blank?'), tool('cat data/accounts.json'), say('Blank because data/accounts.json is from 12-10.')])));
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

// 12-20 owner: layers may be called ready only after a fresh walk, with a visitor line for every layer, came back in a tool result this turn.
// Each check has its own case: removing any one must fail (verifier rounds on 8c850296 and f79c3042).
const toolOut = (text) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'x', content: text }] } });
test('layer-ready gate: wordings, skipped lines, and every proof check on its own', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, utimesSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  const cwd = mkdtempSync(join(tmpdir(), 'lw-')); mkdirSync(join(cwd, 'ops/reports/layer-walk/2099-01-01'), { recursive: true }); mkdirSync(join(cwd, 'site/src/lib'), { recursive: true });
  writeFileSync(join(cwd, 'site/src/lib/layers.mjs'), "export const LAYERS = [{ id: 'a', slug: 'whales' }, { id: 'b', slug: 'dams' }];");
  const walk = 'ops/reports/layer-walk/2099-01-01/index.txt', file = join(cwd, walk);
  // 12-21 rule 12: each line carries the EVIDENCE the walk writes: the layer id of that page and the hash of that page's own picture on disk
  const { createHash } = await import('node:crypto'); const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
  const dir = join(cwd, 'ops/reports/layer-walk/2099-01-01'); writeFileSync(join(dir, 'whales.png'), 'W'); writeFileSync(join(dir, 'dams.png'), 'D');
  const L1 = `whales USED: clicked first list item; zoomed in || engine says a: 3 || EVIDENCE layer=a toggled=yes errors=0 sha=${sha('W')} || SEES: orca labels over the salish sea`;
  const L2 = `dams USED: clicked first list item; zoomed in || engine says b: 9 || EVIDENCE layer=b toggled=yes errors=0 sha=${sha('D')} || SEES: blue pins across north america`;
  const good = `Layer walk 2099-01-01 on x\n${L1}\n${L2}\n`;
  writeFileSync(file, good);
  const said = (t, ...mid) => check([user('ok?'), tool('ls'), ...mid, say(t)], cwd);
  for (const w of ['All layers are ready.', 'All 26 layers are ready, no errors.', 'Every layer page works.', 'layers work', 'every layer works fine', 'layers are OK', 'layers are live', 'All 26 layers look great', 'layers are fixed', 'layers are good', 'Every layer renders correctly', 'Layers are 100% complete', 'Layers are healthy', 'layers pass', 'Layers all green'])
    assert.match(said(w), /LAYER RULE/, w);
  for (const w of ['The layers are not ready.', 'No layers are ready.', 'Layers page code looks ok.', 'Layers committed; tests ready to run.', 'The layers are ready, a guess: unverified.', 'Building the layers list next.'])
    assert.ok(passes(said(w)), w);
  const claim = `All layers are ready: ${walk}`;
  assert.match(said(claim), /no layer walk|not read this turn/, 'named, never read');
  assert.match(check([user('ok?'), tool(`ls ${walk} # layer walk 2099`), say(claim)], cwd), /not read this turn/, 'a command naming the file is not a read');
  assert.match(check([user('ok?'), tool(`cat ${walk}`), toolOut('cat: no such file'), say(claim)], cwd), /not read this turn/, 'a failed cat is not a read');
  assert.ok(passes(check([user('ok?'), tool(`cat ${walk}`), toolOut(good), say(claim)], cwd)), 'fresh, filled in, read: passes');
  assert.match(check([user('ok?'), tool('ls'), say(`All layers are ready: ${walk.replace('index.txt', 'INDEX.TXT')}`)], cwd), /no layer walk/, 'path is case-exact');
  writeFileSync(file, good.replace(L2, 'dams'));
  assert.match(check([user('ok?'), tool('cat'), toolOut(good.replace(L2, 'dams')), say(claim)], cwd), /no USED: and SEES: line.*dams/, 'a layer with no line');
  writeFileSync(file, good + 'rail USED: loaded only || SEES: (a person or critic writes one plain line here)');
  assert.match(check([user('ok?'), tool('cat'), toolOut(good + 'rail USED: loaded only || SEES: (a person or critic writes one plain line here)'), say(claim)], cwd), /no visitor line|some layers still/, 'placeholder');
  writeFileSync(file, good); const old = new Date(Date.now() - 48 * 3600e3); utimesSync(file, old, old);
  assert.match(check([user('ok?'), tool('cat'), toolOut(good), say(claim)], cwd), /stale or future/, 'stale');
  const future = new Date(Date.now() + 5 * 365 * 24 * 3600e3); utimesSync(file, future, future);
  assert.match(check([user('ok?'), tool('cat'), toolOut(good), say(claim)], cwd), /stale or future/, 'future-dated');
  writeFileSync(file, 'Layer walk 2099-01-01 on x\\nwhales   orca labels over the salish sea\\ndams     blue pins across north america\\n');
  assert.match(check([user('ok?'), tool('cat'), toolOut('Layer walk 2099-01-01 on x\\nwhales   orca labels over the salish sea\\ndams     blue pins across north america\\n'), say(claim)], cwd), /no USED: and SEES: line/, 'looking only, no use, is not enough');
  for (const bad of ['whales USED: || SEES: orca labels over the salish sea', 'whales USED:  SEES: orca labels over the salish sea', 'whales USED: clicked a row || SEES: two words']) {
    const body = `Layer walk 2099-01-01 on x\n${bad}\n${L2}\n`;
    writeFileSync(file, body); const now = new Date(); utimesSync(file, now, now); // fresh, so only the line itself can fail
    assert.match(check([user('ok?'), tool('cat'), toolOut(body), say(claim)], cwd), /no USED: and SEES: line.*whales/, bad);
  }
  // 12-21 rule 12: the evidence must be the browser's, for THIS layer and THIS picture (each case writes a fresh file so only the evidence can fail)
  const fresh = (body) => { writeFileSync(file, body); const n = new Date(); utimesSync(file, n, n); return check([user('ok?'), tool('cat'), toolOut(body), say(claim)], cwd); };
  assert.ok(passes(fresh(good)), 'matching evidence passes');
  assert.match(fresh(good.replace('layer=a', 'layer=b')), /no browser EVIDENCE.*whales/, 'evidence names another layer');
  assert.match(fresh(good.replace(L1, L1.split(' || EVIDENCE')[0] + ' || SEES: orca labels over the salish sea')), /no browser EVIDENCE.*whales/, 'no evidence at all');
  assert.match(fresh(good.replace('toggled=yes errors=0', 'toggled=no errors=0')), /no browser EVIDENCE.*whales/, 'the browser could not toggle the layer');
  assert.match(fresh(good.replace('errors=0', 'errors=9')), /no browser EVIDENCE.*whales/, 'page errors during the walk');
  writeFileSync(join(dir, 'whales.png'), 'X'); // the picture was swapped after the walk
  assert.match(fresh(good), /no browser EVIDENCE.*whales/, 'picture hash does not match the picture on disk');
  writeFileSync(join(dir, 'whales.png'), 'W');
  const { rmSync } = await import('node:fs'); rmSync(join(dir, 'dams.png'));
  assert.match(fresh(good), /no browser EVIDENCE.*dams/, 'the picture is missing');
  writeFileSync(join(dir, 'dams.png'), 'D');
  assert.match(fresh(good.replace('orca labels over the salish sea', 'looks fine to me')), /no USED: and SEES: line.*whales/, 'a four-word visitor line is filler');
  assert.equal(check([null]), null); assert.equal(check([{ type: 'assistant', message: { content: 'plain string' } }]), null); assert.equal(check(null), null); assert.equal(check([user('x'), { type: 'assistant', message: { content: [null, { type: 'text', text: 'hi' }] } }]), null);
});
