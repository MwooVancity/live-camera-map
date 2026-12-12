// Claude Code PreToolUse hook: refuse any write under gev/. Reads the hook JSON on stdin. Exit 2 = blocked.
// Reads of gev/ are fine. Set GEV_BASELINE=1 to allow the baseline script's npm install inside gev/.
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { editVerdict } from './gev-first.mjs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === resolve(process.argv[1]).toLowerCase()) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c));
  process.stdin.on('end', () => {
    let j = {};
    try { j = JSON.parse(raw); } catch { process.exit(0); }
    const msg = decide(j.tool_name, j.tool_input || {}) || editVerdict(j) || overBudget(j.tool_name, j.tool_input || {}, slowNow());
    if (msg) { console.error(`BLOCKED by ops/harness/hook-pretool.mjs: ${msg}`); process.exit(2); }
  });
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
// 1) no public Overpass servers, ever (ours on the Hetzner server only); 2) no looped downloads from someone else's server
// unless the command carries "RATE-OK: <published limit + URL>" proving we stay under that source's own written limit.
// owner 2026-12-10 "Yeah, try it. Gently test it.": overpass.kumi.systems (a separate operator) is allowed, but only with RATE-OK naming its published limit
export const OVERPASS_ALLOWED = /overpass\.kumi\.systems|overpass\.private\.coffee/i; // same operator (Private.coffee); terms read 2026-12-10: commercial use allowed, be kind, notify before >10 req/s or >10 at once
export const PUBLIC_OVERPASS = /overpass-api\.de|overpass\.openstreetmap\.(fr|ru)|maps\.mail\.ru\/osm|overpass\.osm\.ch/i;
export function politeness(tool, input) {
  const text = ['Bash', 'PowerShell'].includes(tool) ? String(input.command || '') : ['Write', 'Edit'].includes(tool) ? String(input.content || input.new_string || '') : '';
  if (!text) return null;
  if (OVERPASS_ALLOWED.test(text) && ['Bash', 'PowerShell'].includes(tool) && !/RATE-OK:\s*\S+/.test(text)) return 'the Private.coffee Overpass is allowed only gently: put "RATE-OK: <its published limit + URL>" in the command, one query at a time, stop on any 429/403.';
  if (PUBLIC_OVERPASS.test(text) && !/ops[\\/]harness[\\/]/.test(String(input.file_path || ''))) return 'public Overpass servers are banned (they banned our IP 2026-12-09). Use our own OSM extract or Overpass on the Hetzner server, or Wikidata.';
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
    if (!rel.startsWith('..') && !isAbsolute(rel) && !/^docs\/(archive|chatgpt-prompts)\//.test(rel) && !/^(SPEC|ARCHITECTURE)\.md$/.test(rel) && !existsSync(full)) {
      return 'no new .md files. Tasks and decisions go in plan.md (one line each); long evidence goes at the end of its packet in docs/chatgpt-prompts/.';
    }
  }
  if ((tool === 'Bash' || tool === 'PowerShell') && typeof input.command === 'string') {
    const c = input.command;
    if (process.env.GEV_BASELINE === '1') return null;
    const touchesGev = /(^|[\s"'=(\\/])gev([\\/]|[\s"';&)]|$)/i.test(c);
    const writes = /\b(rm|mv|cp|touch|mkdir|tee|patch|truncate|ln|perl|dd|unzip|rsync)\b|sed\s+(-\w+\s+)*-\w*i|open\([^)]*['"][wa]b?['"]|>>?\s*\S*gev|git\s+(-C\s+\S*gev\s+)?(checkout|reset|apply|commit|clean|restore|stash|merge|rebase|update-index|add|rm|config|gc|prune|worktree|submodule|fetch|pull)|\b(Add-Content|Set-Content|Out-File|Remove-Item|Move-Item|Copy-Item|New-Item|Clear-Content|Rename-Item|Set-ItemProperty)\b|(append|write)File(Sync)?|createWriteStream|\b(rmSync|unlinkSync|renameSync|copyFileSync|mkdirSync)\b|npm\s+(install|i|ci|update)\b|prettier\s+--write|eslint\s+--fix/.test(c);
    // fresh clone of gev is allowed only as the initial setup: git clone ... gev
    const cloneOnly = /^\s*git\s+clone\s+\S+\s+gev\s*$/.test(c);
    if (touchesGev && writes && !cloneOnly) return 'command writes inside gev/. gev/ is immutable.';
  }
  return null;
}
