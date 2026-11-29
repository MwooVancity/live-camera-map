# Plan: God's Eye View (godseyeview.ca)

The only plan and to-do file, under 5 KB, lines under 400 characters. Task detail, same item numbers: docs/archive/plan-2026-11-28-sweep.md (SWEEP). Older sections: docs/archive/plan-2026-11-28-full.md.

## Next (top to bottom; the Stop hook reads this heading)
1. Batches 1 and 2 live and checked 2026-11-28 (390 px frame: header 109, Seattle first row 1,495, I-5 list heading 1,782 of 1,800). Map opens no card on load; after a group click the engine still opens the nearest one. Human-testing: 2, 12 (harmless server calls) and the dark corners done; left 8 (phone map position), 10, 11. Finding 6: full-screen link moved above the map.
2. WAITING search data: guides 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md). 18 guides live or queued; no demand evidence for the rest (prove with the first ones). Owner may overrule.
3. DONE: GitHub checks green 2026-11-28; health.yml waits for the server by design.
4. Layers: about 18 work (list on /gods-eye-view/). ALPR off: its tiles come from dontgetflocked.com, no licence row or terms found; next: read its terms page. NASA hosts are already open, so the empty box is not the block list: retest with a zoomed-in view. Street level slow (9 s). Left: Directions, Data Library hosts, GEV icons, parity audit complete:false.
5. Cameras: sign wording and /status/ sign column built; check them live after the next deploy (about 690 expected). Daily per-source count cut: nobody reads it. Never merge the 558 views. tfl and taiwanwra keep their last good rows.
6. Pages: duplicate one-region countries were already noindex; long lists now skip drawing off-screen rows (Georgia page 134 KB zipped, 3,829 rows): check on a phone. Left: PAGES.md stale status text. Estonia road cameras: page 404 until the feed answers at import.
7. WAITING go-live: After go-live, licence row first, on existing pages (round 3): Finland icy-road forecast, Finland signs, I-10 truck parking, Orange County times, Hong Kong journey times, London disruptions. Then reliability history, refresh interval, incident to camera.
8. WAITING search data: Cut by round 3 unless search data asks: border, agency, ferry, hazard pages, Photon, lead mining, parity refreshes. Waiting for search data: Queensland, Kentucky, Spanish.
9. Before go-live: check live the noindex headers on pages.dev and the old domain and the new narrow CSP; HSTS at launch; hide staging, real phone, mobile speed, Rich Results Test, licence expiry 2027-05-21.
10. Round 3 done (ChatGPT ended "nothing new"; Gemini at its limit: run it once when it resets). Draft free listings (awesome-lists by stars, OSM wiki); owner posts.
11. Cleanup: outreach drafts and 3 old docs moved to docs/archive 2026-11-28 (drafts never sent, stay unsent). Left: other history docs, MapLibre line in CLAUDE.md. Five old worktrees hold uncommitted edits (OWNER: delete?).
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
| 2026-11-29 | Info-gain round 3 (ChatGPT 4 replies, last "nothing new"; signed-in temporary chat; Gemini limit) | PROMPT: docs/chatgpt-prompts/2026-11-29-info-gain-round3.md (decision at end). 7 data blocks after go-live, items 5 to 8 cut. MISSING: demand, phone, road joins UNKNOWN; feeds fresh VERIFIED(fetched by the agent). |
