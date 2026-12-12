# ChatGPT packet: moving the whole project to a new domain without losing anything

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "I hust bought godsatlas.com" / "Move everything to that site" / "Port and kill godseyeview.ca and worldtrafficxameras"
> "there is no value that old pages have. We're going to completely get rid of the existence of godseyeview.ca and worldtraffic.com. Okay? Just move the whole site over to godsatlas.com."
> "porting an entire project to a new website is extremely dangerous of losing shit."

## 2. GOAL AND WHO IT SERVES
A free traffic-camera directory plus a 3D map, not launched yet (every page noindex), moving from godseyeview.ca to godsatlas.com with zero loss of code, data, pages, map, keys or settings.

## 3. SITUATION (facts, each with its source)
- Site: Astro static build, deployed by GitHub Actions to Cloudflare Pages project "worldtrafficcameras" (default address worldtrafficcameras.pages.dev); custom domain godseyeview.ca was attached by hand 2026-11-26 (.github/workflows/production.yml).
- Map: open-source engine on a Hetzner server (2 GB RAM), reached only through a Cloudflare Tunnel at live.godseyeview.ca; the deploy workflow creates the tunnel route and its DNS CNAME through the Cloudflare API (server-deploy.yml).
- Map data snapshots: second Pages project "worldtrafficcameras-map"; importers read https://worldtrafficcameras-map.pages.dev/api/... at build time.
- godsatlas.com: bought today through Cloudflare Registrar in the same Cloudflare account; nameservers already Cloudflare (public RDAP and DNS checked 2026-12-06). Nothing points at it yet.
- Code change prepared (not pushed): every "godseyeview.ca" in workflows, scripts, site config, tests and docs replaced with "godsatlas.com"; production.yml now creates CNAME godsatlas.com and www -> worldtrafficcameras.pages.dev if missing, then attaches both to the Pages project.
- GitHub repository variable HEALTH_BASE_URL still says https://live.godseyeview.ca. API token is a GitHub secret; its zone permissions are unknown.
- The site is noindex and not in Search Console yet; no ads, no email on the domain (to my knowledge).

## 4. CONSTRAINTS (verbatim)
- "Never delete without a yes: the owner's own files, source, git history, unpushed work, keys and keystores, logins, the newest release build."
- "Noindex stays until a fresh ChatGPT says GO and Mike says 'go live' in chat."

## 5. WHAT I ALREADY DID
- Proposed 301 redirects from the old domain; the owner chose no redirects.
- Kept the old names working until the new domain is proven.
- Started a separate code review of the change.

## 6. EXACT EVIDENCE
```
production.yml: pages deploy site/dist-deploy --project-name=worldtrafficcameras --branch=main
production.yml: pages deploy ... --project-name=worldtrafficcameras-map --branch=main
server-deploy.yml: MAP_HOST default live.godsatlas.com; zone lookup ?name=godsatlas.com; CNAME MAP_HOST -> <tunnel>.cfargotunnel.com
repo variable: HEALTH_BASE_URL=https://live.godseyeview.ca
```

## 7. MY QUESTION
Give me the safest step-by-step order to move everything to godsatlas.com and then remove godseyeview.ca and the "worldtrafficcameras" names, where every step can be checked and undone before the next.
My plan: (1) map server deploy creates live.godsatlas.com; check it loads; (2) site deploy attaches godsatlas.com + www; check pages, health file, embed, robots noindex; (3) update HEALTH_BASE_URL; (4) only then detach godseyeview.ca from Pages and delete its old DNS and tunnel route; (5) keep the Pages project names (renaming means a new project), or create new projects "godsatlas" and "godsatlas-map", switch, verify, then delete the old ones.
Attack it: what did I miss, what can lose data or break the live map, and is deleting the old Pages projects ever worth the risk versus just leaving their pages.dev names unused?

## 8. WHAT I WANT BACK
Numbered runbook (step, check, rollback), then risks ranked, then a yes/no on deleting the old Pages projects. "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (2026-12-06; ChatGPT Think 2m59s and a fresh Claude review, both read in full)
Both: move GO in order, deletion NO-GO. Keep Pages projects worldtrafficcameras and worldtrafficcameras-map (the site itself and the map data the importers read; Cloudflare cannot rename them). Keep the godseyeview.ca registration (a lapsed name can be bought and used to copy the site). Fixes applied: server-deploy looks up the godsatlas.com zone before touching the tunnel and keeps live.godseyeview.ca on the tunnel (OLD_MAP_HOST) until retirement; production.yml attaches the Pages domain before creating its CNAME and never overwrites a conflicting record. Backup: ../before-godsatlas-2026-12-06.bundle + patches.
Owner steps first: (1) Cloudflare API token must cover godsatlas.com (Zone Read, DNS Edit, Pages Edit, Tunnel Edit); (2) Email Routing for contact@godsatlas.com (it is on the site and security.txt). Retire old names only after 7 green days and before go-live.
