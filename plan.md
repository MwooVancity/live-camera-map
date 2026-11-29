# Plan: God's Eye View (godseyeview.ca)

The only plan and to-do file, under 5 KB, lines under 400 characters. Task detail, same item numbers: docs/archive/plan-2026-11-28-sweep.md (SWEEP). Older sections: docs/archive/plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
1. Live check: design batches 1 and 2, no camera card on /map/ before a click. Then docs/human-testing-2026-11-26.md findings 5 to 13.
2. Guides: 4 of the top 10 built; next pass snow, 3D globe, cameras on the globe, is the road closed, East Asia, identify you; then /gods-eye-view/ and 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md).
3. GitHub checks green (tests, immutability fixed 2026-11-28, confirm). Dead alarm: health.yml never runs.
4. Map layers to test, Data Library blocked hosts, GEV icons, parity audit complete:false. SWEEP 4.
5. Cameras: never merge the 558 numbered views. Say so on 940 links that open an agency main page (Texas, Delaware). Detect MLIT and 511GA placeholders. tfl (403) and taiwanwra imports. Map feed 24,375 vs 24,382, then a per-city count gate.
6. Pages: Estonia page promised but absent, PAGES.md stale, search drops Cyrillic, Greek, Hangul, kana, firstSeen for Caltrans and DriveBC, duplicate hubs, huge region pages.
7. Build (licence row first): reliability history, what-changed, refresh interval, road fusion, incident to nearest camera, pass, border, agency, ferry pages, hazards, ECCC, Photon, Queensland, Kentucky, Spanish. SWEEP 7.
8. Sources: refresh world-coverage.json and traffic-parity.json, re-triage holds, mine leads. SWEEP 8.
9. Before go-live: LAUNCH=live also un-hides the map engine host, noindex fails open, hide pages.dev and staging, CSP, HSTS, font licence file, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. Info-gain debate round 3 with ChatGPT (Gemini when its limit allows) until nothing new. Draft free listings.
11. Cleanup: history docs to docs/archive, old-domain text, no-email rule vs docs/outreach, MapLibre line in CLAUDE.md, six stale worktrees, two rules without a test. SWEEP 11.
12. WAITING server or keys: Ontario, WSDOT, BK-1, BD-1, CCTV-NOSWITCH, /api/route throttle, proxy CSP, rehearsals, then live layers. SWEEP 12.

## 1. OWNER ONLY
- Say "go live". Buy the server last. Roll the Cloudflare token pasted in chat earlier, if not done.
- Keys by `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign-ups: Georgia, Utah, Alaska, Wisconsin, Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC.
- Email forwarding for contact@godseyeview.ca. Iowa DOT indemnity clause. Stop the staging schedule?
- Before ads: licence rows, Cesium credit, Esri imagery, OSM tiles. Optional: OpenSky, docs/argos-hands-on-checklist.md.
- Name God's Eye View kept 2026-11-28 against godseyeview.ai/brand's request; footer says not official.

## 2. STATUS
- Live, noindex: godseyeview.ca; worldtrafficcameras.com dropped, still attached in Cloudflare. Google and Bing verified. Deploy: `gh workflow run production.yml --ref main`.
- 2026-11-26: 24,382 cameras, 31 sources, 15 countries, about 5,370 never checkable. Counts: `node ops/status-counts.mjs`.
- Map: 7.5 MB; splash still up at 10 s on this laptop once. Phone not tested.

## 4 and 6. STRATEGY AND PAGE RULES
Answer better than Argos, then pass its traffic (Ahrefs, Oct 2026: 494K, mostly brand). .ca is a Canada signal: measure US ranking after go-live. Page rules: ops/harness/page-gate.mjs and archive section 6. Open-Meteo is restricted.

## 9. DEBATE LOG (ChatGPT every plan-changing round; Gemini when available; older rows in SWEEP and the archive)
| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-28 | Beautiful design, SEO, helpfulness (ChatGPT and Gemini, 3 rounds, both "nothing new") | PROMPT: docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. MISSING: phone, speed and search demand UNKNOWN; full row in SWEEP. |
