// Owner 2026-12-09: "What happens if we have 1 million visitors a month? Wouldn't that overload every API we use?"
// Rule: visitors read our static JSON on Cloudflare. Only these APIs may be called from a visitor's browser
// (each visitor's own request, within that service's per-user terms). A new one fails here until added with its terms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fetchText } from '../importers/lib/runner.mjs';
import { decide } from './hook-pretool.mjs';

const ALLOWED = new Set(['en.wikipedia.org', 'data.police.uk']);
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const src = walk('site/src').filter((p) => /\.(astro|mjs|js|ts)$/.test(p)).map((f) => [f, readFileSync(f, 'utf8')]);

test('browser code calls only the allowed outside APIs', () => {
  const hosts = new Set();
  for (const [, t] of src) for (const m of t.matchAll(/(?:fetch|EventSource|WebSocket)\(\s*[`'"](?:https?|wss?):\/\/([a-z0-9.-]+)/gi)) hosts.add(m[1].toLowerCase());
  const extra = [...hosts].filter((h) => !ALLOWED.has(h));
  assert.deepEqual(extra, [], 'new browser-side API: add it to ALLOWED only after reading its per-user limits');
});

test('hotlinked pictures load only when scrolled into view', () => {
  // every visitor's page view hits the agency's server: never load off-screen pictures
  const bad = src.flatMap(([f, t]) => t.split('\n').filter((l) => /<img\b.*\bsrc=\{/.test(l) && !/loading="lazy"/.test(l) && !/\bdata-own\b/.test(l)).map(() => f));
  assert.deepEqual(bad, []);
});

test('importers never retry a 429 or 403', async () => {
  let calls = 0; const real = globalThis.fetch;
  globalThis.fetch = async () => { calls++; return new Response('slow down', { status: 429 }); };
  try { await assert.rejects(fetchText('https://example.org/x')); } finally { globalThis.fetch = real; }
  assert.equal(calls, 1);
});

test('running importers by hand needs RATE-OK', () => {
  assert.ok(decide('Bash', { command: 'node ops/importers/layers.mjs' }));
  assert.ok(decide('PowerShell', { command: 'node ops\\importers\\run-all.mjs' }));
  assert.equal(decide('Bash', { command: 'node ops/importers/layers.mjs # RATE-OK: one run, adsb.lol 1 req/6 s' }), null);
  assert.equal(decide('Bash', { command: 'node --test ops/importers/lib/x.test.mjs' }), null);
});

test('every importer retry loop stops on 429/403', () => {
  const dir = 'ops/importers';
  const files = walk(dir).filter((p) => /\.mjs$/.test(p) && !/\.test\.mjs$/.test(p));
  const bad = files.filter((f) => { const t = readFileSync(f, 'utf8'); return /catch \(e\) \{ err = e;/.test(t) && !/HTTP \(429\|403\)/.test(t); });
  assert.deepEqual(bad, [], 'a retry loop must break on HTTP 429/403 (they asked us to stop)');
});

test('built site fits Cloudflare Pages: every file under 24 MB, under 19,000 files (limits 25 MiB and 20,000, read 2026-12-10 at developers.cloudflare.com/pages/platform/limits/)', () => {
  let files; try { files = walk('site/dist'); } catch { return; } // no build here: CI builds before deploy
  const big = files.filter((f) => statSync(f).size > 24e6);
  assert.deepEqual(big, [], 'a file is near the 25 MiB Cloudflare limit: split it or thin it');
  assert.ok(files.length < 19000, files.length + ' files: near the 20,000 Cloudflare limit');
});
