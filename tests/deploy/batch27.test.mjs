// Batch 27 (01-02): a story keeps its own layers to its last picture; a date on a label reads like a date.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rebrand, plainFields } from '../../ops/deploy/rebrand-dist.mjs';
const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8').replaceAll('\r\n', '\n');

test('Smart layers waits while a story is open, also on its last picture, and wakes when it is closed', () => {
  // the engine's own test as built on 01-02, with its next condition
  const BUILT = 'return!!(f!=null&&f.contains(`scene-playback-mode`)||t!=null&&(l=t.cockpitView)!=null&&l.active)';
  const waits = (code, ...on) => { let l; return new Function('f', 't', 'l', code)({ contains: (c) => on.includes(c) }, null, l); };
  const now = rebrand(BUILT);
  assert.deepEqual([waits(BUILT, 'scene-playback-mode'), waits(BUILT, 'stories-mode', 'stories-scene')], [true, false], 'the engine wakes on the last picture');
  assert.deepEqual([waits(now, 'scene-playback-mode'), waits(now, 'stories-mode', 'stories-scene'), waits(now, 'stories-mode'), waits(now)], [true, true, false, false]);
  const story = gev('stories/controller.js'); assert.match(story, /classList\.add\('stories-scene'\)/); assert.match(story, /classList\.remove\('stories-scene'\)/);
  assert.match(gev('app/smartLayersPause.js'), /observe\(doc\.body, \{\n\s+attributes: true,\n\s+attributeFilter: \['class'\],/, 'the engine hears the mark come and go');
});
test('a date on a library label is a date', () => {
  const say = (line) => plainFields([line], {})[0];
  assert.equal(say('date: 2026-05-08T00:00:00Z'), 'Date: 2026-05-08'); assert.equal(say('ONSET: 2027-01-02T14:30:00+00:00'), 'Onset: 2027-01-02 14:30 UTC');
  assert.equal(say('EXPIRES: 2027-01-03T00:00:00Z'), 'Expires: 2027-01-03 00:00 UTC', 'a warning that ends at midnight does not last the whole day'); assert.equal(say('date: 2026-05-08'), 'Date: 2026-05-08'); assert.equal(say('ONSET: 2027-01-02T14:30:00+01:00'), 'Onset: 2027-01-02T14:30:00+01:00', 'another clock is left as it came');
});
