# Plan: God's Eye View (godseyeview.ca)

Older: docs/archive/plan-2026-11-28-sweep.md (SWEEP), plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
1. WAITING search data: local time; road pages up to 15 phone screens with closures. Near, layers, home checked live 2026-11-30.
2. WAITING Mike: uses film failed review twice; not posted. Open: rights (California, NASA GIBS), phone overlays, post text, takedown plan. Packet: 2026-11-30-video-end-to-end.md.
3. WAITING owner: 0 of 5 guides pass guide-gate; first pass needs its PAGES.md line.
4. WAITING iPhone: map service worker (ops/deploy/map-sw) runs radar, clouds, lightning, bikes, some transit and rail; not seen on an iPhone.
5. WAITING server: 813 parity gaps (old pin); adsb.lol 500 a day. NO SPEND (Mike 12-01): no voice, Google 3D. Free keys: OpenAQ, AISStream, TomTom. iNaturalist terms unread. Cables: open data. Directions off at high traffic.
6. WAITING feed: Estonia road page is an old cached copy (feed times out). Never merge the 558 views; tfl and taiwanwra keep their last good rows.
7. WAITING search data (minute-fresh; few places): I-10 truck parking (6 sites), Hong Kong journey times. WAITING go-live: reliability history, refresh interval, incident to camera.
8. WAITING search data: border, agency, ferry, hazard pages, Photon, Queensland, Kentucky, Spanish.
9. WAITING go-live: HSTS, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. WAITING go-live: free listings (awesome-lists, OSM wiki), owner posts;
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers; /api/firms and /api/mapillary/status in the proxy. SWEEP 12.

## 1. OWNER ONLY
- NAME: owner 2026-11-29 "Keep the name change it later if googlr penalty". Trademark (godseyeview.ai/brand); rename on a complaint or penalty.
- Ask 5 people to find a named camera on their phone (4 must do it in 20 s).
- GO LIVE: ChatGPT 12-05 NOT-READY (2026-12-05-whats-next-handoff.md). Claude next: URL list + crawl of every route after Caltrans recheck (~13:00 UTC 12-05); Madrid/Iowa/Estonia; per-type gates; old domain redirect; HSTS; map credits. Mike: iPhone test, 5-person test, operator name. Then GO, go-live.json, Mike.
- Keys by `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign-ups: Georgia, Utah, Alaska, Wisconsin, Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC.
- Social: no account yet. Mike: email, password, birthday, codes, terms. Post nothing before go-live.
- Fix: build-inventory.mjs run locally drops the ECCC row. Stop the staging schedule? OpenSky not bought until traffic (owner 11-30).
- Before ads: licence rows, Cesium credit, Esri imagery, OSM tiles. Optional: OpenSky.

## 2. STATUS
- Site: godseyeview.ca, live, noindex; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified.
- Counts: `node ops/status-counts.mjs`.

- After go-live measure US ranking (.ca is a Canada signal). Open-Meteo is restricted.

## 9. DEBATE LOG (older rows: archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-12-05 | What next, how close? ChatGPT: NOT-READY | PROMPT: docs/chatgpt-prompts/2026-12-05-whats-next-handoff.md (decision at end). MISSING: URL list, crawl, phone tests, Madrid/Iowa UNKNOWN. |
| 2026-12-01 | Better than rivals? ChatGPT, Gemini: MIXED | PROMPT: docs/chatgpt-prompts/2026-12-01-better-than-rivals.md (decision at end). MISSING: phone, testers, Caltrans picture permission UNKNOWN. |
| 2026-12-01 | Rival 38,000 pages: copy? ChatGPT: no; 10-20 pages first | PROMPT: docs/chatgpt-prompts/2026-12-01-rival-38000-pages.md (decision at end). MISSING: their index count UNKNOWN. |

## Moved 2026-12-05
3. WAITING 2026-12-05 go-live first; brand pages are guides: guide-gate needs fresh Claude + ChatGPT + Gemini review each. RIVAL GAPS (verified 12-01 packets): (a) brand pages they rank with: God's Eye View alternative, how-to-use, X-vs-Y compare (we have only /gods-eye-view/); (b) live planes, ships, radar, transit, news (need server); (c) they show camera pictures, we link out (licence); (d) release 10-20 best pages first, no 38k city factory.
| 2026-12-01 | Better than rivals? ChatGPT, Gemini: MIXED | PROMPT: docs/chatgpt-prompts/2026-12-01-better-than-rivals.md (decision at end). MISSING: phone, testers, Caltrans picture permission UNKNOWN. |
| 2026-12-05 | What next, how close? ChatGPT: NOT-READY | PROMPT: docs/chatgpt-prompts/2026-12-05-whats-next-handoff.md (decision at end). MISSING: URL list, crawl, phone tests, Madrid/Iowa UNKNOWN. |
| 2026-12-05 | Server size at 300k visits? CPX22 | PROMPT: docs/chatgpt-prompts/2026-12-05-server-size-300k.md (decision at end). MISSING: real map-engine RAM, feed response sizes. |
| 2026-12-06 | How to enforce the 5 steps? Hard checks, B first | PROMPT: docs/chatgpt-prompts/2026-12-06-enforce-five-step.md (decision at end). MISSING: branch protection, timing history, artifact reuse. |
| 2026-12-06 | What else on the server? Less, not more | PROMPT: docs/chatgpt-prompts/2026-12-06-server-uses.md (decision at end). MISSING: peak RAM, prod-build test, AIS terms. |
1. WAITING 2026-12-05 deploy runs (~50 min each). GO LIVE TONIGHT 12-05: Caltrans full recheck (3 deploys) -> rebuild 154-URL list + crawl (done once: 0 problems) -> fresh ChatGPT GO -> Mike "go live" -> Search Console sitemap.
2c. WAITING 2026-12-06 send packet docs/chatgpt-prompts/2026-12-06-feature-pages.md (owner "go"). Ahrefs: godseyeview.space ~100k/mo from 13 URLs (brand + feature pages, guess). NEXT: ChatGPT packet on feature pages (earthquake, wildfire, weather, flights via adsb.lol ODbL, satellites via CelesTrak/UCS, radio via Radio Browser PDDL; OpenSky off). Each needs nearest cameras or other info gain.
3. WAITING 2026-12-05 go-live first. Rival gaps (12-01 packets): brand pages (alternative, how-to, compare; guide-gate needs 3 reviews), planes/ships/radar (server), pictures (owner 12-05: show them, browser loads from agency). Launch all 154 gated pages at once (owner 12-05).
4. WAITING 2026-12-05 agents running: BUILDING (agents): camera pictures, Singapore+NZ cameras, search/link-click analytics. NEXT: road coverage score, I-95/I-90/I-10/401 pages, per-camera pages with uptime, search/near-me without JS. KEYS (Mike signs up): Ohio OHGO, 511NY, DriveNC, Ontario, Alberta. Packet: 2026-12-05-rival-gap-crawl.md.
2. WAITING 2026-12-06 deploy re-measure (new workflow files blocked while slow). Reboot test passed 12-06 (all healthy in <1 min). Prod build dropped: OOMs on 2 GB, dev server fits (~740 MB free). Next (packet server-uses.md): health check + feeds into own workflows; AIS terms for a ship relay (OWNER: may the map server run read-only adapters?), else drop ships after 12-31.
2g. WAITING go-live: /argos-atlas-alternative/ built 2026-12-06 (critic PASS round 2). Re-check Argos prices and counts monthly (next 2027-01-06, via ChatGPT packet); demand check in Search Console after go-live.
| 2026-12-06 | Scale to 1,200 pages vs rival 13,000? C: 154, then 25, then ~415 | PROMPT: docs/chatgpt-prompts/2026-12-06-scale-pages.md (decision at end). MISSING: rival traffic, backlinks, demand per page. |
| 2026-12-06 | Fewest pages, no traffic lost? ~110 pages (ChatGPT 118, Gemini 104) | PROMPT: docs/chatgpt-prompts/2026-12-06-no-traffic-lost.md (decision at end). MISSING: keyword demand per city/road UNKNOWN, URL-level rival traffic UNKNOWN. |
