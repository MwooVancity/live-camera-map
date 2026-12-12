// Truth hook: the 12-08 lie must be blocked; a proven claim and a plain reply must pass.
import test from 'node:test';
import assert from 'node:assert/strict';
import { check, untrackedEdges, emptyDelete } from './hook-truth.mjs';

const user = (t) => ({ type: 'user', message: { content: t } });
const say = (t) => ({ type: 'assistant', message: { content: [{ type: 'text', text: t }] } });
const tool = () => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: {} }] } });

test('12-08 lie: "can\'t go on a globe" with no check is blocked', () => {
  assert.match(check([user('why not alerts?'), say("NWS alerts can't go on a globe.")]), /no tool ran/);
});
test('claim after a tool run but with no proof named is blocked', () => {
  assert.match(check([user('status?'), tool(), say('It is done now.')]), /without naming its proof/);
});
test('claim with a tool run and named proof passes', () => {
  assert.equal(check([user('pushed?'), tool(), say('Pushed: commit 5df7be6 on main.')]), null);
});
test('reply with no claim passes', () => {
  assert.equal(check([user('hi'), say('Building the alerts layer next.')]), null);
});
// owner 2026-12-12: edge cases and the 5-step Delete must be acted on, not just named
test('edge case with no tracking reference blocks the reply', () => {
  const r = check([user('status?'), tool(), say('**Edge cases**\n- Planes take 30 seconds to appear.\n- Empty layer shows blank (SPEC S15).\n\nDone.')]);
  assert.match(r, /EDGE CASES NOT TRACKED/);
  assert.deepEqual(untrackedEdges('Edge cases\n- a (plan item 10)\n- b fixed in 3050eeb\n- c R2\n'), []);
});
test('5-step Delete must name what was deleted or why not', () => {
  assert.ok(emptyDelete('**5-step**\n1. Question: x\n2. Delete: the old stuff\n'));
  assert.equal(emptyDelete('2. Delete: docs/decisions archived\n'), null);
  assert.equal(emptyDelete('2. Delete: nothing to delete because the check is new\n'), null);
});
