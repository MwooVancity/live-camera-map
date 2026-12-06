# ChatGPT packet: what else should our new server do?

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "Okay, execute the rest of PlanMD with the server. Once you're fully done with nothing else that we can possibly do for our website and owner-only operator shit, debate with ChatGPT and fresh spawn what else to do with this new server."

## 2. GOAL AND WHO IT SERVES
godseyeview.ca: free, search-first world traffic-camera directory (static Astro site on Cloudflare Pages, ~154 indexable pages, ~30,000 official camera links) plus a 3D map at /map/. Goal: Google traffic and money, beating rival camera/map sites on helpfulness. Solo non-coder owner; an AI agent writes all code.

## 3. SITUATION (facts with sources, measured 2026-12-06)
- Server: Hetzner CPX12 (1 shared vCPU, 2 GB RAM, 40 GB disk, Helsinki, $13.79/mo incl. backups). Runs the open-source map engine (read-only, dev-mode Vite, ~1.02 GB RAM) + nginx allowlist proxy + Cloudflare Tunnel at live.godseyeview.ca. Total RAM ~1.04 of 1.87 GB.
- Live now: military aircraft layer (adsb.lol, one shared fetch cached 12 s). Ships: the engine's only source, AISStream, says it shuts down on 2026-12-31 (its account notice); the engine reads AISSTREAM_URL, so our own compatible relay could feed it.
- Site deploy: 44 min, ~10 a day (build+tests 18, camera picture health check 15, feed refresh 6, map build 2.5, second build 1.7). Camera health is up to 3 h old between scheduled runs.
- Done today after a fresh agent review: duplicate staging schedule deleted (it doubled agency load); hand-started deploys reuse a camera check under 3 h old (saves ~15 min on those). Hard gate added: no new feature files while a deploy is over its 25-min budget.
- Project rules (verbatim): "No database, backend server for the site, or mass page generation." "Every source ships with a row in data/source-permissions.json quoting its terms ... Unknown commercial use = disabled." "gev/ is immutable."

## 4. FRESH AGENT'S RECOMMENDATIONS (summarised from its report; attack them)
1. Move the camera health check (and feed refresh) out of the deploy into a separate scheduled GitHub workflow, NOT the server: saves ~21 min, server not involved, still works if the server dies. Deploy reads the last good health.json, falls back to checking itself if older than 6 h.
2. Run the health check on the server only if fresher-than-3-h health is wanted (network-bound, guess ~100 MB RAM); publish health.json to object storage; single writer enforced by a test.
3. Own ship relay on the server: small Node process (guess 50-80 MB) serving an AISStream-compatible feed from open AIS (Finland Digitraffic, Norway Kystverket; licences NOT yet read). Nordic waters only; say so on the map.
4. Do NOT run the feed refresh on the server (it must commit to git = push credential on a public box, two git writers).
5. Do NOT build search, near-me, per-camera uptime history backends (static index / browser / later file cover them; "no backend for the site" rule).
6. Nothing else on the server: 1 GB dev-mode engine; one heavy job could crash the map.

## 5. MY QUESTION
Which of these should we build, in what order, and what is missing? Specifically: (a) is a Nordic-only ship relay worth building, or should the ship layer be removed honestly after 2026-12-31? (b) is there a server use that moves Google traffic or revenue that the agent missed (e.g. something rivals with live maps have)? (c) anything here that breaks the "no backend for the site" rule? My recommendation: build 1 now (no server), then 3 only after the licences check out, skip 2/4/5/6.

## 6. WHAT I WANT BACK
Table first: candidate | user number it moves | deploy minutes saved | server RAM | failure if server dies | build/skip | why. Then build order, then answers to (a)-(c). "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (2026-12-06; fresh agent + ChatGPT temporary chat, whole reply read)
- BUILD: camera health check and feed refresh as their own scheduled GitHub workflows, single writer, last-good kept, data older than 3 h shown as stale (not the agent's 6 h). Saves ~21 min of deploy. Partly done: hand-started deploys reuse a <3 h check; staging schedule deleted.
- INVESTIGATE FIRST (ChatGPT's biggest point, agent missed it): can the map run as a production build (static assets) instead of the 1 GB Vite dev server, without touching gev/? Our CI already builds a static map copy (worldtrafficcameras-map.pages.dev), but it lacks the server APIs (planes); measure before any change, nothing live until all checks pass.
- INVESTIGATE: Finland Digitraffic AIS (CC BY 4.0, commercial use allowed per its terms page) first, Norway Kystverket (NLOD; small/leisure boats excluded) second; endpoint terms, feed format vs AISSTREAM_URL, real RAM after 24 h. Relay NOT YET. If neither works, remove the ship layer honestly after 2026-12-31; label Finland/Nordic coverage, never "global".
- SKIP: health check on the server, feed refresh on the server (push credential, two git writers), search/near-me/uptime backends, server camera-image caching, any new server process before the production-build test.
- OWNER DECISION NEEDED: does "No database, backend server for the site" also forbid small read-only data adapters for the map (like a ship relay)? ChatGPT: only allow it if the owner approves the wording "the static directory stays database-free; the isolated map server may run read-only data adapters".
- VERIFIED: AISStream shutdown notice (account page 2026-12-06). UNKNOWN: peak RAM, GEV prod-build viability, AIS endpoint terms. NOT VERIFIED BY ME: ChatGPT's licence summaries (to read on the sources before any row in source-permissions.json).
