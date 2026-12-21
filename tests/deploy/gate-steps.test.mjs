// T2 (12-12): a gating step in the deploy must fail its job. Job-level continue-on-error stays (owner 2026-11-29: no failure email);
// ops/harness/ci-state.mjs reads JOB conclusions, so a failed gate still shows. A step-level continue-on-error on a gate would hide it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const GATES = ['Gates that must pass before anything deploys', 'Check the build that is uploaded', 'node ops/harness/page-gate.mjs', 'The live domain must load', 'Live pages show no banned brand words']; // 12-16: 'Map result' left with the static map; the live brand check is a gate

export function hiddenGates(yml) {
  const steps = yml.split(/\n\s{6}- /).slice(1).map((s) => s.split(/\n {0,4}(?=[\w#])/)[0]); // ponytail: text split on step starts, cut at the next job (12-14: the chain job's continue-on-error was read as Map result's)
  return GATES.filter((g) => { const s = steps.find((x) => x.includes(g)); return !s || /\n\s+continue-on-error:\s*true/.test(s.split('\n      - ')[0]) || /^continue-on-error/.test(s); });
}

test('deploy gates have no step-level continue-on-error', () => {
  assert.deepEqual(hiddenGates(readFileSync(new URL('../../.github/workflows/production.yml', import.meta.url), 'utf8')), []);
});

test('a job after the last gate does not leak its continue-on-error into the gate', () => {
  const yml = 'jobs:\n  d:\n    steps:\n      - name: Map result\n        run: x\n  chain:\n    continue-on-error: true\n';
  assert.ok(!hiddenGates(yml).includes('Map result'));
});

test('guard catches a hidden gate (fails without the regex)', () => {
  const bad = 'jobs:\n  d:\n    steps:\n      - name: Gates that must pass before anything deploys\n        continue-on-error: true\n        run: x\n';
  assert.ok(hiddenGates(bad).includes('Gates that must pass before anything deploys'));
});
