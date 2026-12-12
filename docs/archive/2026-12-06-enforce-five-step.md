# ChatGPT packet: how do we ENFORCE the 5-step principle (question, delete, simplify, speed up, automate last) on an AI coding agent, without cheating?

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06, typos kept)
> "Why do deploys take so long?"
> "What would Elon Musk think of your deployment?"
> "Don't we have Elon Musk brain in our Claude MD? Why didn't you think of this shit before?"
> "give ChatGPT a Claude MD in a one file and ask how to enforce Elon Musk 5-step principle without cheating, without, just tell all the mistakes you've ever made ever. You're not enforcing Elon Musk 5-step principle. Is it because we don't have a hard disk? What's going on?"
(I read "hard disk" as "a hard check / blocking hook"; say if you read it differently.)

## 2. GOAL AND WHO IT SERVES
The owner is a solo non-coder. An AI agent (Claude Code) writes all code for godseyeview.ca, a free traffic-camera directory plus live map, aiming at Google traffic and money. The owner wants the agent to apply the 5-step principle (1 question every requirement, 2 delete parts/steps, 3 simplify, 4 speed up, 5 automate last) BY ITSELF, before building or re-running anything, instead of the owner catching waste afterwards.

## 3. SITUATION (facts with sources)
- The 5-step rule exists only as prose: global CLAUDE.md "Before any build or automation: which real user number moves? Delete what has no reader; simplify ...; measure recurring jobs; automate last." and "Speed: plan every run for the shortest wall-clock ... offer the fast plan first, not after the owner asks".
- The hook named five-step.mjs only PRINTS one reminder line on every owner message ("question-delete-simplify first ...") and never blocks (full source in section 6).
- Rules that ARE followed reliably all have a BLOCKING check: gev/ read-only (PreToolUse hook refuses the edit), plan.md/CLAUDE.md size and 400-char lines (pre-commit test refuses the commit), GEV-first (commit refused without a "GEV: file | quote" line), noindex (deploy gate), read-all (PostToolUse warns on truncated output).
- Today's miss (2026-12-06): the site deploy ran ~10 times, 44 min each (build+tests 18 min, camera health check 15, feed refresh 6, build twice). Nobody measured it until the owner asked. The obvious fix (move the camera check and feed refresh onto the new always-on server; build once and test that build) was found only after the question. Same day: the deploy health check passed while the live map hung on its splash screen (proxy blocked a file; then browsers cached app code 4 h); found only by screenshot.
- What I added after the owner asked (2026-12-06): ops/harness/ci-state.mjs now prints "SLOW DEPLOY: production/deploy 44 min (budget 25)" on every prompt when the newest successful deploy is over budget (production 25 min, server 12 min). It still does not block.
- Hooks in place: UserPromptSubmit five-step.mjs (reminder), hook-prompt.mjs (reminder + CI red/slow line); PreToolUse plan-only.mjs (no new .md files), upload-gate.mjs, hook-pretool.mjs (gev/ immutable); PostToolUse read-all.mjs (truncation warning); Stop plan-gate.mjs (refuses to stop while plan.md has an item the agent can do today); git pre-commit runs ~70 harness tests (rules.mjs, failures.jsonl guards) and the site tests.

## 4. CONSTRAINTS (verbatim)
- Global CLAUDE.md: "Rule: a repeated mistake becomes a test or hook in the project (e.g. ops/harness/failures.jsonl + its test), not a new paragraph here. Keep this file under 8 KB."
- Project CLAUDE.md: "A new owner correction goes in `ops/harness/failures.jsonl` with a test, not a new paragraph here."
- Owner: never ask him to edit configs or run commands; keep replies short; no cheating (a check the agent can satisfy with a keyword or a fake line is cheating).

## 5. WHAT I WANT YOU TO DESIGN
How can the 5 steps be ENFORCED (blocking where possible) on an AI agent that edits code, runs CI and browser tasks, so the agent cannot skip them and cannot fake them? Options I see:
A. A Stop/PreToolUse hook that refuses "build/deploy/new workflow/new file" actions until a structured 5-step note exists for that change (risk: the agent writes boilerplate = cheating).
B. Measurement gates: every recurring job logs its duration/cost; CI and the prompt hook block new work while any recurring job is over budget (risk: budgets picked badly).
C. Deletion quota: every change that adds a step/file/workflow must delete or justify an existing one, checked by a diff test (risk: deletes the wrong thing).
D. An independent reviewer (fresh agent or ChatGPT) must answer "what can be deleted?" before any new build/automation, and its answer is stored and checked (risk: cost, rubber stamp).
E. Something better you know of.
My own recommendation: B first (objective numbers cannot be faked), then A with checks that the note names real files/numbers that the diff or the CI log confirms. Attack this.

## 6. EXACT EVIDENCE (full files)

### 6a. Global CLAUDE.md (~/.claude/CLAUDE.md, 7308 bytes)
```
# Global Claude Instructions (trimmed 2026-11-28, owner: "Ok trim it")

Full pre-trim text with every dated owner quote: `~/.claude/CLAUDE-2026-11-28-before-trim.md`. Rule: a repeated mistake becomes a test or hook in the project (e.g. ops/harness/failures.jsonl + its test), not a new paragraph here. Keep this file under 8 KB.

## Websites: money first, inside the rules
- The point of every website is to make as much money as possible, inside truth and Google's rules (a penalised site earns $0).
- Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review. Fail one = do not build, or delete. Nothing for a count or ranking trick (no padding, no forced internal links).
- New site ideas come only from GitHub projects ranked by stars (check with `gh api`, show count and date). Stars are never reported as visits or revenue. Truth, licences and Google's rules still apply.
- Datasets, rules, prices and any figure on a page come from a downloaded or searched primary source with evidence, never from memory.
- New site: read calcscrape/docs/research/opportunity-register.md and TIER1-PAGES.md first; mock one page vs the top Google result; prove demand with 1 page, then 25; Search Console on day 1.

## The owner
- Solo non-coder; Claude writes all code. Plain words, short replies, translate jargon.
- Never ask the obvious: if I would mark an option "recommended", do it and report it. Ask only for payment, passwords, CAPTCHAs, accepting terms, go live, or an irreversible step with no safe default. Never ask the owner to copy/paste, edit configs, run commands or read logs (a one-line Run block for a secret is fine).
- Debate, don't agree: the owner tests with bad ideas. If a request is wrong, wasteful or breaks a rule, say so in one line with the better option, then do the better one unless the owner insists. A guess is labelled a guess.
- Keep going: own the whole backlog. Mid-run, no status essays between steps; a turn ends only when the plan is done, an owner-only blocker appears, or the owner asked a question. Never end on a "Next:" menu.
- The reporting reply opens with a short "Edge cases" list (what breaks / the guard / status), worst first.

## Taste before production (HARD, owner 2026-12-05, ChatGPT root-cause review)
- Any visual or creative output (video, page, image, example): Claude itself makes the real result first (real input + real tool output), looks at it at phone size, and a fresh critic told "brutal viewer, REJECT if you would not want this" passes it before any recording, batch or build.
- Never delegate creative choices (example, photo, layout, wording) to sub-agents; they only execute an approved storyboard. Machine checks prove rules, never quality: a machine PASS never overrides a creative FAIL.

## Proof before claims
- "Done", "live", "fixed", "working" only after reading the real URL or file and seeing real content. Name what was not run or verified. Correct my own earlier wrong statements out loud in one line.
- Graphics and pages: take fresh screenshots (phone and desktop for sites; many views for game maps) and look before judging. Graphics fixes are chosen by a fresh ChatGPT or Gemini chat from those screenshots, not by Claude; keep only what they call better.
- Android: only a real phone or emulator counts; name the device and Android version.
- Read every source to its last line; a cut-off or [TRUNCATED] result is not read. Never act on a partial reply.
- Facts from another AI, a summary or memory are UNVERIFIED until checked on the primary source. Public is not licensed.

## ChatGPT and Gemini
- Offload big research, source hunts, long lists and second opinions to ChatGPT or Gemini in Chrome (guest chats; never log in for the owner; no secrets or private data in prompts). Not for small lookups or code edits.
- Every prompt is a full packet saved in the project first: the owner's exact words, goal, facts with sources, relevant rules verbatim, what I did, exact evidence, my question with options and recommendation, answer format, then the GAP CHECK block: "GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses."
- Read the whole reply; check each claim that could change the answer; report wrong claims back; label VERIFIED(evidence) / UNKNOWN / NOT MATERIAL in the project log. Browser blocked = say so once and carry on.

## Engineering
- Speed: plan every run for the shortest wall-clock: run independent work in parallel, use the fewest repeats that prove the point, and offer the fast plan first, not after the owner asks (owner 2026-12-04).
- Before any build or automation: which real user number moves? Delete what has no reader; simplify (existing code, stdlib, platform, one line); measure recurring jobs; automate last.
- Edge cases written before code, each with the test that fails without the guard (bad input, missing feed, scale, two writers, the check itself being wrong, unattended for a week, Windows vs Linux CI).
- Budget gate: before any run that spends CI minutes, API quota or paid calls, check its cost and the month's remaining budget; never rerun a whole pipeline for a one-field change.
- No whack-a-mole: a third fix attempt means the wrong target. Minimum code, touch only what the task needs. Never write regex through a heredoc or `node -e`; syntax-check edited files.
- Commit and push after every batch. Code reviews: `/code-review medium` on Opus 5.5, never ultra.
- Tokens are the budget: every call and turn re-sends the conversation. Max one background job; no polling. Batch edits; run gates once.

## Files and laptop
- Each project has exactly two docs: CLAUDE.md (rules, under ~8 KB) and PLAN.md (goal, NOW list, dated numbers, owner-only items). Read PLAN.md at session start; update it after every batch; TRIM (hooks plan-only.mjs + plan-gate.mjs block the turn): PLAN.md 5 KB, CLAUDE.md 8 KB, no finished items, no line over 400 characters; old text to docs/PLAN- or CLAUDE-archive-<date>.md, nothing deleted. HARD: no other notes, plan, findings, backlog or handoff file; only AI packets go in docs/chatgpt-prompts/. Anything left undone or unverified goes in PLAN.md the same turn, before the reply.
- Handoff at 70% context: PLAN.md is the handoff; update it and keep working.
- Delete hard: after each batch or when disk free < 20 GB, delete caches and anything that rebuilds itself (npm/pip/Gradle/Unity caches, temp, old builds, old logs and screenshots) and report GB freed. Never delete without a yes: the owner's own files, source, git history, unpushed work, keys and keystores, logins, the newest release build.
- Never enter passwords, keys or payment details; never solve CAPTCHAs.

# graphify
- **graphify** (`~/.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`. When the user types `/graphify`, use the installed skill first.

```

### 6b. Project CLAUDE.md (5021 bytes)
```
# CLAUDE.md: God's Eye View (godseyeview.ca)

Read `plan.md` first ("## Next" list on top; a turn ends only when it is done, blocked on the owner, or the owner asked a question). Full pre-trim rules with every dated owner quote: `docs/archive/CLAUDE-2026-11-28-before-trim.md`. Rules that a test can check live in `ops/harness/rules.mjs`; this file keeps only what a test cannot check.
  A new owner correction goes in `ops/harness/failures.jsonl` with a test, not a new paragraph here.

## Goal
Free, search-first world traffic-camera directory plus the GEV map at /map/. Beat argosatlas.com, godsviewai.com and godseyeview.space on helpfulness and information gain; pass Argos traffic (Search Console vs Ahrefs, ~500k visits/month). Before building a page or block, one line "Beats Argos by: ...", else do not build it. Floor: everything GEV and Argos Maps do.
  Never call a feature "blocked": give it a next action in plan.md.

## Hard rules
- **Pictures (owner 2026-12-05: "Just do it").** Camera pictures show via `<img>` straight from the agency when `sources.json` image_display is `allowed` (terms forbid = off; owner-approvals.json pictureDisplay); never proxy or store.
- **Licences.** Every source ships with a row in data/source-permissions.json quoting its terms. Public free data with no terms = use it with credit, remove same day if asked. Off only if terms say paid, non-commercial, no reuse or written permission needed. If GEV's own data notes say a source is usable, use it (quote GEV). No permission emails. Unknown commercial use = disabled.
  OpenSky OFF until written commercial permission. TeleGeography never ships or is reachable.
- **gev/ is immutable.** Never edit, delete, rename, reformat or patch it. Check: in gev/, `git status --porcelain` empty and `git rev-parse HEAD` = ops/upstream-base.txt. Upstream edit needed = stop, explain, offer an external workaround. A hidden button is not a disabled feature: the route must be unreachable too. Never weaken GEV security or strip proxy headers.
- **Argos:** copy ideas, page types, fields and UX freely; never their prose, code, images, logos or brand. Claude does not browse argosatlas.com (robots.txt disallows ClaudeBot). Other sites: obey robots.txt, stop on 403 or bot check, captures in research-private/.
- **Noindex stays** until a fresh ChatGPT says GO and Mike says "go live" in chat. Never set LAUNCH=live or remove noindex on silence.
- **Secrets:** never commit; `.env` gitignored, keep `.env.example` current. Owner stores keys with one Run line: `gh secret set NAME --repo MwooVancity/live-camera-map`.
- **Data safety:** never overwrite a good health.json with an empty or partial one; a 200 is not proof (check content-type, HTML error pages fail); bulk endpoints before per-camera requests; respect rate limits; registry text goes in via textContent, never as HTML.
- **No** database, backend server for the site, or mass page generation. Regional pages need 3+ cameras; only curated pages are indexed.

## Working style
- **HARD RULE: GEV first.** Before any page, style or wording change: read the GEV repo (gev/src/ui, gev/docs) or open the running GEV. The whole site looks and works like the GEV terminal. Gate: ops/harness/gev-first.mjs.
- **ChatGPT** (Chrome guest/temporary chat) for plan-changing decisions and big reviews, not small lookups. Save the packet first as docs/chatgpt-prompts/YYYY-MM-DD-slug.md from TEMPLATE.md (owner's exact words, facts with sources, evidence, question, GAP CHECK block); read the whole reply; verify claims; log in plan.md section 9 with PROMPT: and MISSING: (harness test enforces).
- **HARD RULE: videos.** Only Mike uploads, after `node ops/harness/video-gate.mjs --post` passes. godseyeview.ca on screen throughout. Real footage, no stills, no agency picture; Mike sees it.
- **Info-gain debate:** each page type goes through ChatGPT rounds until a round where nobody names anything new that is helpful, true and sourced.
- **HARD RULE: one plan.** Every task and decision goes in plan.md the moment it is found, one line. No new .md files (hook and harness test refuse them); only ChatGPT packets in docs/chatgpt-prompts/ (decision text goes at the packet's end) and docs/archive/.
- HARD RULE, trim: plan.md (4 KB) and CLAUDE.md (5 KB), no finished items, no line over 400 characters. A commit over the limit is refused (harness test). Cut text goes to docs/archive/.
- Pre-commit runs the site tests (~6-8 min). Deploy: `gh workflow run production.yml --ref main`.

## Stack and commands
Astro static site in site/, GEV map in an iframe, JSON data in git (data/camera-registry/cameras.json, sources.json), health checks in GitHub Actions (ops/health/check.mjs), Cloudflare Pages. Node 22+ (GEV needs Node 24). `npm run dev | build | validate | import:<source>`.

## Data conventions
Camera ids stable, prefixed by source (`ontario-511-123`). Source ids kebab-case. Dates ISO 8601 UTC. Coordinates decimal degrees, lat, lon. Site name and URL only in site/src/config.mjs.

```

### 6c. EVERY logged mistake (ops/harness/failures.jsonl, one JSON per line: date, owner words, mistake, guard)
```
{"date":"2026-11-24","owner":"you never paste full questions","mistake":"ChatGPT prompts sent as short headlines without the owner's words or evidence","guard":"ops/harness/harness.test.mjs:plan.md section 9 PROMPT file must contain OWNER SAID and GAP CHECK"}
{"date":"2026-11-24","owner":"what if your prompt was lacking","mistake":"acted on ChatGPT answers without asking what the prompt omitted","guard":"ops/harness/harness.test.mjs:section 9 rows need a labelled MISSING: line"}
{"date":"2026-11-28","owner":"(deploy 46103432337 failed)","mistake":"weather-number check matched 'Sherwind 3,' inside agency text","guard":"site/tests/city-roads.test.mjs:word-boundary weather regex"}
{"date":"2026-11-28","owner":"(SR-520 page review)","mistake":"road page printed 'cameras cameras'","guard":"site/tests/city-roads.test.mjs:no cameras cameras"}
{"date":"2026-11-28","owner":"(I-5 page review)","mistake":"unit note repeated after every road weather number and humidity read '% 16'","guard":"site/tests/city-roads.test.mjs:rwisVal humidity 16%"}
{"date":"2026-11-28","owner":"Ok trim it","mistake":"prompt hook printed ~4 KB of rules on every message","guard":"ops/harness/harness.test.mjs:hook output under 600 chars"}
{"date":"2026-11-28","owner":"(I-5 desktop review)","mistake":"road intro glued dataset titles: \"WSDOT: highway cameras are listed\"","guard":"site/tests/city-roads.test.mjs:road intro names agencies only"}
{"date":"2026-11-28","owner":"trim planmd as much as possible","mistake":"plan.md grew back to 37 KB after a trim","guard":"ops/harness/harness.test.mjs:plan.md under 8 KB"}
{"date":"2026-11-28","owner":"I feel like Claude MD is not actually being taken seriously","mistake":"open tasks sat under a heading the keep-going hook does not read, so the hook never stopped an early stop","guard":"ops/harness/harness.test.mjs:every numbered task is under the heading the Stop hook reads"}
{"date":"2026-11-28","owner":"why do we keep creating different files instead of just adding it to PlanMD? That needs to be a hard rule","mistake":"tasks and decisions were written to separate .md files and never reached plan.md","guard":"ops/harness/harness.test.mjs:hook refuses a new .md file; tracked .md files never grow"}
{"date":"2026-11-28","owner":"(GitHub checks red on every push)","mistake":"pre-commit ran 12 hand-picked test files, so registry and deploy tests broke unseen","guard":".githooks/pre-commit:whole test folders by glob"}
{"date":"2026-11-29","owner":"don't go live until ChatGPT says that shit too. I need a fresh brain and everything to decide to go live","mistake":"one repository variable (LAUNCH=live) could open the site to search with no server and no review","guard":"ops/harness/harness.test.mjs:go live is refused without owner words, date, server and a fresh ChatGPT GO; the workflow asks before anything deploys"}
{"date":"2026-11-29","owner":"Why do are you not looking at gev first before touching the site / Figure out thr proper harness so we always check gev","mistake":"page layout and two new blocks were built from a ChatGPT list through scratch scripts, with GEV never opened","guard":"ops/harness/gev-first.test.mjs:the way it was dodged on 2026-11-29: a scratch script that rewrites pages"}
{"date":"2026-11-29","owner":"Whats with all the failure emails from github It's overloading my personal email","mistake":"two push checks stayed red for two days while I kept pushing: 138 failed runs, each one an email","guard":"ops/harness/harness.test.mjs:no failure emails: every workflow job has continue-on-error, deploys are not skipped past a failed gate, and the prompt hook reports red jobs"}
{"date":"2026-11-29","owner":"Push more fixes and bug reviews skills","mistake":"the failure reporter keyed on job name and the newest commit only, so a green staging deploy hid a red production deploy and timeouts were ignored","guard":"ops/harness/harness.test.mjs:no failure emails: every workflow job has continue-on-error, deploys are not skipped past a failed gate, and the prompt hook reports red jobs"}
{"date":"2026-12-01","owner":"why are there no gates against fuckups","mistake":"city pages showed closures, forecast and alerts before any camera, every fold closed, and hid that 29 of 51 links were down; the gates checked facts and licences, never what a stranger sees first","guard":"site/tests/round2.test.mjs:first screen of every city page: cameras before alerts, one fold open, working count on top, dead links last"}
{"date":"2026-12-05","owner":"We need to make sure this never happens again for all our pages forever","mistake":"agency camera pictures shipped without anyone looking at them; the LA page showed rows of Caltrans \"Temporarily Unavailable\" signs marked reachable, because the checker read only size and type","guard":"tests/health/health.test.mjs:every picture source gets the first-bytes sign check; a sign seen in an earlier run still counts"}
{"date":"2026-12-05","owner":"That the smartest, cheapest way?","mistake":"turned the first-bytes sign check on for every picture source without looking at a sample; ~2,000 real views (Iceland, Oregon, Iowa, Austin, Georgia) share a black title bar and were hidden as signs","guard":"tests/health/health.test.mjs:the first-bytes sign check is never a default for all sources"}
{"date":"2026-12-06","owner":"Okay, execute the rest of PlanMD with the server.","mistake":"proxy allowlist charset had no colon, so Vite virtual module /@id/__x00__plugin-vue:export-helper got 403 and the full-screen live map hung on its splash; deploy health check passed anyway","guard":"data/proxy-allowlist.json:vite-virtual probe + tests/exclusion/exclusion.test.mjs:real config"}
{"date":"2026-12-06","owner":"Okay, execute the rest of PlanMD with the server.","mistake":"live map app code was cached 4 h (max-age=14400) while Vite deps are replaced on every redeploy, so returning browsers mixed old and new modules and the map died on its splash; also the rollback tag step failed because the old untagged image was gone","guard":"ops/monitoring/healthcheck.mjs:app-code-revalidates + ops/deploy/server-setup.sh:pending-rollback tag"}

```
Not in that log but also today: deploy measured only after the owner asked (44 min); deploy "Public health check" passed while the full-screen map was broken (two separate causes, both found by screenshot).

### 6d. The current five-step hook (~/.claude/hooks/five-step.mjs)
```
// Global UserPromptSubmit hook (owner 2026-10-29, three tests added 2026-11-09): put the owner's top tests in front of every request, every project.
// Never blocks: it prints its lines and ends normally (exit 0).
// 2026-11-23 (owner: "figure out why u keep stopping workflow to talk to me"): background-task notifications and other automated events also fired this hook, so every
// build/test finish produced a full edge-case essay for the owner instead of the next tool call. Now: an automated notification (no human text) gets ONE line telling
// the agent to keep working; the three rules print only for a real owner message. Edge cases: unparseable stdin -> print the full rules (old behaviour); the owner's own
// message that merely QUOTES a notification still contains human text outside the tags -> full rules.
let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', d => { raw += d; });
process.stdin.on('error', () => {});
process.stdin.on('end', () => {
  let prompt = '';
  try { const j = JSON.parse(raw || '{}'); prompt = String(j.prompt || j.user_prompt || j.message || ''); } catch { prompt = ''; }
  const stripped = prompt.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').replace(/<task-notification>[\s\S]*?<\/task-notification>/g, '').replace(/\[SYSTEM NOTIFICATION[\s\S]*?(?=\n\n|$)/g, '').trim();
  const automated = prompt.length > 0 && /task-notification|SYSTEM NOTIFICATION/.test(prompt) && stripped.length < 20;
  if (automated) {
    process.stdout.write('MID-RUN (automated event, no owner message): read the result, take the next PLAN.md item with a tool call NOW. No Edge-cases essay, no recap, no question. Talk to the owner only when the whole job is done or a blocker needs the owner.\n');
    return;
  }
  // trimmed 2026-11-28 (owner: "Ok trim it"): one line; full rules live in ~/.claude/CLAUDE.md
  process.stdout.write('Three tests (helpful / info gain / HCU), question-delete-simplify first, edge cases with tests before code; reporting reply opens with Edge cases. Full rules: ~/.claude/CLAUDE.md.\n');
});

```

## 7. MY QUESTIONS
1. Why does a prose rule + a reminder line fail for an AI agent, while blocking checks work? Is the owner right that the missing piece is a hard check?
2. Design the minimum set of blocking checks that enforce each of the 5 steps without being fakeable. For each: trigger, what it measures, what blocks, how the agent could cheat it, and the counter.
3. Which of my options A-E would you build first, second, never?
4. Look at the mistake log (6c): which mistakes would your design have prevented, and which would still slip through?

## 8. WHAT I WANT BACK
Table first (step | check | trigger | blocks what | cheat | counter), then the build order, then the answers to 7.1-7.4. "Could not verify" instead of guessing. Plain words; the owner is not a coder.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (2026-12-06, ChatGPT temporary chat, whole reply read)
- Verdict: owner is right, the missing piece is a hard check; but not one checklist hook. Reminder hooks fail because breaking them has no consequence; GEV/size/noindex rules work because breaking them makes something fail.
- Build order: B measurement gates first (every recurring job timed from GitHub/server clocks, fixed budgets, completeness check so jobs cannot be dropped, split or re-baselined); E+A second, as ONE central policy gate in ops/harness/ that checks the real diff and run records, never a self-written PASS; D independent reviewer only for new architecture/services/recurring automation; C deletion quota NEVER (arbitrary deletes cause regressions).
- Rules: never trust self-reported PASS; test each gate against bypass attempts; a failed gate must still let the agent fix the cause; CI/branch protection is the final authority (local hooks can be edited by the agent).
- Biggest point: checks passed while the product was broken (map splash). Add a real-browser deploy gate: fresh and returning browser load the map, required modules load, no stuck splash, screenshot.
- Owner question it raised: should an over-budget recurring job block unrelated new features while still allowing work on that job and urgent fixes? Its recommendation: yes. Taken as default (owner rule: do the recommended option).
- VERIFIED: five-step.mjs only prints (read). UNKNOWN: branch protection settings, full step timing variance. Its claim "44 min and stage times do not reconcile": stages sum ~42 of 44 min (setup/install fill the rest) = NOT MATERIAL.
- MISSING (its gap check): workflow files, ci-state.mjs source, timing history, all hooks, branch protection, server capacity, job frequency/cost, artifact reuse.
