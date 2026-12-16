// Owner 12-16: "make sure all our MD files are always up to date ... without putting tokens at every prompt".
// Zero-token guard: every file path or workflow named in the living docs must exist, so deleting a file or workflow
// fails the commit until the docs stop naming it (staging.yml and the static map stayed in SPEC/ARCHITECTURE for days).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// plan.md is left out: a to-do list names files that do not exist yet
const DOCS = ['CLAUDE.md', 'SPEC.md', 'ARCHITECTURE.md', 'DESIGN.md', 'EDGE-CASES.md', 'README.md'];
// paths we own (gev/ and URLs are skipped: the engine and the web change on their own)
const PATH = /(?<![\w./-])((?:ops|tests|site|data|docs|\.github|\.githooks)\/[\w./-]*\w)/g;
const WF = /(?<![\w./-])([\w-]+\.yml)\b/g;

export function missing(text, exists = existsSync) {
  const out = new Set();
  // a line that says the thing was deleted or archived is history, not a claim it exists
  for (const line of text.split(/\r?\n/).filter((l) => !/delet|archiv|removed|was \w+\.yml/i.test(l))) {
    for (const [, p] of line.matchAll(PATH)) if (!/[*<>]/.test(p) && !p.startsWith('ops/logs/') && !exists(p) && !exists(p.replace(/\/$/, ''))) out.add(p);
    for (const [, w] of line.matchAll(WF)) if (!exists('.github/workflows/' + w) && !exists('ops/deploy/' + w)) out.add(w);
  }
  return [...out];
}

test('living docs name only files and workflows that exist', () => {
  const bad = DOCS.filter(existsSync).flatMap((d) => missing(readFileSync(d, 'utf8')).map((m) => `${d}: ${m}`));
  assert.deepEqual(bad, [], 'a doc names something that is gone: update the doc (or archive the line)');
});

test('fixture: a deleted workflow and a deleted file are caught', () => {
  const ex = (p) => p === '.github/workflows/production.yml' || p === 'ops/deploy/a.mjs';
  assert.deepEqual(missing('uses production.yml and ops/deploy/a.mjs', ex), []);
  assert.deepEqual(missing('uses staging.yml and ops/staging/prepare.mjs', ex).sort(), ['ops/staging/prepare.mjs', 'staging.yml']);
});
