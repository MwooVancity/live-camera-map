export const meta = {
  name: 'atlas-finish',
  description: 'Finish everything still missing on God\'s Atlas: inventory every open item, do each one with proof, verify, then a completeness critic',
  whenToUse: 'Owner 2026-12-12: "everything done and nothing missing". Run after the deploy and browser-layers rerun finish.',
  phases: [
    { title: 'Inventory', detail: 'one list from plan.md, actions.json, hard-rules, gap report, browser report, failures, chat items' },
    { title: 'Do', detail: 'one task at a time (shared files), each ends in a pushed commit and named proof' },
    { title: 'Verify', detail: 'skeptic re-reads the proof for each task' },
    { title: 'Critic', detail: 'what is still missing; becomes the next round' },
  ],
}

// args: { chat: [strings the owner raised in chat that may not be in any file yet], max: number of tasks this run (default 12) }
const CHAT = (args && args.chat) || []
const MAX = (args && args.max) || 12

const TASKS = {
  type: 'object',
  properties: {
    tasks: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, title: { type: 'string' }, source: { type: 'string' },
      why: { type: 'string' }, steps: { type: 'string' }, proof: { type: 'string' },
      owner: { type: 'boolean' }, blockedBy: { type: 'string' }, order: { type: 'number' },
    }, required: ['id', 'title', 'source', 'steps', 'proof', 'owner', 'order'] } },
  },
  required: ['tasks'],
}
const DONE = { type: 'object', properties: {
  id: { type: 'string' }, status: { type: 'string', enum: ['done', 'partial', 'blocked'] },
  commit: { type: 'string' }, evidence: { type: 'string' }, left: { type: 'string' },
  // Owner 12-12 "are you just naming them, then breezing by?": each edge case names the test file in the commit that fails without its guard.
  edges: { type: 'array', items: { type: 'object', properties: { case: { type: 'string' }, test: { type: 'string' } }, required: ['case', 'test'] } },
  deleted: { type: 'string' },
}, required: ['id', 'status', 'evidence', 'left', 'edges', 'deleted'] }
const VERDICT = { type: 'object', properties: { id: { type: 'string' }, real: { type: 'boolean' }, why: { type: 'string' } }, required: ['id', 'real', 'why'] }
const MISSING = { type: 'object', properties: { missing: { type: 'array', items: { type: 'string' } } }, required: ['missing'] }

const RULES = `Project rules that bind you (CLAUDE.md in this repo): every fact names proof read this run; "done" only after reading the real result
(git log origin/main, the live URL, job RESULTS); gev/ is immutable; never public Overpass; never retry 429/403; secrets never committed;
plan.md <= 4096 bytes and only allowed docs; commit + push after each task; never ask the owner anything except passwords, payments,
go-live or an irreversible step. You run on Windows, repo C:/Users/mwoo7/Desktop/live-camera-map.`

phase('Inventory')
const inv = await agent(`${RULES}

Build ONE ordered list of every open piece of work on God's Atlas, so nothing is missing. Read in full:
- plan.md (## Next items), SPEC.md (PROPOSED items), ARCHITECTURE.md
- docs/chatgpt-prompts/actions.json: every row with status "todo" (the 15 master prompts are rows P1-P15 in
  docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md lines 286-700; read the prompt text for each open P row)
- ops/harness/hard-rules.json: every rule with status "todo"
- run: node ops/reports/atlas-gap.mjs browser-report/report.json (if that file is absent, download the newest browser-layers artifact with
  gh run download --repo MwooVancity/live-camera-map -n browser-layers -D browser-report) and read data/gap-report.json
- ops/harness/failures.jsonl: rows whose guard is missing
- the 27 empty library layers from run 48918226412 (cause: layers importer timed out at 300 s; fix 1631965 = 6 feeds at once):
  first task must be to PROVE they now have data on the live map (engine-data/<id>.geojson feature counts after the newest production deploy)
  and fix any still empty one by one (feed down, licence, max age in site/src/lib/layer-pages.mjs MAX_AGE_H)
- items the owner raised in chat: ${JSON.stringify(CHAT)}
Merge duplicates (same work named in several files = one task, list all sources). Order: broken live things first, then hard rules,
then ChatGPT prompts in plan order, then the rest. owner=true only for passwords, payments, go-live, SPEC approval, owner decisions.
For each task give concrete steps, and the exact proof that will show it is finished.`, { label: 'inventory', phase: 'Inventory', schema: TASKS })

const all = (inv && inv.tasks) || []
const mine = all.filter((t) => !t.owner).sort((a, b) => a.order - b.order)
const run = mine.slice(0, MAX)
log(`${all.length} open items: ${mine.length} for Claude, ${all.length - mine.length} owner-only. This run takes ${run.length}; ${mine.length - run.length} left for the next run.`)

phase('Do')
// Owner 12-12 "do it": tasks run 3 at a time, each in its own worktree; shared files (plan.md, actions.json, hard-rules.json)
// are rebased, never overwritten. ponytail: 3 lanes because disk is ~20 GB free and each worktree needs npm ci + the gev clone.
const LANES = (args && args.lanes) || 3
const queue = run.slice(), results = []
await Promise.all(Array.from({ length: LANES }, async () => { while (queue.length) { const t = queue.shift(); results.push(await doTask(t)) } }))
async function doTask(t) {
  const r = await agent(`${RULES}
You work in your own git worktree. First link (never clone) the pinned engine and installed packages from the main checkout, as
ops/worktree/worktree.mjs does: Windows junctions C:/Users/mwoo7/Desktop/live-camera-map/{gev,node_modules,site/node_modules} into your
worktree (run 2026-12-12: a fresh clone was off-pin and blocked 11 commits). Never git-checkout inside gev/. Other workers push to main at the same time: before push run
\`git pull --rebase origin main\`; if plan.md, actions.json or hard-rules.json conflict, keep BOTH sides' changes (re-apply yours on top, re-lower
ratchets to the real todo count), re-run their tests, then push. Delete your worktree's node_modules when done (disk is tight).

Task ${t.id}: ${t.title}
Sources: ${t.source}
Why: ${t.why || ''}
Steps: ${t.steps}
Finished means: ${t.proof}
${t.blockedBy ? 'Possible blocker: ' + t.blockedBy : ''}

Do it fully. Write edge cases first, each with the test that fails without its guard. Run the project's tests that touch your change.
Update the matching row (actions.json status, hard-rules.json status and its ratchet, plan.md line) in the same commit. Commit and push.
Return the commit hash, the evidence you read (command + output line, or URL + what it showed), anything left, edges (each edge case
with the test file in your commit that fails without its guard), and deleted (what your commit removed, or "nothing because <reason>").`, { label: `do:${t.id}`, phase: 'Do', schema: DONE, isolation: 'worktree' })
  return r || { id: t.id, status: 'blocked', evidence: 'agent died', left: t.title }
}

phase('Verify')
const verdicts = await parallel(results.filter((r) => r.status !== 'blocked').map((r) => () =>
  agent(`${RULES}
A worker claims task ${r.id} is ${r.status}: commit ${r.commit || 'none'}; evidence: ${r.evidence}; left: ${r.left};
edge cases: ${JSON.stringify(r.edges || [])}; deleted: ${r.deleted || 'not stated'}.
Try to REFUTE it: open the commit on origin/main, re-run the named test or re-read the URL yourself. Default real=false if you cannot
reproduce the evidence. Also real=false if any edge case's test file is not changed in that commit (git show --name-only), or the
Delete claim does not match the commit's removed lines (git show --numstat).`, { label: `verify:${r.id}`, phase: 'Verify', schema: VERDICT })))

phase('Critic')
const critic = await agent(`${RULES}
Inventory: ${JSON.stringify(all.map((t) => t.id + ' ' + t.title))}
Results: ${JSON.stringify(results)}
Verdicts: ${JSON.stringify(verdicts.filter(Boolean))}
What is still missing? Include: tasks not run, claims refuted, work no file tracks yet, owner items. Add every missing item to plan.md
(within 4096 bytes, one short line each, or one line pointing to data/gap-report.json) and commit + push.`, { label: 'critic', phase: 'Critic', schema: MISSING })

return { inventory: all.length, ran: results, verdicts: verdicts.filter(Boolean), stillMissing: critic && critic.missing }
