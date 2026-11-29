# Plan: God's Eye View (godseyeview.ca)

Older detail: docs/archive/plan-2026-11-28-sweep.md (SWEEP), plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
2. WAITING search data: guides 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md).
4. WAITING server: 813 parity gaps, Data Library hosts, Directions. Ski pistes not looked at.
5. WAITING deploy of 3cebd4b: read /status/ sign column (about 690 expected). Never merge the 558 views. tfl and taiwanwra keep their last good rows.
6. WAITING deploy of 3cebd4b: Georgia, Baton Rouge, King County, Medellin wording; recording guide 200; Georgia speed on a phone (27,606 elements); Estonia roads 404 until its feed answers.
7. WAITING go-live, licence row first: Finland icy-road forecast and signs, I-10 truck parking, Orange County times, Hong Kong journey times, London disruptions; then reliability history, refresh interval, incident to camera.
8. WAITING search data: border, agency, ferry, hazard pages, Photon, Queensland, Kentucky, Spanish.
9. WAITING deploy of 3cebd4b: noindex headers on pages.dev and the old domain, CSP. At launch: HSTS, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. WAITING go-live: free listings (awesome-lists, OSM wiki), owner posts; Gemini info-gain run when its limit resets.
11. OWNER: five old worktrees hold uncommitted edits, delete?
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers. SWEEP 12.

## 1. OWNER ONLY
- Say "go live". Buy the server last. Roll the Cloudflare token pasted in chat earlier, if not done.
- Keys by `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign-ups: Georgia, Utah, Alaska, Wisconsin, Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC.
- Email forwarding for contact@godseyeview.ca. Iowa DOT indemnity clause. Stop the staging schedule?
- Before ads: licence rows, Cesium credit, Esri imagery, OSM tiles. Optional: OpenSky, docs/argos-hands-on-checklist.md.

## 2. STATUS
- Site: godseyeview.ca, live, noindex; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified.
- Counts: `node ops/status-counts.mjs`.
- Map: 7.5 MB; splash still up at 10 s on this laptop once. Phone not tested.

- After go-live measure US ranking (.ca is a Canada signal). Open-Meteo is restricted.

## 9. DEBATE LOG (ChatGPT every plan-changing round; Gemini when available; older rows in SWEEP and the archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-28 | Beautiful design, SEO, helpfulness (ChatGPT and Gemini, 3 rounds, both "nothing new") | PROMPT: docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. MISSING: phone, speed, demand UNKNOWN. |
| 2026-11-29 | Info-gain round 3 (ChatGPT 4 replies, last "nothing new"; signed-in temporary chat; Gemini limit) | PROMPT: docs/chatgpt-prompts/2026-11-29-info-gain-round3.md (decision at end). MISSING: demand, phone, road joins UNKNOWN. |
