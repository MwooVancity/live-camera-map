import test from 'node:test';
import assert from 'node:assert/strict';
import { cardSeen } from './card-seen.mjs';

test('a card is a jump in painted pixels after the click', () => assert.equal(cardSeen(500, 520, 9000), true));
test('no change after the click: no card', () => assert.equal(cardSeen(500, 520, 560), false));
test('a busy spot (planes moving) needs a jump 3x its idle change', () => {
  assert.equal(cardSeen(5000, 8000, 11000), false);
  assert.equal(cardSeen(5000, 8000, 15000), true);
});
test('fewer painted pixels after the click (a label hid) is never a card', () => assert.equal(cardSeen(9000, 9000, 100), false));
