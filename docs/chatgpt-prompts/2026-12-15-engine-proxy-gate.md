# Engine proxy gate: how should a public deployment serve Mapillary, news, air quality? (12-15)

## Owner's exact words
"Is this really the best way still? I'm confused. Ask ChatGPT and ask a fresh spawn... I wonder how God's View.ai does it, or Argos Atlas, or another clone. We could easily destroy our site. We're fucking around with the engine. The engine is probably the best way."

## Goal
Make three map layers work for public visitors on our hosted copy of an open-source map engine, without opening the site to abuse and without fighting the engine's design.

## Facts (with sources)
- Site: godsatlas.com (static pages) embeds the map from live.godsatlas.com: a self-hosted copy of the open-source "God's Eye View" engine (MIT, Node server + browser app), run unmodified in Docker on one Hetzner server, behind nginx, behind Cloudflare.
- Engine rule (gev/src/localRequestGate.mjs): cost/quota-bearing routes refuse any request carrying any of these headers: forwarded, via, x-forwarded-for, x-forwarded-host, x-forwarded-port, x-forwarded-proto, x-real-ip, cf-connecting-ip, cf-ray. Reply: 403 {"error":"Proxied requests are not accepted"}. Its comment: protects routes that spend keys/quota (OpenAI, Google, Mapillary, OpenAQ...) from hostile cross-site pages; designed for running on your own machine (localhost / LAN opt-in). Keyless routes (terrain, overpass) have the proxy refusal switched off.
- Our nginx (ops/proxy/nginx.allowlist.conf) allowlists GET /api/mapillary/(status|tiles/coverage/z/x/y), /api/news/..., /api/air-quality/openaq and itself ADDS X-Forwarded-For and X-Forwarded-Proto. Cloudflare adds cf-connecting-ip and cf-ray. No nginx rate limit (no limit_req).
- Result (curl 12-15): /api/mapillary/status -> 403 "Proxied requests are not accepted"; Street level layer shows "LOAD FAILED". Same 403 seen 12-13 on /api/news/feed and /api/air-quality/openaq.
- Current workaround for news + air quality: we build our own snapshot copies of the same feeds (GDELT, OpenAQ) at site build time.
- Another build of ours (Cloudflare Pages static map, ops/deploy/build-static-map.mjs) redirects Mapillary coverage tiles z11-13 straight to tiles.mapillary.com with the client token (engine SECURITY.md:37 says the Mapillary client token is public by design); z14 tiles (~12 MB, engine trims them server-side) answered empty.
- Rules we must keep: never edit the engine (gev/ immutable); do what the engine does unless it has no way; never retry 429/403; never commit secrets; free hosting only.

## Options I see
A. nginx deletes the 9 proxy headers only on those 3 routes + add nginx rate limit (limit_req). Engine code path runs as designed; we bypass its safety gate for 3 routes.
B. Mapillary only: nginx redirects coverage tiles straight to Mapillary with the public client token (like our static build); z14 empty.
C. Keep our own snapshots for news/air quality; hide Street level.
D. Something else (how do other public deployments of this engine - godsview.ai, Argos Atlas, other clones - serve these layers?).

My recommendation so far: A. The owner doubts it.

## Question
Which option is safest and simplest for a solo non-coder site going live 12-19? What do other public deployments of this engine do? What could destroy the site or run up costs under each?

## Answer format
1. Verdict (one option) + one-line why. 2. Ranked risks per option. 3. What to check first.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## Fresh-agent answer 12-15 (Claude subagent, read-only)
Verdict A (strip 9 headers on 3 routes only + nginx limit_req keyed on cf-connecting-ip). Evidence VERIFIED by main session: gev/README.md:246 "Provider Settings and the News layer refuse proxied requests on purpose"; gev/README.md:275 "Use a local setup for these features"; gev/SECURITY.md:37 Mapillary client token used in the browser. UNVERIFIED (agent only): app.godseyeview.ai bundle calls /api/mapillary/*, /api/news/*, /api/air-quality/openaq (official hosted app runs them publicly; how it passes the gate is not in the repo); godsview.ai did not connect.
ChatGPT: not asked; Chrome extension not reachable 12-15 (list_connected_browsers empty).

## ChatGPT answer 12-15 (temporary chat, read to the end)
Verdict D: do NOT strip headers (A). Keep news/air snapshots for launch; Street level: try keyless KartaView/Panoramax first; Mapillary off until proven. Key finding: upstream engine now has GEV_TRUSTED_PROXY_IPS.
Claims checked by main session:
- VERIFIED: upstream README.md:247 + changelog.d/1013-trusted-proxy-allowlist.md: news, key-spending routes work behind a proxy listed in GEV_TRUSTED_PROXY_IPS; proxy may add one X-Forwarded-For + one X-Forwarded-Proto; other forwarding headers (cf-connecting-ip, cf-ray) refused.
- VERIFIED: our gev copy adced13be (2026-11-28) has no GEV_TRUSTED_PROXY_IPS; upstream main 9862c50ef (2026-12-15) is 2,646 commits ahead.
- VERIFIED: our copy already has KartaView + Panoramax in src/app/layers/streetLevel.js.
- UNVERIFIED: Mapillary 50k/day app limit; October GitHub issue; third-party fork with auth proxy.
- NOT MATERIAL: "rate limit is not authentication" (true; public map has no logins by design).
