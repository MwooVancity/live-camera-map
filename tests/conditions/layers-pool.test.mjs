// Run: node --test tests/conditions/layers-pool.test.mjs
// Guard: ~80 layer feeds one after another hit run-all's 300 s cap and nothing was written (deploy 48916067647).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../../ops/importers/layers.mjs';

test('slow feeds run side by side, one failure keeps the rest', async () => {
  let open = 0, peak = 0, calls = 0;
  const get = async () => { calls++; open++; peak = Math.max(peak, open); await new Promise((r) => setTimeout(r, 20)); open--; if (calls === 3) throw new Error('boom'); throw new Error('fake feed'); };
  const out = join(mkdtempSync(join(tmpdir(), 'lp-')), 'layers.json');
  const t = Date.now();
  await run({ get, outFile: out, log: () => {} });
  assert.ok(peak >= 2 && peak <= 6, `peak ${peak} parts at once`);
  assert.ok(Date.now() - t < calls * 20, 'not one after another');
});
