# Plan: God's Atlas (godsatlas.com)

Goal: beat argosatlas.com, godsviewai.com, godseyeview.space on user value. Old plans: docs/archive/ (full: plan-2026-12-06-before-streamline.md).

## Next (top to bottom; the Stop hook reads this heading)
Rule (owner 12-06): WAITING only as "WAITING <date> on: <outside who/what>"; waiting on another item = do it now.
0. OWNER HOLD DEPLOY (12-06): production.yml DISABLED (its 3-hourly cron ships main). Re-enable only on owner word: gh workflow enable production.yml. 12-07: map-freshness red (hurricane data 12 h old) - owner asked to re-enable or keep holding.
1. WAITING 2026-12-09 on: agency replies (12-07: 6 yes, 4 no, IAEA asked details and was answered; ENTSO-E, GFW, eBird, iNaturalist auto-acks; IODA held by list moderator; CDOT dead address; 4 bounced). 80 sent. OWNER: 18 left that need phone/captcha/public post. 21 no-contact rows (USGS HIVIS not needed): find a contact or keep OFF.
1a. WAITING 2026-12-08 on: agency replies to 70 emails (check Gmail daily; log each in its row).
1b. WAITING 2026-12-09 on: iNaturalist reply (terms page bot-checked; emailed 12-07). Licence recheck done 12-07: EONET + GVP volcanoes ON, Google News stays OFF (no terms page; headlines are publishers' copyright).
1c. Rebuild drought + felt quakes globe-first per CLAUDE.md "GodsView Plus way" (tables undone 12-07; audit in docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md). Then HPWREN cams. OWNER: UCDP token, Fuel UK dev account. TfL: arrivals only (check). WI/MB/NB keys in secrets.
3. OWNER choose (asked 12-07): picture only on cards where one passes, or none. R3 previews: recorder works (~20-26 KB per 3 s). Failed at 300 px: quakes (3 of 71 drawn), wind (hazy), satellites (stars), data centers (sparse); flights + shipwrecks do not load from a deep link. Only radio still PASSES (parked). Then R4 gated layer pages, R5 geo links, R6 QA.
4. OWNER (item 0 deploy hold): ID/UT/OHGO cameras arrive with the next production run; layer history snapshots go on the live server, not git (git keeps deleted files forever), wired with timelines once deploys resume. World Monitor: modified B.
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
