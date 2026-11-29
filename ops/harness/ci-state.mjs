// GitHub sends no failure emails (owner 2026-11-29: "overloading my personal email"), so failures are read here, by the prompt hook.
// Asks GitHub for the job results of the newest commit on main at most once in 20 minutes; offline or slow = says nothing and never blocks.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const CACHE = resolve(dirname(fileURLToPath(import.meta.url)), '../logs/ci-state.json');
const REPO = 'MwooVancity/live-camera-map';

// newest result per job name wins: a later green run clears an older red one
export function failedJobs(runs) {
  const last = new Map();
  for (const r of runs || []) { if (!r || !r.name || !r.completed_at) continue; const k = last.get(r.name); if (!k || r.completed_at > k.completed_at) last.set(r.name, r); }
  return [...last.values()].filter((r) => ['failure', 'timed_out'].includes(r.conclusion)).map((r) => r.name).sort();
}
export function ciLine(now = Date.now(), ask = () => execFileSync('gh', ['api', `repos/${REPO}/commits/main/check-runs?per_page=100`], { encoding: 'utf8', timeout: 4000, stdio: ['ignore', 'pipe', 'ignore'] }), file = CACHE) {
  let c = null; try { c = JSON.parse(readFileSync(file, 'utf8')); } catch { /* first run */ }
  if (!c || !(now - c.at < 20 * 60000)) {
    try { c = { at: now, failed: failedJobs(JSON.parse(ask()).check_runs) }; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(c)); } catch { return ''; }
  }
  return Array.isArray(c.failed) && c.failed.length ? `GITHUB RED on main: ${c.failed.join(', ')}. Find the cause and fix it before other work (no email is sent).` : '';
}
