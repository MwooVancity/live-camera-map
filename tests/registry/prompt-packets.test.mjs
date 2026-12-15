// failures.jsonl rows 1-2 (owner 11-24 "you never paste full questions", "what if your prompt was lacking"): every saved
// ChatGPT/Gemini packet from 2026-12-10 on carries the GAP CHECK block. 12-14: the old guard read a plan.md section that no
// longer exists and passed without checking anything.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const dir = new URL('../../docs/chatgpt-prompts/', import.meta.url);
export const missingGapCheck = (files, read) => files.filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(f) && f.slice(0, 10) >= '2026-12-10' && !read(f).includes('GAP CHECK'));
test('every packet from 12-10 on has the GAP CHECK block', () => {
  assert.deepEqual(missingGapCheck(readdirSync(dir), (f) => readFileSync(new URL(f, dir), 'utf8')), []);
});
test('a packet without the block fails; older packets are not judged', () => {
  const txt = { '2026-12-15-x.md': 'question only', '2026-12-01-old.md': '' };
  assert.deepEqual(missingGapCheck(Object.keys(txt), (f) => txt[f]), ['2026-12-15-x.md']);
});
