// Claude Code UserPromptSubmit hook. Trimmed 2026-11-28 (owner: "Ok trim it"): one line pointing at the rules, not the rules themselves.
// Old full text: docs/archive/hook-prompt-2026-11-28-before-trim.mjs.txt
import { ciLine } from './ci-state.mjs';
try { const l = ciLine(); if (l) console.log(l); } catch { /* never block a prompt */ }
console.log('LINE 0: beat Argos on helpfulness and info gain ("Beats Argos by: ..."); hard rules in CLAUDE.md, checks in ops/harness/rules.mjs, past mistakes in ops/harness/failures.jsonl. ChatGPT packets: docs/chatgpt-prompts/TEMPLATE.md with GAP CHECK. Screenshot before claiming it works.');
