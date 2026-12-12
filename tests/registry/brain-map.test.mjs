// CLAUDE.md "Brain map": every doc and tracker is listed there, and every listed path exists (owner 12-12: "nothing connecting to CLAUDE.md").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const md = readFileSync('CLAUDE.md', 'utf8');
const map = md.slice(md.indexOf('## Brain map'), md.indexOf('\n## ', md.indexOf('## Brain map') + 5));
const paths = [...map.matchAll(/`([^`\s]+\.(?:md|json|jsonl)|[^`\s]+\/)`/g)].map((m) => m[1]);

test('every path named in the brain map exists', () => {
  assert.ok(paths.length > 20, 'brain map section missing');
  assert.deepEqual(paths.filter((p) => !existsSync(p)), []);
});

test('every doc and tracker is in the brain map', () => {
  const covered = (f) => paths.some((p) => (p.endsWith('/') ? f.startsWith(p) : f === p));
  const docs = execSync('git ls-files "*.md"', { encoding: 'utf8' }).split('\n').filter((f) => f && !f.startsWith('gev/') && !f.includes('node_modules/') && f !== 'CLAUDE.md');
  const trackers = [...readdirSync('data').filter((f) => f.endsWith('.json')).map((f) => 'data/' + f), ...readdirSync('ops/harness').filter((f) => /\.jsonl?$/.test(f)).map((f) => 'ops/harness/' + f)];
  assert.deepEqual([...docs, ...trackers].filter((f) => !covered(f)), []);
});
