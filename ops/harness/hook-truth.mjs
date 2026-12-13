// Stop hook: Truth rule (owner 2026-12-08 "Why did you lie? I never want you to lie again. Make sure it's enforced.").
// Blocks a final reply that makes a claim ("can't", "doesn't exist", "no data", "done", "fixed", "working", "live", "pushed")
// unless this turn ran at least one tool AND the reply names its proof (URL, file path, `command` or commit hash).
// ponytail: word match, not meaning; a claim worded another way slips through. Add words to CLAIM when one does.
import { readFileSync, appendFileSync } from 'node:fs';

// 12-13 (owner: "make it impossible for you to claim anything"): cause claims slipped through ("aged past its limit", "honest-empty",
// "not a site bug") and a proof never opened this turn counted. Now cause words are claims, and the proof must appear in this turn's tool calls/results.
export const CLAIM = /\b(can'?t|cannot|impossible|does ?n[o']t exist|doesn'?t exist|no data|not available|(is|are|now) (done|fixed|working|live|fine|broken)|it works|works now|pushed|verified|confirmed|proven|because|caused by|the cause|root cause|not a (site )?bug|honest(ly)?[- ]empty|aged (past|out))\b/i;
// a reply may still guess, if it says so: the claim's sentence carries one of these
export const HEDGE = /\b(guess|haven'?t checked|not checked|unverified|unknown|unconfirmed)\b/i;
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
  // 12-13 owner: "I don't want you to make any claim ever, unless it's been tested and logged". Each LINE that claims
  // something (not marked guess) must carry its own proof, and that proof must appear in this turn's tool calls/results.
  const seen = JSON.stringify(entries.slice(start + 1).flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content.filter((c) => c.type === 'tool_use' || c.type === 'tool_result') : []))).toLowerCase();
  const claims = last.split(/\n+/).filter((x) => CLAIM.test(x) && !HEDGE.test(x));
  if (!claims.length) return null;
  if (!tools) return `TRUTH RULE (CLAUDE.md): reply says "${claims[0].match(CLAIM)[0]}" but no tool ran this turn. Test it now, or say "I haven't checked".`;
  const logged = [];
  for (const line of claims) {
    const word = line.match(CLAIM)[0];
    const proofs = [...line.matchAll(new RegExp(PROOF.source, 'gi'))].map((x) => x[0].replace(/`/g, '').toLowerCase());
    if (!proofs.length) return `TRUTH RULE (CLAUDE.md): this line claims "${word}" with no proof on the same line: "${line.trim().slice(0, 120)}". Put the file, URL, command or run id you tested on that line, or mark it "guess".`;
    const hit = proofs.find((p) => seen.includes(p));
    if (!hit) return `TRUTH RULE (CLAUDE.md): this line claims "${word}" but its proof (${proofs.slice(0, 3).join(', ')}) was not read or run this turn: "${line.trim().slice(0, 120)}". Test it now, or mark it "guess".`;
    logged.push({ claim: line.trim().slice(0, 300), proof: hit });
  }
  return { ok: true, logged };
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/').replace(/^\//, '')}` || process.argv[1]?.endsWith('hook-truth.mjs')) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c)).on('end', () => {
    try {
      const inp = JSON.parse(raw || '{}');
      if (inp.stop_hook_active) return; // second pass after a block: let the corrected reply through
      const entries = readFileSync(inp.transcript_path, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return {}; } });
      const why = check(entries);
      if (typeof why === 'string') process.stdout.write(JSON.stringify({ decision: 'block', reason: why }));
      else if (why?.logged?.length) { // every passed claim is logged with its proof (ops/logs/claims.jsonl)
        const at = new Date().toISOString();
        appendFileSync(new URL('../logs/claims.jsonl', import.meta.url), why.logged.map((x) => JSON.stringify({ at, ...x })).join('\n') + '\n');
      }
    } catch { /* never break the session on a hook error */ }
  });
}
