// Edge cases for the one-background-job guard (ops/harness/hook-pretool.mjs oneBackground):
// 1 second start while the first runs -> blocked; 2 first finished -> allowed; 3 no record yet -> allowed;
// 4 foreground commands never blocked; 5 Windows quoting around the command does not hide the running job.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oneBackground } from './hook-pretool.mjs';

const prev = 'node scripts/deploy-chain.mjs --watch';
test('second background start is blocked while the first is live', () => {
  assert.match(oneBackground({ run_in_background: true, command: 'npm test' }, prev, ['bash -c "node scripts/deploy-chain.mjs --watch"']), /one background job max/);
});
test('allowed once the first job is gone, or with no record', () => {
  assert.equal(oneBackground({ run_in_background: true, command: 'npm test' }, prev, ['explorer.exe']), null);
  assert.equal(oneBackground({ run_in_background: true, command: 'npm test' }, null, ['node scripts/deploy-chain.mjs']), null);
});
test('foreground commands are never blocked', () => {
  assert.equal(oneBackground({ command: 'npm test' }, prev, ['node scripts/deploy-chain.mjs --watch']), null);
});
test('quoted command words still match', () => {
  assert.ok(oneBackground({ run_in_background: true }, '"C:/x/scripts/deploy-chain.mjs"', ['node C:/x/scripts/deploy-chain.mjs']));
});

test('a finished job whose only long word is the repo path does not block forever (12-17)', () => {
  const prev = 'cd C:/Users/mwoo7/Desktop/live-camera-map && gh run watch 49674582155 --exit-status';
  assert.equal(oneBackground({ run_in_background: true }, prev, ['node C:/Users/mwoo7/Desktop/live-camera-map/x.mjs']), null);
  assert.ok(oneBackground({ run_in_background: true }, prev, ['gh run watch 49674582155 --exit-status']));
});
