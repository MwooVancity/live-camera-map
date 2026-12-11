// PostToolUse hook: names the superpowers skill to run at the moment it matters (owner 12-10: "stop breezing over shit").
// Installed skills were ignored all session; this makes the trigger automatic. Tested by hook-skills.test.mjs.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function skillFor(input) {
  const t = input?.tool_name || '', a = input?.tool_input || {};
  const path = String(a.file_path || '').replace(/\\/g, '/');
  if (/^(Write|Edit)$/.test(t) && /docs\/chatgpt-prompts\/.+-answer\.md$/.test(path))
    return 'A ChatGPT answer was saved. Run Skill superpowers:receiving-code-review NOW: check every claim in the repo, then write one row per recommendation in docs/chatgpt-prompts/actions.json (do / reject with reason / owner). Reading is not acting.';
  if (/^(Bash|PowerShell)$/.test(t) && /git\s+commit/.test(String(a.command || '')))
    return 'Before telling the owner this is done, fixed or live: run Skill superpowers:verification-before-completion (real result read this turn: page, job RESULTS not run status, file).';
  if (/^(Write|Edit)$/.test(t) && /(^|\/)plan\.md$/.test(path))
    return 'plan.md changed: work it with Skill superpowers:executing-plans (one item, its check, then the next); never cherry-pick.';
  return '';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { /* no input: nothing to say */ }
  const msg = skillFor(input);
  if (msg) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: msg } }));
}
