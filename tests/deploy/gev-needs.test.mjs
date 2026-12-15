// Run: node --test tests/deploy/gev-needs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { needs, toMarkdown } from '../../ops/deploy/gev-needs.mjs';

const tree = (files) => {
  const d = mkdtempSync(join(tmpdir(), 'gevn-'));
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t); }
  return d;
};

test('new key goes to the owner, new setting and new source go to Claude, new change notes are listed', () => {
  const old = tree({ '.env.example': 'A_KEY=\n', 'DATA_SOURCES.md': '| **A** | x | CC BY | y |\n', 'changelog.d/1-a.md': '- old\n' });
  const neu = tree({ '.env.example': 'A_KEY=\n# FOO_API_KEY=\nGEV_LIMIT=5\n', 'DATA_SOURCES.md': '| **A** | x | CC BY | y |\n| **B** | x | CC0 | y |\n', 'changelog.d/1-a.md': '- old\n', 'changelog.d/2-b.md': '- New layer: boats\n' });
  const n = needs(old, neu);
  assert.equal(n.owner.length, 1); assert.match(n.owner[0], /FOO_API_KEY/);
  assert.equal(n.claude.length, 2); assert.match(n.claude.join(), /GEV_LIMIT/); assert.match(n.claude.join(), /source B/);
  assert.deepEqual(n.changes, ['2-b: New layer: boats']);
  assert.match(toMarkdown(n, 'a', 'b'), /## Owner \(1\)/);
});

test('same engine: nothing for anyone', () => {
  const d = tree({ '.env.example': 'A_KEY=\n', 'DATA_SOURCES.md': '| **A** | x | CC BY | y |\n' });
  const n = needs(d, d);
  assert.deepEqual([n.owner, n.claude, n.changes], [[], [], []]);
});
