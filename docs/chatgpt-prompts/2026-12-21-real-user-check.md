# Packet 2026-12-21 (v2, literal engine): what is missing so Claude checks the layers like a real user of the ENGINE

## 1. The owner's exact words (three messages, 12-21)
1. "Ask ChatGPT, because tell it to fill in the gaps. I literally needed to look at Claude MD, make sure it's enforced on how you're actually using the layers. I don't trust you to look at the layers like a real user would, right? Like, what else is missing from a project that can help you do this? Because I don't want to go through the layers, because every time I do, I always find you fucking up."
2. "Improve that prompt to be more literal engine."
3. "Don't forget, both of you fucked up in making it the engine. You literally wasted 2 weeks of my time."

## 2. Goal
God's Atlas (godsatlas.com, static Astro pages) frames the open-source God's Eye View engine (folder gev/, never edited) that we host as live.godsatlas.com. Mike (solo, non-coder, on his phone) wants (a) our hosted copy to be LITERALLY the engine, and (b) Claude's check of every layer to equal what a real first-time visitor of that engine sees, so he never has to click through the layers himself to find Claude's mistakes. Noindex stays until "go live".

## 3. Rules verbatim (our CLAUDE.md)
1. HARD RULE: host the engine as-is. No copy of its data, no importer, no layer, list, API or service worker of our own (all deleted 12-20). Anything new that is not hosting needs Mike's yes first. Engine fault (route down, key refused, layer blank, licence gap): stop, write it in EDGE-CASES.md, tell Mike; no workaround first.
10. HARD RULE (owner 12-16): "anything that doesn't look like the engine is most likely wrong." Copy engine tokens and parts; a deviation needs measured proof in DESIGN.md 2b. Before building any page part, check the engine's docs and its GitHub for the engine's own way. Every critic prompt asks first: "does the engine already do this? where?" Critics judge match-to-engine and function, never choose a look.
11. HARD RULE (owner 12-20, USER FIRST): "ready", "done" or "live" means a person did the visitor's JOB on the live site and it worked and looked right. Level 1 every deploy: journey check + gap check. Level 2 after any map change: node ops/reports/layer-walk.mjs then node ops/reports/feature-sweep.mjs. Level 3 before "go live": the job per layer in data/layer-jobs.json by hand in real Chrome, phone and desktop, beside godseyeview.ai where reachable. Report per layer USED: and SEES: in the walk's index.txt (git-ignored). hook-truth.mjs blocks "layers ready" until it was read this turn.

## 4. The literal engine's OWN way of checking itself (read in gev/ on 12-21)
- gev/package.json scripts: npm test (scripts/run-unit-tests.mjs), test:track, qa:stub-boot, qa:conformance, qa:stories, qa:street-level, qa:transit, qa:data-library.
- gev/scripts has about 110 qa-*.mjs headless harnesses, among them qa-layer-panel, qa-layer-visibility, qa-journey-recorder, qa-weather-journey, qa-vessel-cards, qa-radio, qa-firms, qa-cctv-v2, qa-place-card-phone, qa-status-badges, qa-failstate-b10, qa-firstrun.
- gev/TESTING.md says: unit tests + track tests + the scripts/qa-*.mjs harnesses "together ... are the full automated test surface". It also says: "Do not use a screenshot for visual judgment unless its report frame records tilesSettled: true"; headless Chromium forces SwiftShader so its pixels are only relative evidence; "headful real-GPU output is the sign-off surface"; and Google 3D photoreal is the engine's DEFAULT basemap.
- gev/docs/KNOWN-ISSUES.md (10.6 KB) exists. Not confirmed read by Claude this session.
- Claude has NOT run any engine qa script against our hosted build, and our walk/sweep/journey checks were written by Claude, not taken from the engine.

## 5. Where our hosted copy is NOT literally the engine (each from repo files)
- Basemap: we run flat Esri imagery (map=esri-imagery), not Google 3D photoreal (needs a billing card; owner refused). Mike said the site "looks like garbage".
- Our nginx proxy is default-deny (ops/proxy/nginx.allowlist.conf, data/proxy-allowlist.json): the engine's requests to iNaturalist, overpass status, cables, air-quality field, some satellite lists and more get 403 or 502 (8 listed as expected in ops/deploy/live-gaps.mjs); OpenSky is blackholed; flights fall back to adsb.lol.
- Three restricted data files are stubbed and the military source, Bhote Koshi pack and others are left out (ops/deploy/gev-static.vite.config.mjs).
- Rebrand of name and logo (ops/deploy/rebrand-dist.mjs); the engine's voice and chat buttons and its first-load Stories popup are hidden by CSS we inject.
- No AI key, so voice and chat are off.

## 6. What exists on our side to check layers
journey.mjs and live-gaps.mjs after every deploy; ops/reports/layer-walk.mjs (8 visitor actions per layer, USED/SEES lines Claude writes); feature-sweep.mjs (operates every control in each layer panel); data/layer-jobs.json (one job per layer); hook-truth.mjs (known holes: filler like "USED: - || SEES:" passes; about 16 wordings of "ready" pass); tests/browser/layer-pages.browser.mjs (pictures of the 26 godsatlas.com pages, nobody looks at them). A fresh critic subagent looked at 26 first-view pictures on 12-20.

## 7. Where Claude failed the owner (so you can judge what is missing)
- Called layers ready from screenshots of unused pages (12-20). Wrote wrong claims 12-20/21: a 30 to 45 s splash (really a throttled tab, clean 14 s); "the fire filter count never changes" (the card line does change); said a verifier had recorded a SHA before it had. The walk script toggled the wrong layer on 23 of 26 pages until a verifier counted it. SEES lines are written by Claude; nothing proves it looked.
- Claude and an earlier ChatGPT pass both let the hosted copy drift from the literal engine for about two weeks (owner's words). The engine's own QA tooling above was never used.

## 8. Questions
A. Where, concretely, did "make it literally the engine" go wrong? Rank the causes using sections 4 and 5. Say which differences are forced (licences, money, no AI key) and which were avoidable choices.
B. What is missing so that checking our layers equals a real visitor of the literal engine and cannot be skipped or faked? In particular: can the engine's own qa-*.mjs harnesses (qa-layer-visibility, qa-layer-panel, qa-journey-recorder, qa-conformance, qa-stub-boot) run against our hosted URL and replace most of our own walk and sweep? What must be true first (stubs, flags, tilesSettled, headful GPU)? What would you add beyond the engine's own tools?
C. My options: (a) a fresh critic that must act as the visitor from a click script and cannot read Claude's notes; (b) machine-compared pictures with a gate needing a new picture hash per layer; (c) a real device lab for iPhone and Android; (d) Lighthouse budgets per page; (e) per-layer-type visitor checklists in CLAUDE.md; (f) per layer, Claude states what it clicked and what changed, checked against the walk log. My recommendation: run the engine's own harnesses first, then (a) plus (b). Tell me what is wrong with that.

## 9. Answer format
A ranked list, at most 10 items. Each item: the gap; why it fails today; the smallest fix (name the file, command, hook or test); cost in money and hours; how to prove the fix works. Then a "stop doing" list. Then which items you are unsure about and why.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (ChatGPT, temporary chat, 2026-12-21; condensed by Claude; a stray 89-character fragment of a blocked script sat in front of the packet text, harmless; packet text only, no code seen, so file-level points are UNKNOWN unless a VERIFIED line says otherwise)

Verdict: the recommendation (engine QA first, then an independent critic and visual comparison) is directionally right, but the first step is not building: establish what the literal engine does and what our host changes, then run the engine's own QA where it truly runs against the hosted URL. Core diagnosis: the same agent that changes things also writes what it supposedly verified, and the walk once tested the wrong layer on 23 of 26 pages, so the test mechanism itself was not trustworthy. Hosting the engine's files is not hosting it faithfully; passing the engine's tests is not proof the hosted experience works; a screenshot is not proof anyone used the feature.

## Why "literally the engine" went wrong (ChatGPT's ranking; labels are Claude's)
1. The host stopped being transparent: default-deny proxy, blocked iNaturalist and other routes, OpenSky blackhole, stubs, omitted data. A loaded page proves nothing about fidelity. [VERIFIED: repo files listed in packet section 5]
2. The default basemap was replaced (Esri instead of Google 3D). Forced by the owner's no-card choice, but not recording it as a formal deviation was avoidable. [Claude: DESIGN.md 2b row added 12-21]
3. Presentation changes by injected CSS (name, logo, hidden voice/chat, hidden Stories popup) were not all listed as approved deviations. [VERIFIED: rebrand-dist.mjs; the popup row was added to DESIGN.md 2b 12-20]
4. The engine's own testing system was bypassed; Claude built its own tools first.
5. No proof that the deployed artifact is the exact engine commit under review.
6. The AI certified its own work (USED and SEES written by Claude; hook-truth holes).
7. Visitor jobs not tied to real outcomes; 8 actions can run without the feature working.
8. Visual tests: headless screenshots are not sign-off; the engine itself says headful real-GPU with tilesSettled true.
9. No independent adversarial reviewer that works from the job and raw browser evidence, not from Claude's report.
10. No strict phone sign-off (real Android and iPhone).

## Can the engine's own QA scripts replace our walk and sweep? ChatGPT: not automatically; script by script. Claude's checks 12-21:
- VERIFIED: qa-layer-visibility.mjs and qa-layer-panel.mjs both call window.__gevQaRegisterLayer, "the app's development-only layer registration seam"; on the live hosted map typeof window.__gevQaRegisterLayer is "undefined" (checked in a real browser). They test the layer manager with test layers, and cannot run against production.
- VERIFIED: qa-conformance.mjs and qa-stub-boot.mjs start a Vite dev server of the checkout (stub renderer entry dev/stub-app/main.js for stub-boot) unless given --url; they test the renderer and a stub app, not the hosted visitor experience.
- VERIFIED: qa-journey-recorder.mjs is a shared support file (screencast, frame probe), "not a gate".
- VERIFIED: 90 of about 116 qa-*.mjs scripts accept --url or QA_BASE_URL; 26 do not. That says nothing about whether each needs a dev seam; not checked for the other 85.
- Conclusion: the engine's QA cannot replace our hosted-copy walk. It stays the authority for engine internals; our checks stay for the hosted visitor outcome. The earlier recommendation "run the engine harnesses first" was wrong for these five.

## Fixes ChatGPT ranked (each decided in actions.json)
Machine-generated evidence per layer (actual layer id, click target, before and after state, console errors, network responses, screenshot reference) that Claude may interpret but not write; hook-truth must fail on empty or filler USED/SEES, a fabricated layer id, a picture from another layer. An independent critic with its own browser and the visitor job, never Claude's USED/SEES or conclusions. Deployment identity report (upstream SHA, deployed build). Baseline screenshots compared under tilesSettled and a real GPU (ChatGPT rejects "a new picture hash per layer" as a correctness test: a hash only says an image differs). Real Android and iPhone before sign-off. Lighthouse later. Stop declaring ready from first-view pictures; stop letting the implementer certify; stop testing guessed layer ids. No further architecture change until the compatibility matrix exists and the owner approves.

## GAP CHECK (ChatGPT's list of what was missing, ranked; Claude's status)
1. Source of the five QA scripts: now READ (see above).
2. Engine Playwright or browser config: UNKNOWN; the QA scripts use puppeteer with SwiftShader flags.
3. Contents of the three stubbed files and their consumers: UNKNOWN, not read this turn.
4. Complete live-gaps output: the deploy step runs it; last run 12-20 had 0 unexplained.
5. Exact deployed engine commit: the pin is in the repo (auto-updated daily); no automatic proof that the served build matches it. UNKNOWN.
6. Complete KNOWN-ISSUES.md: UNKNOWN, not read this session.
7. Complete data/layer-jobs.json against the engine's layer list: a test checks every site slug has a job; match to the engine's own list not checked.
8. Browser and device coverage: headless Chromium and the owner's desktop Chrome only; no real phone.
9. Google 3D licence and billing: card needed; owner refused 12-12.
10. Proxy configuration: in the repo.
Assumption most likely wrong (ChatGPT): that engine QA that runs against the hosted URL proves the same user-visible outcome. Claude's finding above confirms it: the two layer scripts cannot run there at all.
