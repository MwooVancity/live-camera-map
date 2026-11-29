# Plan: God's Eye View (godseyeview.ca)

The only plan and to-do file. Keep it under 8 KB (harness test). Everything cut is in `docs/archive/plan-2026-11-28-full.md` (same section numbers); `docs/` is evidence, never plans.

## Next (NOW list, top to bottom; the Stop hook reads this heading)
1. Live check of design batches 1 and 2, and that no camera card opens on /map/ before a click (fix built 2026-11-28, cause: GEV navigation.js opens the nearest). Then docs/human-testing-2026-11-26.md findings 5 to 13 to recheck (map controls, map below the fold on phones, console 404s); already fixed there: map cap, failed search, region filters. Cameras near me (finding 2) to retest.
2. Guides, top 10 of 26 (docs/decisions/2026-11-28-guides-to-be-number-one.md): camera along route, near you, black or frozen, pre-drive check, pass snow, 3D globe, cameras on the globe, is the road closed, East Asia traffic vs river, can cameras identify you. Then /gods-eye-view/ page.
3. Map layers to test: Panoramax, ALPR (licence row first), NWS count, NASA imagery, bundled dams and datacentres, topo, night lights, styles and share links, Stories. Submarine Cables must load nothing; Ski Pistes stays off.
4. Merge about 2,635 likely duplicate cameras (pairs within 10 m); confirm MLIT 32,983-byte placeholder. Deploy run 46210592211 logged taiwanwra and tfl import failures: check.
5. Build: reliability history, refresh interval, road fusion, border and pass pages, Queensland (132, CC BY 4.0), Spanish.
6. Info-gain debate round 3 (ChatGPT; Gemini when its limit allows) until nothing new.
7. Pre-live: real-phone check of home, /map/, city, road; mobile speed; Rich Results Test at go-live.
8. Links in: draft free listings (GitHub awesome-lists by stars, OSM wiki); owner posts.
9. WAITING owner keys or server: Ontario, WSDOT over 1,200; server-deploy workflow (block adsbdb route lookups, DATA_SOURCES.md:32), then AIS, radar, transit, rail, news, photos. Before public: gaps BK-1, BD-1 (docs/decisions/session4-findings.md). Exact route edits ready, gitignored: docs/research/2026-11-28-closed-routes-audit.md.
10. Harness rules with no test: one-number-one-source, revenue-slots (ops/harness/rules.mjs). Camera-source leads and sign-ups: docs/research/2026-11-28-signup-triage.md (gitignored, this laptop only), docs/source-audits/. Count check per city, map feed vs registry, as a deploy gate.

## 1. OWNER ONLY
Say "go live" (removes noindex). Buy the server last (about EUR 6/month). Store keys with `gh secret set NAME --repo MwooVancity/live-camera-map` (Ontario 511, WSDOT). Sign in for Georgia, Utah, Alaska, Wisconsin 511 keys. Optional: docs/argos-hands-on-checklist.md (10 steps in your own browser). Email forwarding for contact@godseyeview.ca. Before ads: OK the rows in data/source-permissions.json and the Cesium ion credit. Optional paid: OpenSky. Name God's Eye View kept by the owner 2026-11-28 although godseyeview.ai/brand asks builders for their own name and logo; footer says not official.

## 2. STATUS
- Live, noindex: godseyeview.ca (moved 2026-11-28; worldtrafficcameras.com dropped, still attached in Cloudflare, no redirects). Google and Bing verified. Deploy: `gh workflow run production.yml --ref main`.
- 2026-11-26: 24,382 cameras, 31 sources, 15 countries; about 5,370 never checkable. Counts: `node ops/status-counts.mjs`.
- First map load 7.5 MB, about 9 s on a fast desktop (GEV code, immutable). Phone and server: not tested.

## 4. STRATEGY
Better answer than Argos for the same query, then pass its traffic (Ahrefs free, Oct 2026: 494K visits, mostly brand). Scoreboard: Search Console non-brand clicks, /map/ share links. .ca is a Canada signal (Google); measure US ranking after go-live. Archive section 4.

## 6. PAGE RULES
3+ cameras or noindex; conditions above the list; block with no licensed data is omitted; blocks hide past max age; "Beats Argos by:" line in site/PAGES.md. Blocks and max ages: archive section 6; enforced by ops/harness/page-gate.mjs. Open contradiction: Open-Meteo marked allowed in source-permissions.json but the rules say OFF until terms are read.

## 9. DEBATE LOG (ChatGPT every plan-changing round; Gemini when available)
Procedure: archive section 9 and docs/chatgpt-prompts/TEMPLATE.md. Older rows: archive.

| Date | Asked | Outcome (file) |
|---|---|---|
| 2026-11-28 | Beautiful design, SEO, helpfulness (ChatGPT temp chats 6b0b8507 and 6b0b8611, Gemini temp chat, 3 rounds each read whole; both ended "nothing new"; signed-in sessions, not guest) | PROMPT: docs/chatgpt-prompts/2026-11-28-beautiful-design-seo-helpfulness.md. Decision: docs/decisions/2026-11-28-beautiful-design-seo-helpfulness.md. 8-step spec: field borders, header, camera row, city order, road filter, content-visibility, guides and schema, dot map then /map/. Both saw 4 real screenshots. ChatGPT wrong: popup seen in a screenshot not attached; all 12 Seattle roads link (7 do). Corrects the website design row: weather stars are deliberate, attachments work. MISSING: real phone UNKNOWN; mobile CWV UNKNOWN; search demand UNKNOWN (noindex); map popup origin UNKNOWN; field border 1.35:1 VERIFIED(w3.org 1.4.11, computed); Dataset eligible type VERIFIED(Search Central). |
