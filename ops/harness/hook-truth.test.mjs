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
  assert.ok(passes(check([user('why blank?'), tool('cat data/conditions/layers.json'), say('Blank because data/conditions/layers.json is from 12-10.')])));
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
