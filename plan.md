# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Deploy once per batch, at the end. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
HOW: ops/harness/hard-rules.json (R1-R16) + docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md. Review rows: docs/chatgpt-prompts/actions.json. Engine draws first; ours last resort (R16).
13. WAITING 2026-12-13 on: next daily deploy. ONLY CLAUDE WORK LEFT = PAGE TESTING, once per layer (owner 12-13: no re-audits): walk each layer page + globe as visitor and agency (phone + desktop), screenshot, fix; results in data/our-drawn.json (61 left, lower BACKLOG_MAX; row entryHash goes stale when the layer changes). Then rerun the browser probe; then the held drafts go.
15. WAITING 2026-12-13 on: rebuild-chain run 49143183123 (fired by itself 17:52 UTC, sleeping) to start production ~20:40 UTC. Then check: production started by github-actions, and sun/milair/faastatus/aurora non-empty.
16. WAITING 2026-12-13 on: next chain-started production run (~20:40 UTC). Run 49139673656 = 33 min: health check 886 s, build 538 s, feeds 375 s. production.yml reuses a <12 h health result on non-schedule runs, so chain runs should be ~18 min: measure it.
17. TODO 2026-12-13 (SPEC S15) edge cases from replies: (a) 50 ga- layers only topic-searched vs engine: read each layer's engine neighbour; (b) licences re-read at source 12-13: OSM, Wikidata, USGS, EMODnet confirmed; Acartia states NO licence (whale layer): ask Acartia; NASA GIBS/EONET page 403, rest US federal; 
17b. TODO 2026-12-13 (SPEC S15) more edge cases: (c) whale panel 'iNaturalist HTTP 403': kept, honest (licence guard stays 403); (d) ships: engine /api/vessels never connected (lastMessageAt null, 19 retries 12-13): needs AISStream key+terms (item 14); keep ours till then; (e) chain breaks on a cancelled wait (daily cron restarts); (f) truth hook lets the 2nd attempt through.
1. OWNER 2026-12-13 look-and-tick checklist on staging (phone + desktop; P11 real phone), then ChatGPT GO. Launch 12-19; no mid-work deploys.
2. OWNER: keys/logins: BODS, Network Rail, opentransportdata.swiss, ECMWF, Estonia DATEX, TDX, 511NY, UCDP, Fuel UK, Roundshot, Sweden, Ontario 511.
2b. OWNER 12-13: 5 Gmail drafts held (IAEA, GBIF, TrafficWatchNI, Global Fishing Watch, Gatineau). Freesound: their form. Traffic Scotland: Data Hub sign-up. Edmonton: call 780-496-5656. Analytics popup: keep Google Analytics (popup is the law) or switch to cookieless Cloudflare Web Analytics.
14. OWNER 2026-12-13 licences: need signed agreements: 511NY, Michigan, Panomax; no terms (ask): MN 511, COtrip, AISStream; eBird likely no; 36 low-value parked (notes in gap-candidates.json).
4. OWNER before go-live: test mail to the contact address; Search Console; then say "go live". IAEA wants the nuclear page link.
6. WAITING 2026-12-12 on: launch 12-19 (no new layers before it). After: trails + power lines (data/reference/osm-lines.json), share picture with open-licence imagery, engine extras (UCS satellite info, plane/ship photos, camera health on cards, visitor language), re-read Esri terms before ads.
9. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.

## Facts to keep
- 12-13 claim re-audit: 11 overlap pairs read in engine code (0aba47e: milair, fires, whales now engine layers; rows news, ships, volcanoes, wind_us, ports, powerplants+EIA; nuclear row corrected). Licence: 14 used allowed rows rest on gev/DATA_SOURCES.md only (owner rule 11-26); bicing no licence (owner kept).
- 12-13 browser re-run 49131458480 (finder c1723c8): nuclear zoom+card OK; earthquakes are one primitive, no per-point target; Stories teaser = engine gevStoriesPopSeen, hidden in embed=1.
- 12-12 T3 (S15): /map/?lib= shows "not available yet" + reason for 0-feature layers (R13); T04 bare ?lib= uses title. T08: R14 guard site-ci.test.mjs. T05: R3 guard mapping-contract.test.mjs. T07: bg hook.

