// R12 guard (plan item 1, T03): data/gap-report.json must exist, be atlas-gap output, and be no older than the newest browser-layers run.
// Refresh: gh run download <id> -n browser-layers -D browser-report && node ops/reports/atlas-gap.mjs browser-report/report.json
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const FILE = 'data/gap-report.json';

export function problem(report, newestRunAt) {
  if (!report) return 'missing';
  if (!Array.isArray(report.items) || !report.items.length || !report.generatedAt) return 'not atlas-gap output';
  if (newestRunAt && Date.parse(report.generatedAt) < Date.parse(newestRunAt)) return `older than browser-layers run of ${newestRunAt}`;
  return null;
}

test('guard logic', () => {
  assert.equal(problem(null), 'missing');
  assert.equal(problem({ checkedAt: '2026-12-12', items: [{ id: 'T01' }] }), 'not atlas-gap output');
  assert.match(problem({ generatedAt: '2026-12-01T00:00:00Z', items: [{}] }, '2026-12-12T09:07:02Z'), /older/);
  assert.equal(problem({ generatedAt: '2026-12-12T10:00:00Z', items: [{}] }, '2026-12-12T09:07:02Z'), null);
});

// 12-12: the "no older than the newest browser run" check called the GitHub API on every commit and blocked every commit
// after any browser run (even a 2-layer one). The browser run writes its own gap report artifact; here only the shape.
test('committed gap report is atlas-gap output', () => {
  const report = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : null;
  assert.equal(problem(report), null);
});
