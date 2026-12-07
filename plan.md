# Plan: God's Atlas (godsatlas.com)

Goal: beat argosatlas.com, godsviewai.com, godseyeview.space on user value. Old plans: docs/archive/ (full: plan-2026-12-06-before-streamline.md).

## Next (top to bottom; the Stop hook reads this heading)
Rule (owner 12-06): WAITING only as "WAITING <date> on: <outside who/what>"; waiting on another item = do it now.
0. OWNER HOLD DEPLOY (12-06): production.yml DISABLED (its 3-hourly cron ships main). Re-enable only on owner word: gh workflow enable production.yml.
1. OWNER OK needed to fill 29 contact forms with name + Gmail (asked 12-07; 4 federal = not needed, 4 paid = later). ALL 70 emails sent 12-07. Also, 22 no-contact rows (find a contact or keep OFF; incl. Spain DGT, AuroraX). Quote any yes in the row.
1a. WAITING 2026-12-08 on: agency replies to 70 emails (check Gmail daily; log each in its row).
1b. Licence recheck 12-07: EONET kept ON; IEM webcams ALLOWED (build); Smithsonian GVP volcanoes ON 12-07 (CC0, agent quote was wrong); Google x2 + TomTom = paid (owner); GBIF + iNaturalist allowed for CC0/CC BY records only (filter); 2 RECHECK rows left (iNaturalist: bot check, emailed; Google News: find terms) in tests/licensing/off-needs-proof.test.mjs need their quote verified + written in.
2. Redesign per ChatGPT answer (docs/chatgpt-prompts/2026-12-06-home-silo-structure-answer.md). R0 DONE 12-07: site/src/lib/layer-registry.mjs (43 cards from the tracker, 60 aerial sets = 1 card; EONET kept ON: NASA open data policy). NOW R1: 390 px + desktop wireframe of home (hero, camera wall, 6 category chips, poster cards, "View all N"); critic PASS.
3. R2 category hubs /layers/<category>/ from the registry (merge old silos, 301 old URLs); R3 poster+WebM recorder from our globe (320x180, 2-4 s, play on view, pause, reduced motion); R4 layer pages only past the gates; R5 geo links layer<->cameras; R6 QA shots + Gemini judge.
4. Approved rows to build (batches of 5): aurora, DYFI, KartaView+Panoramax, ECCC warnings, GDELT, ID/UT/OHGO cameras. Layer history (ops/history/snapshots.mjs) wired with timelines in R4. World Monitor: modified B (packet world-monitor-features.md).
7. WAITING 2026-12-08 on: next commit window: pre-commit slow = site/tests/health.test.mjs 507 s (4 tests ~90 s each rebuild the site), live 205 s, roads 130 s; share one build across those tests.
8. WAITING 2026-12-06 on: Gemini Deep Research reset 20:01 + ChatGPT v1 run: then run v3 parts 1-6 (Gemini, then ChatGPT, then fresh Claude) and add rows.
9. WAITING 2026-12-09 on: agency key emails (MB, NB, WI, AZ 511; NY form; Taiwan TDX). OWNER: Sweden Trafikverket login.
10. OWNER go-live: say deploy; then crawl, ChatGPT GO, "go live", Search Console + Bing, 301 godseyeview.ca, retire old names after 7 green days.
11. WAITING 2026-12-20 on: go-live: page upgrades, brand pages, licensed pictures, Singapore+NZ, uptime pages; Argos re-check 2027-01-06.
12. WAITING 2026-12-13 on: Tarktee DATEX API (times out 12-06; 179 cams). Licence expiry 2027-05-21.

## Facts to keep
- Never rerun ops/audit/build-inventory.mjs blind (12-06 it dropped FIRMS + 3 rows): diff by id first. IMF PortWatch OFF.
- Server (Hetzner) live since 12-06: server-needing layers (ships, AIS key in secrets) are in scope.

## 1. OWNER ONLY
- Say "deploy" and later "go live" (after ChatGPT GO). Sweden Trafikverket login. iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys: gh secret set NAME --repo MwooVancity/live-camera-map.
- About page: name the operator?

## 2. PARKED
- Paid data (Google 3D/Street View, TomTom, Liveuamap, World News API, Windy webcams): buy once revenue starts (owner 12-06).
- Satellite imagery debug; guides; film; Spanish; border/ferry/hazard pages; ads; area search + military bases (paid Overpass); bikeshare fixed feed list (open-proxy risk); Ahrefs city volumes.

## 9. DEBATE LOG (older rows: archive)
(rows: docs/archive/plan-2026-12-06-before-streamline.md)
