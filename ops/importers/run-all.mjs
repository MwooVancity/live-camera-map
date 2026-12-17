// Runs every importer named in ops/importers/run-all.json, each in its own child process with its own time limit.
// One failing importer never stops the others, and the run says so plainly: every importer ends as ok, FAILED or TIMED OUT, a summary table is printed,
// and the exit code is 1 when any importer that is `required` failed (an importer marked required:false only warns, e.g. a live-conditions feed whose page block hides itself).
// A failed importer keeps its last committed rows (commitSource never writes on failure), so a deploy after a failure still ships the old data.
// Usage: node ops/importers/run-all.mjs [--list] [--only=id,id]
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
// A required importer failing once is a warning; it turns red (error + exit 1) only after STREAK_RED runs failed in a row.
// ponytail: streaks live in one small JSON next to layers.json; it survives runs only if the workflow caches it with layers.json.
export const STREAK_RED = 3;
export const STREAK_FILE = join(ROOT, 'data', 'conditions', 'importer-streaks.json');
const readStreaks = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return {}; } };
export const loadPlan = (file = join(HERE, 'run-all.json')) => JSON.parse(readFileSync(file, 'utf8')).importers;

// Runs one entry. `exec` is injected by the tests; it returns { status, signal, error }.
// Each importer sees only the API keys its own run-all.json row lists in `secrets`; every other row's keys are removed from its env (audit item 47).
export const allSecrets = (plan) => [...new Set(plan.flatMap((e) => e.secrets || []))];
export function childEnv(entry, scrub, env = process.env) {
  const out = { ...env };
  for (const k of scrub) if (!(entry.secrets || []).includes(k)) delete out[k];
  return out;
}
export function runOne(entry, exec = (cmd, args, opts) => spawnSync(cmd, args, opts), scrub = []) {
  const t0 = Date.now();
  const r = exec(process.execPath, [join(ROOT, 'ops', 'importers', entry.script), ...(entry.args || [])], { cwd: ROOT, env: childEnv(entry, scrub), stdio: 'inherit', timeout: (entry.timeoutSec || 120) * 1000, killSignal: 'SIGKILL' });
  const timedOut = r.error?.code === 'ETIMEDOUT' || r.signal === 'SIGKILL';
  const outcome = timedOut ? 'TIMED OUT' : r.status === 0 ? 'ok' : 'FAILED';
  return { id: entry.id, outcome, exit: r.status, seconds: Math.round((Date.now() - t0) / 100) / 10, required: entry.required !== false };
}

export function runAll(plan, { only = null, exec, log = console.log, streaks = {} } = {}) {
  const todo = only ? plan.filter((e) => only.includes(e.id)) : plan;
  if (only && todo.length !== only.length) throw new Error(`unknown importer id in --only (known: ${plan.map((e) => e.id).join(', ')})`);
  const results = todo.map((e) => { log(`--- ${e.id}`); return runOne(e, exec, allSecrets(plan)); });
  for (const r of results) { streaks[r.id] = r.outcome === 'ok' ? 0 : (streaks[r.id] || 0) + 1; r.streak = streaks[r.id]; r.red = r.required && r.streak >= STREAK_RED; }
  log('\nimporter           outcome    exit  seconds  required');
  for (const r of results) log(`${r.id.padEnd(18)} ${r.outcome.padEnd(10)} ${String(r.exit ?? '-').padEnd(5)} ${String(r.seconds).padEnd(8)} ${r.required}`);
  const bad = results.filter((r) => r.outcome !== 'ok');
  const why = (r) => `${r.id} ${r.outcome} (exit ${r.exit ?? 'none'}, ${r.streak} run(s) in a row); its last committed rows stay in place`;
  for (const r of bad) if (process.env.GITHUB_ACTIONS) log(`::${r.red ? 'error' : 'warning'}::${why(r)}`);
  for (const r of bad) log(`${r.red ? 'ERROR' : 'warning'}: ${why(r)}`);
  return { results, failedRequired: bad.filter((r) => r.red).length, streaks };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const plan = loadPlan();
  if (process.argv.includes('--list')) { for (const e of plan) console.log(e.id, e.script, (e.args || []).join(' '), `${e.timeoutSec}s`, e.required === false ? 'optional' : 'required'); process.exit(0); }
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',') || null;
  const streaks = readStreaks(STREAK_FILE);
  const { failedRequired } = runAll(plan, { only, streaks: only ? { ...streaks } : streaks }); // ponytail: an --only rerun in the same job never adds to the streak (verifier 12-17)
  mkdirSync(dirname(STREAK_FILE), { recursive: true }); writeFileSync(STREAK_FILE, JSON.stringify(streaks, null, 1) + '\n');
  process.exitCode = failedRequired ? 1 : 0;
}
