import test from 'node:test';
import assert from 'node:assert/strict';
import { readMotion, motionErrors } from '../video/motion.mjs';
const T = (s) => 'Duration: 00:00:20.00\n' + s;
test('moving film passes; stills, a long stop, an open-ended freeze and an unreadable film are refused', () => {
  assert.deepEqual(motionErrors(readMotion(T(''))), []);
  assert.deepEqual(motionErrors(readMotion(T('freeze_start: 4\nfreeze_end: 5.5\n'))), []);
  assert.equal(motionErrors(readMotion(T('freeze_start: 5\nfreeze_end: 8\n'))).length, 1);
  assert.equal(motionErrors(readMotion(T('freeze_start: 4\nfreeze_end: 6\nfreeze_start: 7\nfreeze_end: 9\nfreeze_start: 10\nfreeze_end: 12\n'))).length, 1);
  assert.equal(motionErrors(readMotion(T('freeze_start: 2.5\n'))).length, 2);
  assert.match(motionErrors(readMotion(T('freeze_start: 0\nfreeze_end: 1.6\n')))[0], /first 3 s/);
  assert.deepEqual(motionErrors(readMotion(T(''), 1)), ['motion: not measured']); assert.deepEqual(motionErrors({ longestStill: 0, stillShare: 0 }), ['motion: not measured']);
  assert.deepEqual(motionErrors(readMotion('broken')), ['motion: not measured']); assert.deepEqual(motionErrors(null), ['motion: not measured']);
});
