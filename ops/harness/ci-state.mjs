// GitHub sends no failure emails (owner 2026-11-29: "overloading my personal email"), so failures are read here, by the prompt hook.
// A run with continue-on-error jobs says "success" even when a job failed, so only JOB results count. Asked at most once in 20 minutes;
// offline or slow = says nothing and never blocks.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const CACHE = resolve(dirname(fileURLToPath(import.meta.url)), '../logs/ci-state.json');
// The last 10 commits, newest and oldest 100 suites each: a deploy takes an hour while main moves on, and about 88 scheduled suites a day pile up on the newest commit.
const QUERY = 'query={repository(owner:"MwooVancity",name:"live-camera-map"){ref(qualifiedName:"refs/heads/main"){target{... on Commit{history(first:10){nodes{checkSuites(last:100){nodes{createdAt status workflowRun{workflow{name}} checkRuns(last:6){nodes{name conclusion startedAt completedAt}}}} old:checkSuites(first:100){nodes{createdAt status workflowRun{workflow{name}} checkRuns(last:6){nodes{name conclusion startedAt completedAt}}}}}}}}}}}';

const MINUTE = 60000;
const ranFor = (c) => Date.parse(c.completedAt) - Date.parse(c.startedAt);
// Cancelled after more than a minute of work = the time limit (or a person); a queued run that was replaced never started.
const bad = (c) => ['FAILURE', 'TIMED_OUT', 'STARTUP_FAILURE'].includes(c.conclusion) || (c.conclusion === 'CANCELLED' && ranFor(c) > MINUTE);
// newest 100 and oldest 100 of a commit: the push runs are the oldest, and hourly runs pile up after them
const suites = (answer) => answer.data.repository.ref.target.history.nodes.flatMap((n) => [...n.checkSuites.nodes, ...(n.old?.nodes ?? [])]);
const ran = (s) => s.checkRuns.nodes.some((c) => ['SUCCESS', 'NEUTRAL'].includes(c.conclusion) || bad(c));

// The newest finished run of each WORKFLOW decides (three workflows have a job called "deploy").
export function failedJobs(answer) {
  const last = new Map();
  for (const s of suites(answer)) {
    const w = s.workflowRun?.workflow?.name;
    if (!w || s.status !== 'COMPLETED' || !ran(s)) continue;
    if (!last.has(w) || s.createdAt > last.get(w).createdAt) last.set(w, s);
  }
  return [...last].flatMap(([w, s]) => s.checkRuns.nodes.filter(bad).map((c) => `${w}/${c.name}`)).sort();
}
// Owner 2026-12-06 ("Why didn't you think of this before?"): the site deploy took 44 min ~10 times a day and nobody measured it.
// Newest successful run of each workflow whose job ran past its budget (minutes); the hook asks to question/delete steps.
export const BUDGET_MIN = { production: 25, 'server-deploy': 12 };
export function slowJobs(answer, budget = BUDGET_MIN) {
  const last = new Map();
  for (const s of suites(answer)) {
    const w = s.workflowRun?.workflow?.name;
    if (!w || !(w in budget) || s.status !== 'COMPLETED' || !s.checkRuns.nodes.some((c) => c.conclusion === 'SUCCESS')) continue;
    if (!last.has(w) || s.createdAt > last.get(w).createdAt) last.set(w, s);
  }
  return [...last].flatMap(([w, s]) => s.checkRuns.nodes.filter((c) => c.conclusion === 'SUCCESS' && ranFor(c) > budget[w] * MINUTE)
    .map((c) => `${w}/${c.name} ${Math.round(ranFor(c) / MINUTE)} min (budget ${budget[w]})`)).sort();
}
export function ciLine(now = Date.now(), ask = () => execFileSync('gh', ['api', 'graphql', '-f', QUERY], { encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }), file = CACHE) {
  let c = null; try { c = JSON.parse(readFileSync(file, 'utf8')); } catch { /* first run */ }
  if (!c || !(now - c.at < 20 * MINUTE)) {
    try { const a = JSON.parse(ask()); c = { at: now, failed: failedJobs(a), slow: slowJobs(a) }; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(c)); } catch { return ''; }
  }
  const red = Array.isArray(c.failed) && c.failed.length ? `GITHUB RED on main: ${c.failed.join(', ')}. Find the cause and fix it before other work (no email is sent).` : '';
  const slow = Array.isArray(c.slow) && c.slow.length ? `SLOW DEPLOY: ${c.slow.join(', ')}. Measure its steps, question and delete the slow ones (CLAUDE.md: measure recurring jobs).` : '';
  return [red, slow].filter(Boolean).join(' ');
}
