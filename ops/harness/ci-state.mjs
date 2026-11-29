// GitHub sends no failure emails (owner 2026-11-29: "overloading my personal email"), so failures are read here, by the prompt hook.
// A run with continue-on-error jobs says "success" even when a job failed, so only JOB results count. Asked at most once in 20 minutes;
// offline or slow = says nothing and never blocks.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const CACHE = resolve(dirname(fileURLToPath(import.meta.url)), '../logs/ci-state.json');
// The last 10 commits, 100 suites each: a deploy takes an hour while main moves on, and about 88 scheduled suites a day pile up on the newest commit.
const QUERY = 'query={repository(owner:"MwooVancity",name:"live-camera-map"){ref(qualifiedName:"refs/heads/main"){target{... on Commit{history(first:10){nodes{checkSuites(last:100){nodes{createdAt status workflowRun{workflow{name}} checkRuns(last:6){nodes{name conclusion startedAt completedAt}}}}}}}}}}}';

const MINUTE = 60000;
const ranFor = (c) => Date.parse(c.completedAt) - Date.parse(c.startedAt);
// Cancelled after more than a minute of work = the time limit (or a person); a queued run that was replaced never started.
const bad = (c) => ['FAILURE', 'TIMED_OUT', 'STARTUP_FAILURE'].includes(c.conclusion) || (c.conclusion === 'CANCELLED' && ranFor(c) > MINUTE);
const ran = (s) => s.checkRuns.nodes.some((c) => ['SUCCESS', 'NEUTRAL'].includes(c.conclusion) || bad(c));

// The newest finished run of each WORKFLOW decides (three workflows have a job called "deploy").
export function failedJobs(answer) {
  const last = new Map();
  for (const s of answer.data.repository.ref.target.history.nodes.flatMap((n) => n.checkSuites.nodes)) {
    const w = s.workflowRun?.workflow?.name;
    if (!w || s.status !== 'COMPLETED' || !ran(s)) continue;
    if (!last.has(w) || s.createdAt > last.get(w).createdAt) last.set(w, s);
  }
  return [...last].flatMap(([w, s]) => s.checkRuns.nodes.filter(bad).map((c) => `${w}/${c.name}`)).sort();
}
export function ciLine(now = Date.now(), ask = () => execFileSync('gh', ['api', 'graphql', '-f', QUERY], { encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }), file = CACHE) {
  let c = null; try { c = JSON.parse(readFileSync(file, 'utf8')); } catch { /* first run */ }
  if (!c || !(now - c.at < 20 * MINUTE)) {
    try { c = { at: now, failed: failedJobs(JSON.parse(ask())) }; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(c)); } catch { return ''; }
  }
  return Array.isArray(c.failed) && c.failed.length ? `GITHUB RED on main: ${c.failed.join(', ')}. Find the cause and fix it before other work (no email is sent).` : '';
}
