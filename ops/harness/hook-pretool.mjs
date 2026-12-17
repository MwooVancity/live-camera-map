// Claude Code PreToolUse hook: refuse any write under gev/. Reads the hook JSON on stdin. Exit 2 = blocked.
// Reads of gev/ are fine. Set GEV_BASELINE=1 to allow the baseline script's npm install inside gev/.
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === resolve(process.argv[1]).toLowerCase()) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c));
  process.stdin.on('end', () => {
    let j = {};
    try { j = JSON.parse(raw); } catch { process.exit(0); }
    const msg = decide(j.tool_name, j.tool_input || {}) || overBudget(j.tool_name, j.tool_input || {}, slowNow())
      || (j.tool_input?.run_in_background ? oneBackground(j.tool_input, lastBg(), procs()) : null);
    if (!msg && j.tool_input?.run_in_background) { mkdirSync(dirname(BG), { recursive: true }); writeFileSync(BG, JSON.stringify({ command: j.tool_input.command, started: new Date().toISOString() })); }
    if (msg) { console.error(`BLOCKED by ops/harness/hook-pretool.mjs: ${msg}`); process.exit(2); }
  });
}

// One background job max (owner 12-07; failures.jsonl 2026-12-11: a 2nd job started while deploy-chain ran).
// The hook records each allowed background command in ops/logs/bg-job.json; a new one is blocked while that command is
// still in the OS process list. ponytail: matches on the command's longest word; a job whose words never reach argv
// (pure shell builtins) is not seen. Process list unreadable = no block.
const BG = resolve(ROOT, 'ops/logs/bg-job.json');
const lastBg = () => { try { return JSON.parse(readFileSync(BG, 'utf8')).command || null; } catch { return null; } };
const procs = () => { try {
  return (process.platform === 'win32'
    ? execFileSync('powershell', ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object CommandLine'], { encoding: 'utf8', timeout: 15000 })
    : execFileSync('ps', ['-eo', 'args'], { encoding: 'utf8' })).split(/\r?\n/);
} catch { return []; } };
export function oneBackground(input, prev, lines) {
  if (!input.run_in_background || !prev) return null;
  const key = prev.replace(/^\s*cd\s+\S+\s*(&&|;)\s*/, '').split(/\s+/).map((w) => w.replace(/^["']+|["']+$/g, '')).sort( // ponytail: skip the cd target; every repo process carries the repo path (12-17 stale block)
    (a, b) => b.length - a.length)[0];
  if (!key || key.length < 4 || !lines.some((l) => l && l.includes(key))) return null;
  return `one background job max: "${prev.slice(0, 120)}" is still running. Wait for its finish notice (or stop it) before starting another.`;
}

// 5-step gate B (ChatGPT 2026-12-06-enforce-five-step.md): while a deploy is over its time budget, no NEW feature files
// (pages, components, importers, workflows). Edits to existing files stay allowed, so the slow job itself can be fixed.
// The slow list is the prompt hook's cache (ops/logs/ci-state.json, from GitHub's own job times); missing cache = no block.
const slowNow = () => { try { return JSON.parse(readFileSync(resolve(ROOT, 'ops/logs/ci-state.json'), 'utf8')).slow || []; } catch { return []; } };
export function overBudget(tool, input, slow, exists = existsSync) {
  if (tool !== 'Write' || !slow.length || typeof input.file_path !== 'string') return null;
  const full = resolve(ROOT, input.file_path), rel = relative(ROOT, full).replaceAll('\\', '/');
  if (exists(full) || !/^(site\/src\/(pages|components)|ops\/importers|\.github\/workflows)\//.test(rel)) return null;
  return `SLOW DEPLOY (${slow.join(', ')}): no new features until it is back under budget. Measure its steps and cut them first (edits to existing files are allowed).`;
}

// Owner 2026-12-09 after overpass-api.de banned our IP ("You almost got us banned from everything"):
// 1) [replaced 2026-12-12, see below] no public Overpass; 2) no looped downloads from someone else's server
// unless the command carries "RATE-OK: <published limit + URL>" proving we stay under that source's own written limit.
// owner 2026-12-10 "Yeah, try it. Gently test it.": overpass.kumi.systems (a separate operator) is allowed, but only with RATE-OK naming its published limit
// owner 2026-12-12 (new IP, "This is an operator decision. Delete the old rules."): public Overpass allowed again on the same
// gentle terms as Private.coffee: RATE-OK in the command, one query at a time, never retry 429/403.
export const OVERPASS_ALLOWED = /overpass\.kumi\.systems|overpass\.private\.coffee|overpass-api\.de|overpass\.openstreetmap\.(fr|ru)|maps\.mail\.ru\/osm|overpass\.osm\.ch/i; // Private.coffee terms read 2026-12-10: commercial use allowed, be kind, notify before >10 req/s or >10 at once
export function politeness(tool, input) {
  const text = ['Bash', 'PowerShell'].includes(tool) ? String(input.command || '') : ['Write', 'Edit'].includes(tool) ? String(input.content || input.new_string || '') : '';
  if (!text) return null;
  if (OVERPASS_ALLOWED.test(text) && ['Bash', 'PowerShell'].includes(tool) && !/RATE-OK:\s*\S+/.test(text)) return 'Overpass is allowed only gently: put "RATE-OK: <its published limit + URL>" in the command, one query at a time, stop on any 429/403.';
  const loop = /(\bfor\s+\S+\s+in\b|\bwhile\s*[[(:]|\bwhile\s+(true|read)\b|\bforeach\b|ForEach-Object|\bfor\s*\()[\s\S]*\b(curl|wget|Invoke-WebRequest|iwr|fetch)\b/i.test(text) && /https?:\/\/(?!localhost|127\.0\.0\.1)/i.test(text);
  if (['Bash', 'PowerShell'].includes(tool) && loop && !/RATE-OK:\s*\S+/.test(text)) return 'looped downloads from another server need "RATE-OK: <the source\'s published rate limit + URL>" in the command, read this session. No limit published = one request at a time, one try, stop on any 429/403/ban text.';
  // adsb.lol answered 429 after repeated local importer runs (12-08): importers run on the CI schedule; a hand run states its budget.
  if (['Bash', 'PowerShell'].includes(tool) && /(^|[;&|(]\s*)node\s+(?!--test)\S*ops[\\/]importers[\\/]/.test(text) && !/RATE-OK:\s*\S+/.test(text)) return 'importers run on the CI schedule. A hand run needs "RATE-OK: <why one more run is within the source\'s limit>" in the command; never loop it.';
  return null;
}

export function decide(tool, input) {
  const p = politeness(tool, input); if (p) return p;
  const inGev = (p) => typeof p === 'string' && /(^|[\\/])gev[\\/]/i.test(p.replace(/^\.[\\/]/, ''));
  if (['Edit', 'Write', 'NotebookEdit'].includes(tool) && inGev(input.file_path || input.notebook_path)) {
    return 'gev/ is immutable. Explain the blocker to Mike and use an external workaround.';
  }
  // Owner 2026-11-28: "why do we keep creating different files instead of just adding it to PlanMD? That needs to be a hard rule".
  // A NEW .md file in this project is refused, except the ChatGPT packets, the archive and one-page site docs that already exist.
  if (tool === 'Write' && typeof input.file_path === 'string' && /\.md$/i.test(input.file_path)) {
    const full = resolve(ROOT, input.file_path), rel = relative(ROOT, full).replaceAll('\\', '/');
    // 2026-12-11 owner approved six planning documents ("ok. do it all"): SPEC.md and ARCHITECTURE.md join plan.md and CLAUDE.md.
    if (!rel.startsWith('..') && !isAbsolute(rel) && !/^docs\/(archive|chatgpt-prompts|verifications|source-audits)\//.test(rel) && !/^(SPEC|ARCHITECTURE|EDGE-CASES|DESIGN)\.md$/.test(rel) /* 12-13 owner: edge-case log; 12-16 owner: master design for every page */ && !existsSync(full)) {
      return 'no new .md files. Tasks and decisions go in plan.md (one line each); long evidence goes at the end of its packet in docs/chatgpt-prompts/.';
    }
  }
  if ((tool === 'Bash' || tool === 'PowerShell') && typeof input.command === 'string') {
    // 12-12 rules audit: commit-message text (-m "...") and heredoc bodies are words, not paths; a message that names an engine
    // file blocked plain commits. They are removed before looking for an engine path next to a write.
    const c = String(input.command).replace(/<<-?\s*['"]?(\w+)['"]?[^\n]*\n[\s\S]*?\n\s*\1\b/g, '').replace(/\s-m\s+("[^"]*"|'[^']*')/g, ' -m MSG');
    if (process.env.GEV_BASELINE === '1') return null;
    const touchesGev = /(^|[\s"'=(\\/])gev([\\/]|[\s"';&)]|$)/i.test(c);
    const writes = /\b(rm|mv|cp|touch|mkdir|tee|patch|truncate|ln|perl|dd|unzip|rsync)\b|sed\s+(-\w+\s+)*-\w*i|open\([^)]*['"][wa]b?['"]|>>?\s*\S*gev|git\s+(-C\s+\S*gev\s+)?(checkout|reset|apply|commit|clean|restore|stash|merge|rebase|update-index|add|rm|config|gc|prune|worktree|submodule|fetch|pull)|\b(Add-Content|Set-Content|Out-File|Remove-Item|Move-Item|Copy-Item|New-Item|Clear-Content|Rename-Item|Set-ItemProperty)\b|(append|write)File(Sync)?|createWriteStream|\b(rmSync|unlinkSync|renameSync|copyFileSync|mkdirSync)\b|npm\s+(install|i|ci|update)\b|prettier\s+--write|eslint\s+--fix/.test(c);
    // fresh clone of gev is allowed only as the initial setup: git clone ... gev
    const cloneOnly = /^\s*git\s+clone\s+\S+\s+gev\s*$/.test(c);
    if (touchesGev && writes && !cloneOnly) return 'command writes inside gev/. gev/ is immutable.';
  }
  return null;
}
