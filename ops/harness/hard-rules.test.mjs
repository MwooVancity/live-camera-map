// Rules live in tests, not in heads (owner 12-10). Checks ops/harness/hard-rules.json:
// a 'built' rule's guard file must exist; 'todo' rules may only go down; plan.md must point here.
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../../', import.meta.url);
const { rules } = JSON.parse(readFileSync(new URL('ops/harness/hard-rules.json', root), 'utf8'));
const TODO_MAX = 1; // ratchet: lower it when a rule is built; never raise it

const ids = new Set();
for (const r of rules) {
  assert.ok(!ids.has(r.id), `duplicate rule id ${r.id}`); ids.add(r.id);
  assert.ok(['built', 'todo'].includes(r.status), `${r.id}: status must be built or todo`);
  assert.ok(r.rule && r.guard && r.catches, `${r.id}: needs rule, guard and catches`);
  if (r.status === 'built') assert.ok(existsSync(new URL(r.guard, root)), `${r.id} says built but its guard ${r.guard} does not exist`);
  if (r.status === 'todo') assert.ok(!existsSync(new URL(r.guard, root)), `${r.id}: ${r.guard} exists; mark it built and lower TODO_MAX`);
}
const todo = rules.filter((r) => r.status === 'todo').length;
assert.equal(todo, TODO_MAX, `ratchet: ${todo} todo rules, TODO_MAX is ${TODO_MAX}. Build rules to lower it; never add a todo rule to dodge work.`);
assert.ok(readFileSync(new URL('plan.md', root), 'utf8').includes('ops/harness/hard-rules.json'), 'plan.md must point to ops/harness/hard-rules.json');
console.log(`hard-rules: ${rules.length - todo} built, ${todo} todo`);
