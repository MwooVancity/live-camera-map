# Plan: God's Eye View (godseyeview.ca)

The only plan and to-do file. Keep it under 8 KB (harness test). Everything cut is in `docs/archive/plan-2026-11-28-full.md` (same section numbers); `docs/` is evidence, never plans.

## Next (NOW list, top to bottom; the Stop hook reads this heading)
1. Live check of design batches 1 and 2; no camera card on /map/ before a click. Then docs/human-testing-2026-11-26.md findings 5 to 13: recheck map controls, map below the fold on phones, console 404s, Cameras near me.
2. Guides: 4 built 2026-11-28 (route, near you, black or frozen, before you drive). Next 6 of the top 10: pass snow, 3D globe, cameras on the globe, is the road closed, East Asia traffic vs river, can cameras identify you; then 11 to 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md), /gods-eye-view/, screenshots in the status guide.
3. GitHub checks green: tests and immutability were red on every recent push; fixes 2026-11-28 to confirm. Dead alarm: health.yml never runs (HEALTH_BASE_URL unset).
4. Map layers to test: Panoramax, ALPR (licence row first), NWS count, NASA imagery, dams and datacentres, topo, night lights, styles, share links (also with a removed camera), Stories. Submarine Cables loads nothing; Ski Pistes off. Data Library lists blocked hosts; GEV icons remain. GEV parity audit still complete:false.
5. Cameras: the "2,635 duplicates" are separate views (558 numbered 2026-11-28, none merged). 940 links open an agency main page (Texas 574, Delaware 366): say so on those rows. MLIT 32,983-byte and 511GA "Stream not available" placeholders count as reachable: detect. tfl licence page 403 from CI, refresh by hand; taiwanwra feed not JSON from CI. Map feed 24,375 vs registry 24,382: explain the 7, then a per-city count gate.
6. Pages: /cameras/estonia/estonia-roads/ promised in PAGES.md but absent; PAGES.md status text stale for nine sources; search drops Cyrillic, Greek, Hangul and kana; firstSeen missing for Caltrans and DriveBC; duplicate one-region country hubs; huge region pages.
7. Build: reliability history, what-changed feed, refresh interval, road fusion, incident to nearest camera, pass pages, link-only border page, agency and ferry and bridge pages, USGS and NOAA hazard context, ECCC alerts, Photon city search, Queensland (132), Kentucky (256), Spanish. Licence row first.
8. Sources: refresh data/world-coverage.json (64 of 80 say blocked) and traffic-parity.json (5 countries); re-triage no-terms holds; leads OpenTrafficCamMap, canada-cams, Latvia, Lithuania, Faroe, Taiwan freeway. Sign-ups: docs/research/2026-11-28-signup-triage.md (this laptop only).
9. Before go-live: LAUNCH=live also un-hides the map engine host (build-static-map.mjs): keep it noindex; noindex fails open (config.mjs); hide worldtrafficcameras.pages.dev and staging; site CSP, HSTS; OFL font licence file; real phone, mobile speed, Rich Results Test; licence rows expire from 2027-05-21.
10. Info-gain debate round 3 (ChatGPT; Gemini when its limit allows) until nothing new. Free listings drafts (awesome-lists by stars, OSM wiki).
11. Cleanup: move pure-history docs to docs/archive, stale old-domain text (runbook, mn-wzdx user agent, staging), no-email rule vs docs/outreach, MapLibre line in CLAUDE.md, six stale worktrees (check for uncommitted edits first). Harness rules without a test: one-number-one-source, revenue-slots.
12. WAITING server or keys: Ontario, WSDOT over 1,200; gaps BK-1, BD-1, CCTV-NOSWITCH (docs/decisions/session4-findings.md), /api/route throttle (FOSSGIS 1 a second), proxy CSP, load and rollback rehearsal; then AIS, radar, transit, rail, news, GBFS, photos. Conditions: docs/decisions/red-team-round3.md.

## 1. OWNER ONLY
Say "go live" (removes noindex). Buy the server last (about EUR 6/month). Store keys with `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign in for Georgia, Utah, Alaska, Wisconsin 511 keys. Roll the Cloudflare token pasted in chat earlier if not done. Sign-ups: Sweden, Oregon TTIP, 511NY, Arizona, Ohio, AFDC. Iowa DOT indemnity clause: accept or drop. Esri imagery and OSM tiles: decide before ads. Stop the staging schedule? Optional: docs/argos-hands-on-checklist.md (10 steps in your own browser). Email forwarding for contact@godseyeview.ca. Before ads: OK the rows in data/source-permissions.json and the Cesium ion credit. Optional paid: OpenSky. Name God's Eye View kept by the owner 2026-11-28 although godseyeview.ai/brand asks builders for their own name and logo; footer says not official.

## 2. STATUS
- Live, noindex: godseyeview.ca (moved 2026-11-28; worldtrafficcameras.com dropped, still attached in Cloudflare, no redirects). Google and Bing verified. Deploy: `gh workflow run production.yml --ref main`.
- 2026-11-26: 24,382 cameras, 31 sources, 15 countries; about 5,370 never checkable. Counts: `node ops/status-counts.mjs`.
- First map load 7.5 MB, about 9 s on a fast desktop (GEV code, immutable). Phone and server: not tested.

## 4. STRATEGY
Better answer than Argos for the same query, then pass its traffic (Ahrefs free, Oct 2026: 494K visits, mostly brand). Scoreboard: Search Console non-brand clicks, /map/ share links. .ca is a Canada signal (Google); measure US ranking after go-live. Archive section 4.

## 6. PAGE RULES
3+ cameras or noindex; conditions above the list; block with no licensed data is omitted; blocks hide past max age; "Beats Argos by:" line in site/PAGES.md. Blocks and max ages: archive section 6; enforced by ops/harness/page-gate.mjs.

## 9. DEBATE LOG (ChatGPT every plan-changing round; Gemini when available)
Procedure: archive section 9 and docs/chatgpt-prompts/TEMPLATE.md. Older rows: archive.

| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-28 | Beautiful design, SEO, helpfulness (ChatGPT temp chats 6b0b8507 and 6b0b8611, Gemini temp chat, 3 rounds each read whole; both ended "nothing new"; signed-in sessions, not guest) | PROMPT: docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. Decision: docs/decisions/2026-11-28-beautiful-design-seo-helpfulness.md. 8-step spec: field borders, header, camera row, city order, road filter, content-visibility, guides and schema, dot map then /map/. Both saw 4 real screenshots. ChatGPT wrong: popup seen in a screenshot not attached; all 12 Seattle roads link (7 do). Corrects the website design row: weather stars are deliberate, attachments work. MISSING: real phone UNKNOWN; mobile CWV UNKNOWN; search demand UNKNOWN (noindex); map popup origin UNKNOWN; field border 1.35:1 VERIFIED(w3.org 1.4.11, computed); Dataset eligible type VERIFIED(Search Central). |

## Finished, moved from plan.md 2026-11-29
1. DONE: batches 1 and 2 live; map opens no card on load (a group click still opens the nearest). Human-testing 8 (phone map now starts 337 px down), 10 (Save on region lists, 3,829 buttons on Georgia) and 11 (signs detected) checked live 2026-11-29.
3. DONE: GitHub checks green 2026-11-28; health.yml waits for the server by design.
