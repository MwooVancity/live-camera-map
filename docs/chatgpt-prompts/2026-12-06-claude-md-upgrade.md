# ChatGPT packet: rewrite our CLAUDE.md (the AI builder's rulebook) so the site wins

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "Make sure we update our Claude MD with all the brain we got. We need beautiful, thoughtful, helpful SEO. Give our Claude MD entire file to ChatGPT and tell it to improve it so it crushes everybody and everything, including Google."
> Earlier today: "The entire website looks lazy. Argos has dynamic gif on page / Ours is unattractive and weak seo and unhelpful and not interesting" / "It has no design or thought behind it."

## 2. GOAL AND WHO IT SERVES
CLAUDE.md is the file an AI coding agent (Claude) reads at the start of every session before building godsatlas.com: a free world traffic-camera directory (23,386 official road cameras, 16 countries) plus a 3D globe. The owner is a solo non-coder; Claude writes all code. Goal: beat argosatlas.com and similar sites on helpfulness, design and Google traffic, without any Google penalty.

## 3. SITUATION AND LESSONS LEARNED TODAY (facts)
- The site works but looks lazy: text walls, monospace "terminal" styling everywhere, one moving visual (home globe), camera pictures small and deep in lists. Argos opens with motion and pictures.
- Argos's map is ALSO free (free account, a few free camera views a day); our edge is no account, no view limit, agency link per camera, last-check status, free downloads. We got this wrong on a page because we assumed.
- God's Eye View brand policy: the MIT licence covers code, not the name; hosted copies must use their own name. Our site is still called "God's Eye View" on godsatlas.com (owner decision pending).
- "Answered our check" must never be written as "working camera".
- Google no longer shows FAQ rich results (May 2026); do not add FAQPage schema for SEO.
- Never promise "free forever"; write "No paid plan is currently offered."
- Machine checks (tests, page gates) prove rules but not quality; a fresh critic looking at phone screenshots caught problems tests missed.
- Hard limits on this file: CLAUDE.md max 5 KB, no line over 400 characters; rules a test can check live in code (ops/harness/rules.mjs), not here; new corrections go to a failures log with a test.

## 4. CONSTRAINTS (keep these intent-for-intent; you may reword)
- gev/ (upstream engine) is immutable; OpenSky and TeleGeography never ship; noindex stays until a fresh ChatGPT GO and the owner says "go live"; secrets never committed; no database/backend/mass page generation; camera pictures only straight from the agency when its terms allow; never copy Argos prose/code/images/brand.
- The global rule file (separate, not in scope) already covers: money first inside Google's rules; three tests (helpfulness, information gain, helpful-content); proof before claims; ask ChatGPT for big decisions with a GAP CHECK.

## 5. WHAT I ALREADY DID
Nothing yet; this packet is step one. After your answer I will check every claim, keep the file under 5 KB, and commit.

## 6. EXACT EVIDENCE: the whole current CLAUDE.md
```
# CLAUDE.md: God's Eye View (godsatlas.com)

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
- **HARD RULE: videos.** Only Mike uploads, after `node ops/harness/video-gate.mjs --post` passes. godsatlas.com on screen throughout. Real footage, no stills, no agency picture; Mike sees it.
- **Info-gain debate:** each page type goes through ChatGPT rounds until a round where nobody names anything new that is helpful, true and sourced.
- **HARD RULE: one plan.** Every task and decision goes in plan.md the moment it is found, one line. No new .md files (hook and harness test refuse them); only ChatGPT packets in docs/chatgpt-prompts/ (decision text goes at the packet's end) and docs/archive/.
- HARD RULE, trim: plan.md (4 KB) and CLAUDE.md (5 KB), no finished items, no line over 400 characters. A commit over the limit is refused (harness test). Cut text goes to docs/archive/.
- Pre-commit runs the site tests (~6-8 min). Deploy: `gh workflow run production.yml --ref main`.

## Stack and commands
Astro static site in site/, GEV map in an iframe, JSON data in git (data/camera-registry/cameras.json, sources.json), health checks in GitHub Actions (ops/health/check.mjs), Cloudflare Pages. Node 22+ (GEV needs Node 24). `npm run dev | build | validate | import:<source>`.

## Data conventions
Camera ids stable, prefixed by source (`ontario-511-123`). Source ids kebab-case. Dates ISO 8601 UTC. Coordinates decimal degrees, lat, lon. Site name and URL only in site/src/config.mjs.
```

## 7. MY QUESTION
Rewrite CLAUDE.md, under 5,000 bytes, so an AI builder that reads only this file produces pages that are beautiful, thoughtful, genuinely helpful and rank on Google. Add what is missing: a design standard (what "not lazy" means in concrete, checkable terms: picture-first, motion from real data, short copy, type scale, phone-first), an SEO standard (search intent per page type, titles/meta, internal linking without tricks, structured data that still matters in 2026, information gain), a facts standard (competitor claims dated, "endpoint answered" wording, no promises), and a review loop (screenshots, fresh critic, ChatGPT for design picks). Cut anything weak, repeated or obvious. Keep the hard rules.
My recommendation: 6 short sections: Goal, Hard rules, Page standard (design + helpfulness), SEO standard, Facts and wording, Review loop; each rule one line, checkable.

## 8. WHAT I WANT BACK
1) A table: rule added/changed/cut | why it matters | priority. 2) The complete new CLAUDE.md in one code block, under 5,000 bytes (state the byte count). 3) Risks of the new rules. "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (2026-12-06; ChatGPT Think, read in full)
ChatGPT wrote a 4,902-byte replacement with Page, SEO, Facts and Review sections. Applied with Claude corrections: brand = God's Atlas (owner decided 12-06; ChatGPT had said domain-only until chosen); OpenSky kept "OFF until written commercial permission" (packet wrongly said never); GEV-first gate and "Beats Argos by" kept because harness tests enforce them. Old file: docs/archive/CLAUDE-2026-12-06-before-chatgpt-rewrite.md.
MISSING (ChatGPT): reconcile public counts (23,367 traffic vs registry 23,386; 6,870 unchecked), per-source image permission audit, Search Console data after launch, homepage primary task (owner: cameras + all layers).
