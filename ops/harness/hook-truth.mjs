// Stop hook: Truth rule (owner 2026-12-08 "Why did you lie? I never want you to lie again. Make sure it's enforced.").
// Blocks a final reply that makes a claim ("can't", "doesn't exist", "no data", "done", "fixed", "working", "live", "pushed")
// unless this turn ran at least one tool AND the reply names its proof (URL, file path, `command` or commit hash).
// ponytail: word match, not meaning; a claim worded another way slips through. Add words to CLAIM when one does.
import { readFileSync, appendFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { createHash } from 'node:crypto';

// 12-13 (owner: "make it impossible for you to claim anything"): cause claims slipped through ("aged past its limit", "honest-empty",
// "not a site bug") and a proof never opened this turn counted. Now cause words are claims, and the proof must appear in this turn's tool calls/results.
export const CLAIM = /\b(can'?t|cannot|impossible|does ?n[o']t exist|doesn'?t exist|no data|not available|(is|are|now) (done|fixed|working|live|fine|broken)|it works|works now|pushed|verified|confirmed|proven|because|caused by|the cause|root cause|not a (site )?bug|honest(ly)?[- ]empty|aged (past|out))\b/i;
// a reply may still guess, if it says so: the claim's sentence carries one of these
export const HEDGE = /\b(guess|haven'?t checked|not checked|unverified|unknown|unconfirmed)\b/i;
// verb list is wide on purpose (verifier of 8c850296: "layers work", "layers are OK", "all 26 layers look great" slipped through); lines about git or tests are skipped
export const LAYER_READY = /\blayers?\b(?:\W+\w+){0,8}?\W+(ready|works?|working|ok|okay|live|fixed|good|great|fine|done|healthy|complete[d]?|green|pass(?:es|ed)?|render(?:s|ed)?|all good|look(?:s|ing)? (?:right|good|great|fine))\b/i;
// lines about git or tests, and honest negatives, are not claims that layers are ready
export const LAYER_SKIP = /\b(git|commit(?:ted)?|push(?:ed)?|test(?:s|ed)?|hook|script|branch|merge[d]?|deploy(?:ed)?|not|no\s+layers?|never|yet|isn'?t|aren'?t|n'?t|code|list|toggle|button|file)\b/i; // 12-21 bug hunt P6-5: "no" and "page(s)" no longer skip a line ("All 26 layers are ready, no errors." and "Every layer page works." are claims)
export const LAYER_WALK = /ops\/reports\/layer-walk\/[\w.-]+\/index\.txt/i;
const WALK_PLACEHOLDER = '(a person or critic writes one plain line here)';
export const PROOF = /(https?:\/\/\S+|[\w./-]+\.(mjs|js|json|astro|md|ts|css|txt|yml|html)\b|`[^`]+`|\b[0-9a-f]{7,40}\b)/i;

// Edge cases and the 5-step Delete line are checked by the global Stop hook ~/.claude/hooks/five-step-reply.mjs (verified refs),
// so this hook no longer keeps its own weaker copy.

// What counts as "the layers were looked at" (verifier rounds on 8c850296 and f79c3042 broke every softer rule):
// the named file exists (case-exact), came back inside a TOOL RESULT this turn, is not older than 12 h nor dated in the future,
// has no placeholder, and every layer slug of the site has its own line with a visitor sentence after the slug.
const slugsOf = (cwd) => { try { return [...readFileSync(resolve(cwd, 'site/src/lib/layers.mjs'), 'utf8').matchAll(/slug: '([a-z0-9-]+)'/g)].map((m) => m[1]); } catch { return []; } };
// slug -> the engine layer id the page is about (layers.mjs lists id before slug); the walk's EVIDENCE must name that id
const idsOf = (cwd) => { try { return Object.fromEntries([...readFileSync(resolve(cwd, 'site/src/lib/layers.mjs'), 'utf8').matchAll(/id: '([a-z0-9-]+)', slug: '([a-z0-9-]+)'/g)].map((m) => [m[2], m[1]])); } catch { return {}; } };
export function layerWalkProblem(reply, cwd, resultText) {
  const walk = reply.match(/ops\/reports\/layer-walk\/[\w.-]+\/index\.txt/)?.[0];
  if (!walk || !existsSync(resolve(cwd, walk))) return 'no layer walk file named';
  const file = resolve(cwd, walk), text = readFileSync(file, 'utf8'), age = Date.now() - statSync(file).mtimeMs;
  if (!resultText.includes(text.slice(0, 40).toLowerCase())) return 'the layer walk was not read this turn (a tool result must show it: cat it)';
  if (age > 12 * 3600e3 || age < -60e3) return 'the layer walk is stale or future-dated: walk again';
  if (text.includes(WALK_PLACEHOLDER)) return 'some layers still have no visitor line';
  // owner 12-20: a loaded page and a screenshot is not using the layer: every slug line must say what was USED (clicked, zoomed, toggled) and what the visitor SEES
  const lineOf = (slug) => text.split('\n').find((l) => l.trimStart().startsWith(slug));
  const ok = (slug) => { const l = lineOf(slug); return !!l && /\bused:\s*(?!\|\||sees:)\S/i.test(l) && /\bsees:\s*\S+(?:\s+\S+){4,}/i.test(l); }; // 12-21: a visitor line is at least 5 words
  const missing = slugsOf(cwd).filter((slug) => !ok(slug));
  if (missing.length) return `these layers have no USED: and SEES: line (use the layer, then say what a visitor sees, in 5 words or more): ${missing.slice(0, 6).join(', ')}`;
  // 12-21 rule 12 (ChatGPT review: the AI certified its own work, and the walk once toggled the wrong layer on 23 of 26 pages): the line must carry the
  // EVIDENCE the browser wrote: the layer id of THAT page and the hash of THAT page's picture on disk. Claude can read it, not fake it.
  const ids = idsOf(cwd), dir = dirname(file);
  const bad = slugsOf(cwd).filter((slug) => {
    const m = lineOf(slug)?.match(/\bEVIDENCE layer=(\S+) toggled=(yes|no) errors=(\d+) sha=([0-9a-f]{8})\b/);
    if (!m || (ids[slug] && m[1] !== ids[slug]) || m[2] !== 'yes' || m[3] !== '0') return true; // the browser toggled THIS page's layer off and on, with no page error
    try { return createHash('sha256').update(readFileSync(join(dir, `${slug}.png`))).digest('hex').slice(0, 8) !== m[4]; } catch { return true; }
  });
  return bad.length ? `these layers have no browser EVIDENCE that matches the layer and its picture on disk (the walk writes it; never type it): ${bad.slice(0, 6).join(', ')}. Re-run node ops/reports/layer-walk.mjs` : '';
}
// entries: parsed transcript lines. Returns a reason string to block, or null.
// 12-17 audit #37: a proof must be a result, not a word. A named file must exist on disk (cwd); a bare `backticked` word
// counts only if it is part of a command this turn ran (a tool_use input), not text that merely showed up in some output.
export const FILE = /^[\w./-]+\.(mjs|js|json|astro|md|ts|css|txt|yml|html)$/i;
export function check(entries, cwd = process.cwd()) {
  entries = (Array.isArray(entries) ? entries : []).filter((e) => e && typeof e === 'object'); // a null entry must never crash the hook
  let start = -1;
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i];
    if (e.type === 'user' && typeof e.message?.content === 'string') { start = i; break; }
    if (e.type === 'user' && Array.isArray(e.message?.content) && e.message.content.some((c) => c?.type === 'text')) { start = i; break; }
  }
  const turn = entries.slice(start + 1).filter((e) => e.type === 'assistant');
  const parts = turn.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content.filter(Boolean) : []));
  const tools = parts.filter((c) => c?.type === 'tool_use').length;
  const last = [...turn].reverse().map((e) => (Array.isArray(e.message?.content) ? e.message.content : []).filter((c) => c?.type === 'text').map((c) => c.text).join('\n')).find((t) => t.trim()) || '';
  // 12-13 owner: "I don't want you to make any claim ever, unless it's been tested and logged". Each LINE that claims
  // something (not marked guess) must carry its own proof, and that proof must appear in this turn's tool calls/results.
  const seen = JSON.stringify(entries.slice(start + 1).flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content.filter((c) => c?.type === 'tool_use' || c?.type === 'tool_result') : []))).toLowerCase();
  const resultText = entries.slice(start + 1).flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content.filter((c) => c?.type === 'tool_result').map((c) => (typeof c.content === 'string' ? c.content : Array.isArray(c.content) ? c.content.map((t) => t?.text || '').join('\n') : '')) : [])).join('\n').toLowerCase();
  const ran = JSON.stringify(entries.slice(start + 1).flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content.filter((c) => c?.type === 'tool_use').map((c) => c.input) : []))).toLowerCase();
  // 12-20 owner ("you keep fucking up on whether or not the layers are ready"): a reply may call layers ready, working or good only
  // after the layer walk (ops/reports/layer-walk.mjs) was read this turn: one picture and one plain line per layer, written by someone who looked.
  if (last.split(/\n+/).some((x) => LAYER_READY.test(x) && !LAYER_SKIP.test(x) && !HEDGE.test(x))) {
    const why = layerWalkProblem(last, cwd, resultText);
    if (why) return `LAYER RULE (CLAUDE.md 11): this reply calls layers ready or working, but ${why}. Run node ops/reports/layer-walk.mjs, look at every picture, write a visitor line for EVERY layer slug in ops/reports/layer-walk/<date>/index.txt, cat it this turn and name it, or mark the line "guess".`;
  }
  const claims = last.split(/\n+/).filter((x) => CLAIM.test(x) && !HEDGE.test(x));
  if (!claims.length) return null;
  if (!tools) return `TRUTH RULE (CLAUDE.md): reply says "${claims[0].match(CLAIM)[0]}" but no tool ran this turn. Test it now, or say "I haven't checked".`;
  const logged = [];
  for (const line of claims) {
    const word = line.match(CLAIM)[0];
    const proofs = [...line.matchAll(new RegExp(PROOF.source, 'gi'))].map((x) => ({ p: x[0].replace(/`/g, '').toLowerCase(), tick: x[0].startsWith('`') }))
      .filter(({ p }) => !FILE.test(p) || existsSync(resolve(cwd, p)))
      .filter(({ p, tick }) => !tick || FILE.test(p) || /^[0-9a-f]{7,40}$/.test(p) || /^https?:/.test(p) || ran.includes(p))
      .map(({ p }) => p);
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
        mkdirSync(new URL('../logs/', import.meta.url), { recursive: true }); // ops/logs is gitignored: a fresh clone or worktree has none, and append threw silently
        appendFileSync(new URL('../logs/claims.jsonl', import.meta.url), why.logged.map((x) => JSON.stringify({ at, ...x })).join('\n') + '\n');
      }
    } catch (err) { // never break the session, but leave a trace (audit #36: a silent fail-open looked like "no claims")
      try { mkdirSync(new URL('../logs/', import.meta.url), { recursive: true }); appendFileSync(new URL('../logs/hook-errors.log', import.meta.url), `${new Date().toISOString()} hook-truth ${err?.stack || err}\n`); } catch { /* log dir unwritable */ }
    }
  });
}
