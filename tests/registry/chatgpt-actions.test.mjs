// ChatGPT answers turn into actions, not reading (owner 12-10: "I don't want just a debate. We need actions after.").
// Every answer file from 2026-12-10 on needs rows in docs/chatgpt-prompts/actions.json; every row decided; todo only goes down.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../../', import.meta.url);
const dir = new URL('docs/chatgpt-prompts/', root);
const { answers } = JSON.parse(readFileSync(new URL('actions.json', dir), 'utf8'));
const TODO_MAX = 14; // 12-21 E3 done -1 (nine persona runs). 12-21 +1 explorer answer (E3 persona runs). 12-21 L1 done -1 (Mike approved KartaView photos). 12-21 +4 go-live review (L1 L2 L3 L5, all owner). 12-21 R5 done -1 (all 26 layers used by fresh critics, desktop). 12-21 R6 recorded -1 (identity record, no equality proof). 12-21 +5 (R4 R5 R6 R7 evidence checks, R9 real phone), R4 done same day -1. 12-20 +4 (final review F3 F4 F5 F6: real phone, which pages to index, camera speed, provider licences). 12-14 -2 (G1 G2 decided: engine look kept). 12-14 +4 (every-layer-screenshots G1 G2 G6 G7). 12-13 -2 (W3 W4). 12-13 +4 (layer-walkthrough W3 W4 W6 W7). 12-12 overnight -22 (owner: do the rest, no questions; defaults in SPEC). 12-12: +5 reopened A1 A2 P1 A8 P8 (outcome false: audit 12-12, coverage.json), T02 -1 (A2), T5 -1 (A1), T14b -1 (M11), T09r3 -1 (A8), T08 -1 (A7), T18 +5 (round2-attack A1 A2 A7 A8 A9), T15 -1 (H3), T14 -3 (Q5, Q7, S11), T13 -1 (Q14), T12b -2 (Q9, Q10), T10 -1 (M9), T09 +9 rows, T11 -2 (P2, D1), T12 -3 (P3, G8, G15), T06 -1 (M10), P1 -1, T13 -1 (P4), T17 -1 (P12), T18 -1 (P14), T09 -1 (M7) // ratchet: lower it as rows are done; raise it only by the rows of a NEW answer file

// 1. every answer since the rule started has an action list
// an answer is a *-answer.md file, or a packet with the answer appended under "# ANSWER" (hook blocks new .md files)
const files = readdirSync(dir).filter((f) => /\.md$/.test(f) && f.slice(0, 10) >= '2026-12-10' && (/-answer\.md$/.test(f) || /^# ANSWER/m.test(readFileSync(new URL(f, dir), 'utf8'))));
for (const f of files) assert.ok(answers[f]?.length, `${f}: ChatGPT answer with no action rows in actions.json (turn each recommendation into do/reject/owner)`);
// T18 12-12: from the round-2 attack on, a packet must ask the GAP CHECK and its answer must carry one (12-12 rate-limits answer skipped it unseen).
for (const f of files.filter((f) => f >= '2026-12-12-round2')) {
  const [ask, ans = ''] = readFileSync(new URL(f, dir), 'utf8').split(/^# ANSWER/m);
  assert.match(ask, /GAP CHECK before you answer/, `${f}: packet lacks the GAP CHECK block`);
  assert.match(ans, /GAP CHECK/i, `${f}: answer has no GAP CHECK section (ask again before acting)`);
}
// 2. every row decided, rejects explain why, done rows point at something real
let todo = 0;
for (const [f, rows] of Object.entries(answers)) {
  assert.ok(existsSync(new URL(f, dir)), `actions.json names missing answer ${f}`);
  for (const r of rows) {
    assert.ok(r.id && r.item, `${f}: row needs id and item`);
    assert.ok(['do', 'reject', 'owner'].includes(r.decision), `${f} ${r.id}: decision must be do, reject or owner`);
    assert.ok(['done', 'todo'].includes(r.status), `${f} ${r.id}: status must be done or todo`);
    if (r.decision !== 'do') assert.ok(r.reason?.length > 20, `${f} ${r.id}: ${r.decision} needs a real reason`);
    if (r.decision === 'do') assert.ok(r.ref, `${f} ${r.id}: a 'do' row names the rule, file or test that carries it`);
    // 12-21 bug hunt P11-F2: a done row may not cite a proof file that is gone, unless it says so ("deleted")
    if (r.status === 'done' && r.ref && !r.deleted) {
      const gone = (r.ref.match(/[\w.-]+(?:\/[\w.-]+)+\.(?:mjs|js|json|md|yml|astro|css|txt)\b/g) || []).filter((x) => !existsSync(new URL(x, root)));
      assert.deepEqual(gone, [], `${f} ${r.id}: done, but its proof file is missing (restore it, or add a "deleted" note)`);
    }
    if (r.status === 'todo') todo++;
  }
}
assert.equal(todo, TODO_MAX, `ratchet: ${todo} todo action rows, TODO_MAX ${TODO_MAX}. Finish rows to lower it.`);
assert.ok(readFileSync(new URL('plan.md', root), 'utf8').includes('docs/chatgpt-prompts/actions.json'), 'plan.md must point to docs/chatgpt-prompts/actions.json');
console.log(`chatgpt-actions: ${files.length} answer(s), ${todo} todo rows`);
// Owner 12-11 "add that to the workflow": every open master prompt (P rows) must sit in plan.md, so none waits unseen.
const plan = readFileSync(new URL('plan.md', root), 'utf8');
for (const r of answers['2026-12-10-be-like-gev-master-answer.md'].filter((r) => /^P\d+$/.test(r.id) && r.status === 'todo'))
  assert.match(plan, new RegExp(`\\b${r.id}\\b`), `master prompt ${r.id} is open but not in plan.md`);
// T17 12-12: Q16 (rival audit incl. 390 px) may only be done once its packet records a phone view actually seen.
const q16 = Object.values(answers).flat().find((r) => r.id === 'Q16');
const q16doc = readFileSync(new URL('2026-12-07-godsviewai-audit.md', dir), 'utf8');
assert.match(q16doc, /Refresh 2026-12-12/, 'Q16: dated refresh section missing from the audit packet');
if (q16.status === 'done') assert.match(q16doc, /390 px phone seen/, 'Q16 done but no 390 px phone view recorded');
