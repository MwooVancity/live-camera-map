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
}, required: ['id', 'status', 'evidence', 'left'] }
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
const results = []
for (const t of run) { // one at a time: tasks share plan.md, actions.json and the importers
  const r = await agent(`${RULES}

Task ${t.id}: ${t.title}
Sources: ${t.source}
Why: ${t.why || ''}
Steps: ${t.steps}
Finished means: ${t.proof}
${t.blockedBy ? 'Possible blocker: ' + t.blockedBy : ''}

Do it fully. Write edge cases first, each with the test that fails without its guard. Run the project's tests that touch your change.
Update the matching row (actions.json status, hard-rules.json status and its ratchet, plan.md line) in the same commit. Commit and push.
Return the commit hash, the evidence you read (command + output line, or URL + what it showed), and anything left.`, { label: `do:${t.id}`, phase: 'Do', schema: DONE })
  results.push(r || { id: t.id, status: 'blocked', evidence: 'agent died', left: t.title })
}

phase('Verify')
const verdicts = await parallel(results.filter((r) => r.status !== 'blocked').map((r) => () =>
  agent(`${RULES}
A worker claims task ${r.id} is ${r.status}: commit ${r.commit || 'none'}; evidence: ${r.evidence}; left: ${r.left}.
Try to REFUTE it: open the commit on origin/main, re-run the named test or re-read the URL yourself. Default real=false if you cannot
reproduce the evidence.`, { label: `verify:${r.id}`, phase: 'Verify', schema: VERDICT })))

phase('Critic')
const critic = await agent(`${RULES}
Inventory: ${JSON.stringify(all.map((t) => t.id + ' ' + t.title))}
Results: ${JSON.stringify(results)}
Verdicts: ${JSON.stringify(verdicts.filter(Boolean))}
What is still missing? Include: tasks not run, claims refuted, work no file tracks yet, owner items. Add every missing item to plan.md
(within 4096 bytes, one short line each, or one line pointing to data/gap-report.json) and commit + push.`, { label: 'critic', phase: 'Critic', schema: MISSING })

return { inventory: all.length, ran: results, verdicts: verdicts.filter(Boolean), stillMissing: critic && critic.missing }
