# Plan: God's Atlas (godsatlas.com)

Goal: beat argosatlas.com, godsviewai.com, godseyeview.space on user value. Old plans: docs/archive/ (full: plan-2026-12-06-before-streamline.md).

## Next (top to bottom; the Stop hook reads this heading)
Rule (owner 12-06): WAITING only as "WAITING <date> on: <outside who/what>"; waiting on another item = do it now.
0. OWNER HOLD DEPLOY (12-06): production.yml DISABLED (its 3-hourly cron ships main). Re-enable only on owner word: gh workflow enable production.yml.
1. WAITING 2026-12-06 on: pre-commit site tests (~10 min, background job) to land the importer commit (Idaho+UDOT shared IBI-511 lib, OHGO; link-only, owner OK 12-06) + tracker + CLAUDE.md pointer + flaky A2 test fix; push.
2. WAITING 2026-12-06 on: licence-check agent (background), licence gate on data/gap-candidates.json (263 rows 12-06: 52 built, 3 approved, 171 candidate, 37 off): read terms for the top quick wins (GDACS, NOAA aurora, adsb.lol military/squawk, GEV transit feeds, EONET, NWS, tides, fire perimeters); day/night = GEV lighting switch.
3. NOW critic nits applied in source 12-06; build + shots + critic after item 1: wall titles place+road not raw IDs; caption on solid backing; desktop H1 2 lines; city <=6 cams: no wall repeat; Pause at wall edge.
4. WAITING 2026-12-06 on: ChatGPT still writing; then read debate (chatgpt.com/c/6b1602de-ee3c-83e8-a8b7-e0e5f5bee1b4), record DECISION in packet world-monitor-features.md, build its top 5 via original sources (AGPL code never copied).
5. NOW integration (packet gap-hunt-integration-plan.md): licence gate per row; structure debate with ChatGPT; build batches of 5 from the tracker; test that every approved row is on site; shots + critic PASS.
6. NOW after 5: redesign home + silos + internal links (owner 12-06 "boring"): EVERY layer a card with a short real loop from our globe (like Argos), grouped by category; Gemini judges shots; critic PASS.
7. NOW speed: pre-commit takes 10-20 min; measure the slow steps and cut them (5-step rule).
8. WAITING 2026-12-06 on: Gemini Deep Research reset 20:01 + ChatGPT v1 run: then run v3 parts 1-6 (Gemini, then ChatGPT, then fresh Claude) and add rows.
9. WAITING 2026-12-09 on: agency key emails (MB, NB, WI, AZ 511; NY form; Taiwan TDX). OWNER: Sweden Trafikverket login.
10. OWNER go-live: say deploy; then crawl, ChatGPT GO, "go live", Search Console + Bing, 301 godseyeview.ca, retire old names after 7 green days.
11. WAITING 2026-12-20 on: go-live: road/corridor/city upgrades, brand pages, licensed pictures, Singapore+NZ, uptime pages; Argos re-check 2027-01-06.
12. NOW Estonia feed timeout: find cause. WAITING 2027-05-21 on: licence expiry date.

## Facts to keep
- Server (Hetzner) live since 12-06: server-needing layers (ships, AIS key in secrets) are in scope.
- Gemini 12-06 (unverified): Argos's 222,324 mixes road cams with tourist/beach/port/ski webcams; US road universe ~46,100. Match Argos on road agencies, beat it on layers. Biggest new road sources: FL511 ~5,000, MN 1,932, Ontario ~1,700, CO 1,145, NE 1,056, FAA WeatherCams 994 sites.

## 1. OWNER ONLY
- Say "deploy" and later "go live" (after ChatGPT GO). Sweden Trafikverket login. iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys: gh secret set NAME --repo MwooVancity/live-camera-map.
- About page: name the operator?

## 2. PARKED
- Satellite imagery debug; guides (0 of 5 pass); uses film; Spanish; border/ferry/hazard pages; ads; area search + military bases (paid Overpass); bikeshare fixed feed list (open-proxy risk); Ahrefs city volumes.

## 9. DEBATE LOG (older rows: archive)
(rows: docs/archive/plan-2026-12-06-before-streamline.md)
