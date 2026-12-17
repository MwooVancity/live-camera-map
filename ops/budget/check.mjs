// Musk 5-step as numbers (owner 12-17). Reads the last 24 h of real GitHub runs and lists every budget broken.
// Usage: node ops/budget/check.mjs  (needs gh). Exit 1 when any budget is broken.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const B = JSON.parse(readFileSync(new URL('./budgets.json', import.meta.url), 'utf8'));
const min = (r) => (Date.parse(r.updatedAt) - Date.parse(r.startedAt || r.createdAt)) / 60000;

export function broken(runs, now = Date.now()) {
  const day = runs.filter((r) => r.status === 'completed' && now - Date.parse(r.createdAt) < 864e5);
  const out = [];
  for (const r of day) {
    const m = Math.round(min(r));
    if (r.workflowName === B.deployMinutes.workflow) {
      const cap = r.event === 'schedule' ? B.deployMinutes.schedule : B.deployMinutes.hand;
      if (m > cap) out.push(`deploy ${r.databaseId} (${r.event}) took ${m} min, budget ${cap}`);
    } else if (m > B.workflowMinutes) out.push(`${r.workflowName} ${r.databaseId} took ${m} min, budget ${B.workflowMinutes}`);
  }
  const total = Math.round(day.reduce((s, r) => s + min(r), 0));
  if (total > B.actionsMinutesPerDay) out.push(`Actions used ${total} min in 24 h, budget ${B.actionsMinutesPerDay}`);
  const failed = day.filter((r) => r.conclusion === 'failure').length;
  if (failed > B.failedRunsPerDay) out.push(`${failed} failed runs in 24 h, budget ${B.failedRunsPerDay}`);
  return out;
}

if (import.meta.url === `file://${process.argv[1].replaceAll('\\', '/').replace(/^\/?/, '/')}` || process.argv[1]?.endsWith('check.mjs')) {
  const runs = JSON.parse(execFileSync('gh', ['run', 'list', '--limit', '300', '--json', 'databaseId,workflowName,event,status,conclusion,createdAt,startedAt,updatedAt'], { encoding: 'utf8' }));
  const out = broken(runs);
  console.log(out.length ? `BUDGET BROKEN (${out.length}):\n- ` + out.join('\n- ') : 'all budgets met');
  process.exit(out.length ? 1 : 0);
}
