// CLAUDE.md is short (owner 12-12 "delete as much brain as we can"): every path it names must exist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('every path named in CLAUDE.md exists', () => {
  const paths = [...readFileSync('CLAUDE.md', 'utf8').matchAll(/`([^`\s]+\.(?:md|json)|[^`\s]+\/)`/g)].map((m) => m[1]);
  assert.ok(paths.length >= 4);
  assert.deepEqual(paths.filter((p) => !existsSync(p)), []);
});
