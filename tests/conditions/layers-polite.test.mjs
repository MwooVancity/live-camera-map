// Run: node --test tests/conditions/layers-polite.test.mjs
// ChatGPT P9 / CLAUDE.md "never retry 429/403": a refusing server gets exactly one request per part, then we stop.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../../ops/importers/layers.mjs';

for (const code of [429, 403]) test(`HTTP ${code}: one request per host, then stop`, async () => {
  const hits = new Map(), real = globalThis.fetch;
  globalThis.fetch = async (u) => { const k = new URL(String(u)).host; hits.set(k, (hits.get(k) || 0) + 1); return new Response('no', { status: code }); };
  const dir = mkdtempSync(join(tmpdir(), 'lpol-'));
  try { await run({ outFile: join(dir, 'l.json'), log: () => {} }); } finally { globalThis.fetch = real; rmSync(dir, { recursive: true, force: true }); }
  assert.ok(!existsSync(dir), 'temp folder left behind (12-12 disk leak)');
  assert.ok(hits.size > 10, `only ${hits.size} hosts reached`);
  for (const [u, n] of hits) assert.equal(n, 1, `${u} asked ${n} times after a ${code}`);
});
