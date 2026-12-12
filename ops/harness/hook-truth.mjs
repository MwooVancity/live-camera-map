// Stop hook: Truth rule (owner 2026-12-08 "Why did you lie? I never want you to lie again. Make sure it's enforced.").
// Blocks a final reply that makes a claim ("can't", "doesn't exist", "no data", "done", "fixed", "working", "live", "pushed")
// unless this turn ran at least one tool AND the reply names its proof (URL, file path, `command` or commit hash).
// ponytail: word match, not meaning; a claim worded another way slips through. Add words to CLAIM when one does.
import { readFileSync } from 'node:fs';

export const CLAIM = /\b(can'?t|cannot|impossible|does ?n[o']t exist|doesn'?t exist|no data|not available|(is|are|now) (done|fixed|working|live)|it works|pushed|verified)\b/i;
export const PROOF = /(https?:\/\/\S+|[\w./-]+\.(mjs|js|json|astro|md|ts|css|txt|yml|html)\b|`[^`]+`|\b[0-9a-f]{7,40}\b)/i;

// Owner 2026-12-12: "Do we have enforcements to actually act upon edge cases and 5-step principle, or are you just naming
// them, then breezing by?" An edge case named in a reply must point at where it is tracked or how it was fixed, or it is
// forgotten next session. TRACKED = plan item, SPEC/rule/action id, mistake log, or a commit hash.
export const TRACKED = /(plan\.md|plan item \d+|actions\.json|failures\.jsonl|hard-rules|\bSPEC S\d+|\bS\d{1,2}\b|\bR\d{1,2}[a-c]?\b|\b[MPDG]\d{1,2}\b|\b[0-9a-f]{7,40}\b|fixed in |owner decides)/i;
export function untrackedEdges(text) {
  const m = text.match(/edge cases?[^\n]*\n([\s\S]*?)(\n\s*\n(?!\s*[-*] )|\n\*\*|\n#|$)/i);
  if (!m) return [];
  return m[1].split('\n').filter((l) => /^\s*[-*] \S/.test(l)).filter((l) => !TRACKED.test(l)).map((l) => l.trim().slice(0, 80));
}
export function emptyDelete(text) {
  const m = text.match(/^\s*2\.?\s*\**delete\**:?([^\n]*)/im);
  return m && !/[\w./-]+\.(mjs|js|json|md|yml|astro|sh)\b|deleted|removed|archived|nothing to delete because|\bno .+ because\b|[0-9a-f]{7}/i.test(m[1]) ? m[0].trim().slice(0, 80) : null;
}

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
  const loose = untrackedEdges(last);
  if (loose.length) return `EDGE CASES NOT TRACKED: ${loose.length} edge case(s) name no plan item, SPEC/rule/action id, failures.jsonl row or fixing commit: "${loose[0]}". Add each to plan.md or docs/chatgpt-prompts/actions.json (or fix it) and cite it.`;
  const del = emptyDelete(last);
  if (del) return `5-STEP DELETE IS EMPTY: "${del}". Name what was deleted (file or commit), or "nothing to delete because <reason>".`;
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
