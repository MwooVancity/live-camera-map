# ChatGPT packet 2026-12-17: a highly starred GitHub repo to build our site around the globe engine

## Owner's exact words
"Find a highly starred github repo to make a site with the godseyeview repo. Ask chatgpt to find it."
Earlier today: "I think we fucked with the engine too much." / "If all the clones are only hosting engine and way more efficient than ours it probably has way less fuckups."

## Goal
God's Atlas (godsatlas.com): host the open-source globe github.com/bilawalsidhu/gods-eye-view (MIT, React/Vite + small Node server with /api/ routes) untouched, plus a small set of search pages (10-20 at launch) so Google can find us. Earn from search traffic inside Google's rules. Solo non-coder owner; an AI writes all code.

## Facts (checked 2026-12-17)
- Today we have: an Astro site (248 pages), 38 importer scripts, 12 GitHub Actions workflows, 194 test files, 25 JSON data files, a Docker map server behind nginx on a rented server, Cloudflare Pages for the site.
- A fresh review today named the root causes of our failures: the same fact kept in several files (5 picture-permission lists drifted apart), checks never proven to fail, silent fallback copies, and too much process.
- The engine fetches many feeds in the visitor's browser; its server has ~40 /api/ routes. 78 data parts in our importer: 11 duplicate the engine, 9 partly, 58 have no engine source.

## Rules (verbatim)
- "New site ideas come only from GitHub projects ranked by stars (check with gh api, show count and date). Stars are never reported as visits or revenue."
- New HARD RULE today: "host the engine as-is. No own copy of data the engine fetches, no own importer, API or service worker for anything it already does."

## Question
Find GitHub repositories (with star counts and last-commit dates you actually saw) that would let us REPLACE parts of our own code, not add more. Candidates for:
1. Turning a client-side React/Vite map app into crawlable pages (prerender/SSR of deep links, e.g. one page per layer) without forking the app.
2. A template or framework for "data site around an open-source app" (docs-site or programmatic-SEO generators) that stays small.
3. Self-hosting a Vite/Node app with zero-maintenance deploys (one tool instead of Docker + nginx + custom scripts).
For each: stars, last commit date, licence, what of ours it would delete, and the risk. Recommend at most one per category, or say "none fits" if none does.

## Answer format
Table per category, then your single top pick and why, then risks. Plain words.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## ChatGPT answer (chat "GitHub Replacement Audit", read in full 12-17)
Verdict: add no new repo. Keep Astro + the untouched engine; delete our extra parts instead.
- Vike (SSR for Vite): would change the engine's rendering, breaks "host as-is". NONE.
- Astro Starlight: docs framework, not programmatic SEO; we already use Astro. NONE.
- Coolify (self-host platform): replaces our deploy scripts but needs Docker, a database, Redis and a proxy itself. NONE for now.
- Top pick: keep the stack; run a removal audit (38 importers, 12 workflows, 25 JSON files, map server: does the engine or the site need it?).
- Its gap check: test 10 layer deep links directly; which importers give data the engine cannot; map the 12 workflows to outputs.
## Stars checked by Claude with gh api 12-17: VERIFIED
vike 5,842 (pushed 12-15, MIT); starlight 9,754 (12-16, MIT); astro 64,665 (12-17, licence file MIT); coolify 68,405 (12-17, Apache-2.0). ChatGPT's counts matched within 6.
