# 2026-12-12 Speed plan: finish God's Atlas end to end, fastest

## Owner's exact words
"But is this really the fastest way to get this entire end-to-end done?" ... "Okay, approved. But see if you can improve it with a fresh brain, Spawn, and ChatGPT debate. And you must agree after."

## Goal
Every layer on godsatlas.com live with proof (data live + browser card + test in commit), soonest wall-clock. Owner approved SPEC.md 12-12.

## Facts (read 12-12 this session)
- Work runs as rounds of a workflow (.claude/workflows/atlas-finish.js): inventory agent, 3 parallel worktree lanes, verifier skeptics, critic. Round 2: 36 agents, 112 min. Round 3: 29 agents, 60 min. Each round leaves leftovers; verifier refuted 5-6 items per round mostly because the named edge test was not in the commit.
- Lanes all edit plan.md (hard limit 4096 bytes, pre-commit gate): repeated rebase conflicts and trims.
- Pre-commit hook runs the whole test suite (~1-2 min) on every commit, including a test reading the local site/dist build; stale dist blocked a plan-only commit today (rebuild 4 min).
- Production deploy (GitHub Actions run, latest): refresh feeds 7.3 min, camera health check 14.8 min, indexable build for the page gate 7.8 min, 15-min feeds 1.1 min, second build to deploy 7.3 min. Total ~39 min (budget 25). browser-layers job ~33 min.
- Site is noindex until owner says "go live"; the two builds differ only by the noindex switch.
- Owner-only blockers: passwords/logins for some sources, real phone test, go-live word.

## My proposed plan
1. Owner approves SPEC.md (done).
2. Cut CI: move camera health out of the deploy into its own schedule (deploy reuses last health.json); build once and derive the gate build, or gate the noindex build.
3. Only the main session edits plan.md; lanes return results.
4. One scripted done-check per layer (data live, browser card ok, test file in commit) replaces verifier agents.
5. Pre-commit: run only tests touched by staged files; full suite in CI.

## Question
Is this the fastest safe path? What would you cut, add or reorder? Options: A) my plan as is, B) plan + changes you name, C) different approach. My recommendation: B.

## Answer format
Verdict A/B/C; numbered changes, each with expected minutes saved and the risk; anything I must not cut.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## Debate result (12-12; ChatGPT chat 6b1d41ef + fresh repo reviewer)
- Reviewer corrected the packet: pre-commit is a fixed list (31-50 s); health already skipped on hand deploys (production.yml:98-101); real sink = two Astro builds 23 of ~34 min; browser-layers 39.6 min vs 40 limit (25 s fixed wait, 4 pages at a time).
- ChatGPT first answer cut off after change 3 (state machine per layer); asked again with merged plan.
- AGREED plan (ChatGPT: "AGREE", reviewer: B): a) one build + noindex copy, verified; b) browser-layers ready signal + 3-4 shards on one immutable artifact; c) per-layer state file owned by main session, lanes return JSON, no plan.md edits; d) done-check with fail-before-fix proof, hooks-off flag, adversarial review only on ACCEPTED; e) gev-parity to CI after build; f) deploy gate pinned to deployed SHA + artifact identity; g) health on own schedule last, 24 h refuse rule, fail closed.
- VERIFIED: step times from gh run view (reviewer, 4 calls). UNKNOWN: why one Astro build takes 7-11 min.
