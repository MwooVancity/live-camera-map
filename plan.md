# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. Old plans: docs/archive/plan-2026-12-06-before-streamline.md.

## Next (top to bottom; the Stop hook reads this heading)
Source of truth for HOW to build: ops/harness/hard-rules.json (12 rules, test ops/harness/hard-rules.test.mjs) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md (prompts, definition of done). No layer is done until R2 browser proof.
2. OWNER (Chrome tabs open 12-08): finish BODS, Network Rail, opentransportdata.swiss, ECMWF (GloFAS) with a password; Estonia DATEX (tab reloaded 12-08: refill, tick terms, Register); sign in to TDX and 511NY (saved logins) to copy keys; go-live word; Iceland pictures; replies to IAEA (page link) and GBIF; UCDP token; Fuel UK; Roundshot; Sweden login.; email FAA WeatherCams for permission
4. OWNER before go-live: send a test mail to the contact address; Search Console; then say "go live". Consent box built 12-10. IAEA wants the nuclear page link (s.m.r.zaidi@iaea.org): reply with it.
6. WAITING 2026-12-11 on: Dresel (kontakt@dresel.systems) and Private.coffee replies (sent 12-10) for trails + power lines; Dresel test worked (Luxembourg 1,004 power-line ways, 731 hiking routes). If both say no, owner runs public Overpass from his home internet himself (his decision); Claude does not (hook blocks).
7. OWNER: GitHub drops our schedules (24 h: health 2/48, freshness 1/24, deploy 1/8). Server cron now triggers them (ops/deploy/gh-trigger.sh) once the owner puts a fine-grained token (Actions read+write, this repo) in /root/.gh-dispatch-token.
8. OWNER 2026-12-11: approve SPEC.md (8 PROPOSED decisions at its end). Building paused, except S10 below. Then work docs/chatgpt-prompts/actions.json rows in SPEC order.
12. WAITING 2026-12-12 on: workflow run wf_ced2f86e-41a (sole writer). (S11) ChatGPT master prompts (docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md L286-700), one per batch: P1 P2 P3 P4 P6 P9 P11 P12 P14 (P5 OWNER).
13. WAITING 2026-12-12 on: workflow run wf_ced2f86e-41a. (S40) run .claude/workflows/atlas-finish.js until its critic finds nothing.
9. WAITING 2026-12-11 on: calcscrape and this session closing (folders busy). Then: move calcscrape(+wt1/wt2, worktree repair), live-camera-map(+worktrees, backup), tank-royale-* to Desktop/Claude projects; rename matching ~/.claude/projects dirs. Keystores stay.
3. WAITING 2026-12-09 on: agency replies (log each in data/permission-requests.json). HPWREN = no until their January policy.

## Facts to keep
- 12-12 T2: browser run 48928016910: 132/132 ok. +6 engine layers drawn live (run 48934432910 after server-deploy 48934116839): aqhi caalerts news powerplants tides viewpoints. airquality in engine but 0 rows.
- 12-12 T03: +eonet transitus whales in engine (terms pages read, ratchet 8). Left: bikes (Bicing+BiciMAD terms pages not found); aurora drought heat spacewx gbif no2 seaice need a chart/tile route; no browser proof yet.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13).
- 12-10 OSM: viewpoints from our planet pass (cron 2nd monthly, ops/deploy/osm-monthly.sh); parks from Wikidata (OSM outlines need >1.7 GB RAM); trails/power lines cut. ODbL layers offered at /data/odbl/.
- 12-10 live check (curl godsatlas.com): noindex on; NO2, sea ice, GBIF, ports, snow depth, nuclear layers live; cameras AZ 678, WI 461, AK 658, MB 47, NB 66.
- OSM verdict 12-10 (packet 2026-12-10-own-overpass.md): no Overpass, no new IP; own server passes only. Owner: no new spend.
- ChatGPT 12-08 licence audit: 22 allowed, 2 not, 13 need permission, 69 unverified. Rechecked 12-08: NIFC keep ON (arcgis licenseInfo is only a disclaimer); OpenAQ keep ON with written yes, but its terms bar "substantially duplicate or directly compete" use of the hosted API: owner aware.
- Gap tracker 12-08: 38 candidates licence-allowed, 106 unknown (check after). emsc-lastquake, us-drought marked built.
- Paid data waits for revenue (Google 3D, TomTom, Liveuamap, World News API, Windy).
