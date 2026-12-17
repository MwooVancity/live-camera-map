import { test } from 'node:test';
import assert from 'node:assert/strict';
import { broken } from './check.mjs';
const now = Date.parse('2026-12-17T03:00:00Z');
const run = (workflowName, event, mins, conclusion = 'success') => ({ databaseId: 1, workflowName, event, status: 'completed', conclusion, createdAt: '2026-12-17T01:00:00Z', startedAt: '2026-12-17T01:00:00Z', updatedAt: new Date(Date.parse('2026-12-17T01:00:00Z') + mins * 60000).toISOString() });
test('a 28-min hand deploy and a 150-min rebuild-chain break the budget (the real 12-16 waste)', () => {
  const out = broken([run('production', 'workflow_dispatch', 28), run('rebuild-chain', 'workflow_dispatch', 150)], now);
  assert.ok(out.some((l) => /deploy .* 28 min, budget 10/.test(l)) && out.some((l) => /rebuild-chain .* 150 min/.test(l)) && out.some((l) => /Actions used/.test(l)));
});
test('a 6-min hand deploy and a 25-min daily deploy pass', () => assert.deepEqual(broken([run('production', 'workflow_dispatch', 6), run('production', 'schedule', 25)], now), []));
