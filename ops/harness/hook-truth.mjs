// Stop hook: Truth rule (owner 2026-12-08 "Why did you lie? I never want you to lie again. Make sure it's enforced.").
// Blocks a final reply that makes a claim ("can't", "doesn't exist", "no data", "done", "fixed", "working", "live", "pushed")
// unless this turn ran at least one tool AND the reply names its proof (URL, file path, `command` or commit hash).
// ponytail: word match, not meaning; a claim worded another way slips through. Add words to CLAIM when one does.
import { readFileSync } from 'node:fs';

export const CLAIM = /\b(can'?t|cannot|impossible|does ?n[o']t exist|doesn'?t exist|no data|not available|(is|are|now) (done|fixed|working|live)|it works|pushed|verified)\b/i;
export const PROOF = /(https?:\/\/\S+|[\w./-]+\.(mjs|js|json|astro|md|ts|css|txt|yml|html)\b|`[^`]+`|\b[0-9a-f]{7,40}\b)/i;

// Edge cases and the 5-step Delete line are checked by the global Stop hook ~/.claude/hooks/five-step-reply.mjs (verified refs),
// so this hook no longer keeps its own weaker copy.

// entries: parsed transcript lines. Returns a reason string to block, or null.
export function check(entries) {
  let start = -1;
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i];
    if (e.type === 'user' && typeof e.message?.content === 'string') { start = i; break; }
    if (e.type === 'user' && Array.isArray(e.message?.content) && e.message.content.some((c) => c.type === 'text')) { start = i; break; }
  }
  const turn = entries.slice(start + 1).filter((e) => e.type === 'assistant');
  const parts = turn.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []));
  const tools = parts.filter((c) => c.type === 'tool_use').length;
  const last = [...turn].reverse().map((e) => (e.message?.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n')).find((t) => t.trim()) || '';
  const m = last.match(CLAIM);
  if (!m) return null;
  if (!tools) return `TRUTH RULE (CLAUDE.md): reply says "${m[0]}" but no tool ran this turn. Check the real source now, or say "I haven't checked".`;
  if (!PROOF.test(last)) return `TRUTH RULE (CLAUDE.md): reply says "${m[0]}" without naming its proof. Add the URL, file or command you read, or say "I haven't checked".`;
  return null;
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/').replace(/^\//, '')}` || process.argv[1]?.endsWith('hook-truth.mjs')) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c)).on('end', () => {
    try {
      const inp = JSON.parse(raw || '{}');
      if (inp.stop_hook_active) return; // second pass after a block: let the corrected reply through
      const entries = readFileSync(inp.transcript_path, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return {}; } });
      const why = check(entries);
      if (why) process.stdout.write(JSON.stringify({ decision: 'block', reason: why }));
    } catch { /* never break the session on a hook error */ }
  });
}
