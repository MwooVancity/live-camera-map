# Plan: God's Eye View (godseyeview.ca)

Goal: beat godsviewai.com, argosatlas.com, godseyeview.space. Older text: docs/archive/plan-2026-12-05-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
0. 12-06 Enforce 5 steps (packet enforce-five-step.md). DONE: budget block on new features, browser map gate, delete-or-justify gate on the real diff. LEFT: re-measure deploy after the reuse-health change (target <25 min).
1. WAITING 2026-12-05 deploy runs (~50 min each). GO LIVE TONIGHT 12-05: Caltrans full recheck (3 deploys) -> rebuild 154-URL list + crawl (done once: 0 problems) -> fresh ChatGPT GO -> Mike "go live" -> Search Console sitemap.
2. Server (debate 12-06, packet server-uses.md): health check + feeds into own workflows; test map as production build (no gev/ edit); then Finland/Norway AIS terms for a ship relay (OWNER: may the map server run read-only adapters?); else drop ships after 12-31. Load test 150 maps OK (p95 0.55 s, 0 errors). Left: reboot test after site deploy; prod-build (vite preview) test running.
3. WAITING 2026-12-05 go-live first. Rival gaps (12-01 packets): brand pages (alternative, how-to, compare; guide-gate needs 3 reviews), planes/ships/radar (server), pictures (owner 12-05: show them, browser loads from agency). Launch all 154 gated pages at once (owner 12-05).
4. WAITING 2026-12-05 agents running: BUILDING (agents): camera pictures, Singapore+NZ cameras, search/link-click analytics. NEXT: road coverage score, I-95/I-90/I-10/401 pages, per-camera pages with uptime, search/near-me without JS. KEYS (Mike signs up): Ohio OHGO, 511NY, DriveNC, Ontario, Alberta. Packet: 2026-12-05-rival-gap-crawl.md.
5. WAITING go-live. Then (ChatGPT 12-05): improve road and corridor pages, then city pages, honest status labels, mobile finding, coverage page.
6. WAITING: Estonia feed times out (cached page); iPhone map test; licence expiry 2027-05-21.

## 1. OWNER ONLY
- Say "go live" after ChatGPT GO. Buy server; Hetzner console: add SSH key, send IP.
- iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- About page: name the operator? Brand: keep name, rename on complaint (owner 11-29).

## 2. PARKED (not now)
- Guides (0 of 5 pass), uses film (rights open), Spanish, border/ferry/hazard pages, sign-up keys (Ontario, WSDOT, Georgia...), ads.

## 9. DEBATE LOG (older rows: archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-12-06 | What else on the server? Less, not more | PROMPT: docs/chatgpt-prompts/2026-12-06-server-uses.md (decision at end). MISSING: peak RAM, prod-build test, AIS terms. |
| 2026-12-06 | How to enforce the 5 steps? Hard checks, B first | PROMPT: docs/chatgpt-prompts/2026-12-06-enforce-five-step.md (decision at end). MISSING: branch protection, timing history, artifact reuse. |
| 2026-12-05 | Server size at 300k visits? CPX22 | PROMPT: docs/chatgpt-prompts/2026-12-05-server-size-300k.md (decision at end). MISSING: real map-engine RAM, feed response sizes. |
| 2026-12-05 | What next, how close? ChatGPT: NOT-READY | PROMPT: docs/chatgpt-prompts/2026-12-05-whats-next-handoff.md (decision at end). MISSING: URL list, crawl, phone tests, Madrid/Iowa UNKNOWN. |
| 2026-12-01 | Better than rivals? ChatGPT, Gemini: MIXED | PROMPT: docs/chatgpt-prompts/2026-12-01-better-than-rivals.md (decision at end). MISSING: phone, testers, Caltrans picture permission UNKNOWN. |
