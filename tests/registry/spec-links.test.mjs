// SPEC.md is the top document (owner approved 2026-12-11, docs/chatgpt-prompts/2026-12-11-spec-and-infra-answer.md).
// Every plan task and hard rule must point at a SPEC requirement id. Run: node --test tests/registry/spec-links.test.mjs
import test from 'node:test';
import assert from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';

const at = (f) => new URL('../../' + f, import.meta.url);
const read = (f) => readFileSync(at(f), 'utf8');

test('SPEC.md links: plan tasks, hard rules and actions name real S ids; no duplicate ids', () => {
  assert.ok(existsSync(at('SPEC.md')), 'SPEC.md missing: owner approved writing it 2026-12-11');
  const ids = read('SPEC.md').split(/\r?\n/).map((l) => /^(?:- \*\*|### )(S\d+)\b/.exec(l)?.[1]).filter(Boolean);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dup, [], 'duplicate SPEC ids');
  const known = new Set(ids);
  const plan = read('plan.md').split(/\r?\n/).filter((l) => /^\d+[a-z]?\.\s/.test(l));
  const bad = plan.filter((l) => !/^\d+[a-z]?\.\s+(OWNER|WAITING)\b/.test(l) && !(l.match(/\bS\d+\b/g) || []).some((s) => known.has(s)));
  assert.deepEqual(bad, [], 'plan.md tasks without a SPEC id (or OWNER/WAITING)');
  const rules = JSON.parse(read('ops/harness/hard-rules.json')).rules.filter((r) => !known.has(r.spec)).map((r) => r.id);
  assert.deepEqual(rules, [], 'hard rules without a "spec" field naming a SPEC id');
  const rows = JSON.parse(read('docs/chatgpt-prompts/actions.json'));
  const list = Array.isArray(rows) ? rows : Object.values(rows.answers || rows).flat().filter((r) => r && typeof r === 'object');
  assert.ok(list.length > 50, 'actions.json rows were not found (' + list.length + ')');
  const badRows = list.filter((r) => r.spec && !known.has(r.spec)).map((r) => r.id);
  assert.deepEqual(badRows, [], 'actions.json rows whose "spec" names no SPEC id');
});
