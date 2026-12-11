import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { skillFor } from './hook-skills.mjs';

assert.match(skillFor({ tool_name: 'Write', tool_input: { file_path: 'C:\\x\\docs\\chatgpt-prompts\\2026-12-10-a-answer.md' } }), /receiving-code-review/);
assert.match(skillFor({ tool_name: 'Bash', tool_input: { command: 'git add x && git commit -qF msg.txt' } }), /verification-before-completion/);
assert.match(skillFor({ tool_name: 'Edit', tool_input: { file_path: 'C:/x/plan.md' } }), /executing-plans/);
assert.equal(skillFor({ tool_name: 'Write', tool_input: { file_path: 'C:/x/docs/chatgpt-prompts/2026-12-10-a.md' } }), '', 'a question packet is not an answer');
assert.equal(skillFor({ tool_name: 'Read', tool_input: { file_path: 'plan.md' } }), '');
// the hook must be wired, or it is a rule in a head
const s = JSON.parse(readFileSync(new URL('../../.claude/settings.json', import.meta.url), 'utf8'));
assert.ok(JSON.stringify(s.hooks?.PostToolUse || []).includes('hook-skills.mjs'), '.claude/settings.json must run hook-skills.mjs on PostToolUse');
console.log('hook-skills: ok');
