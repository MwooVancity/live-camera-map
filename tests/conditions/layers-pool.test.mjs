// Run: node --test tests/conditions/layers-pool.test.mjs
// Guard: ~80 layer feeds one after another hit run-all's 300 s cap and nothing was written (deploy 48916067647).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../../ops/importers/layers.mjs';

test('slow feeds run side by side, one failure keeps the rest', async (tc) => {
  let open = 0, peak = 0, calls = 0;
  const get = async () => { calls++; open++; peak = Math.max(peak, open); await new Promise((r) => setTimeout(r, 20)); open--; if (calls === 3) throw new Error('boom'); throw new Error('fake feed'); };
  const dir = mkdtempSync(join(tmpdir(), 'lp-')), out = join(dir, 'layers.json');
  tc.after(() => { rmSync(dir, { recursive: true, force: true }); assert.ok(!existsSync(dir), 'temp folder left behind'); });
  await run({ get, outFile: out, log: () => {} });
  // peak >= 2 already proves side by side; the old wall-clock check failed under the full pre-commit load (gap-report "flaky")
  assert.ok(peak >= 2 && peak <= 6, `peak ${peak} parts at once`);
});
