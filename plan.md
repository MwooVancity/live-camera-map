# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Launch bar = good enough (owner 12-13): each layer works as the engine draws it (phone + desktop), every source licensed, owner look-and-tick. No new items before launch; ships with Finland only do not block. Open edge cases: EDGE-CASES.md. Old: docs/archive/.

## Next (top to bottom; the Stop hook reads this heading)
HOW: ops/harness/hard-rules.json (R1-R16), docs/chatgpt-prompts/actions.json (review rows), EDGE-CASES.md. Engine draws first; ours last resort (R16).

### Claude
1. WAITING 2026-12-13 on: Datalastic, AISHub, VesselFinder replies (whole-world ships). Kystverket does not connect. Owner: free BarentsWatch account (Norway).

### Owner
4. OWNER look-and-tick checklist on staging (phone + desktop; P11 real phone), then ChatGPT GO. Launch 12-19.
5. OWNER keys/logins: BODS, Network Rail, opentransportdata.swiss, ECMWF, Estonia DATEX, TDX, 511NY, UCDP, Fuel UK, Roundshot, Sweden, Ontario 511.
6. OWNER 5 Gmail drafts ready to send (agency re-walk passed 12-14 desktop: nuclear list+globe card, GBIF credit+globe, home; phone in item 4) (IAEA, GBIF, TrafficWatchNI, Global Fishing Watch, Gatineau). Freesound form. Traffic Scotland sign-up. Edmonton call 780-496-5656.
7. OWNER licences: signed agreements 511NY, Michigan, Panomax; ask terms MN 511, COtrip; ask Acartia (whale layer, no licence on its site); eBird likely no; 36 parked (gap-candidates.json).
8. OWNER before go-live: test mail to the contact address; Search Console; say "go live". IAEA wants the nuclear page link.
- Claude at go-live (12-10 NO-GO item, docs/archive/2026-12-10-go-live-review.md:45): before noindex comes off, check index allowlist + sitemap + robots + canonicals on the godsatlas.com launch build.

### After launch
- 12-14 sweep of old logs: 16 non-blocking open items (5,365 cameras unchecked on status page, TfL buses + Iowa webcams approved not built, CelesTrak yes not saved, 940 links to agency home pages, parked guides/film/growth pages, NDW terms). List: docs/chatgpt-prompts/2026-12-14-every-layer-screenshots.md (answer) and this session.
9. WAITING 2026-12-12 on: launch 12-19. Then trails + power lines (data/reference/osm-lines.json), open-licence share picture, engine extras (UCS satellite info, plane/ship photos, camera health, visitor language), re-read Esri terms before ads.
10. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.

## Facts to keep
- 12-14 owner: NOT going live until every open item is closed or owner-only. Phase 1 lists (49 items, ~250 sources) given to owner; waiting for scope approval before Phase 2 (fixes, homepage redesign, sources). Local build 3 min (was 10.5).
- 12-14 rebuild chain fixed (3b719db): production now dispatches rebuild-chain (workflow_run never fired after chain-started runs). Chain proven 04:44 (49214349591). Stale policy: slow data dated up to 30 d, LIVE_ONLY hidden (SPEC S20). OpenSky on (owner, no ads); emailed. 19 unused files deleted.
- 12-14 audit of every review file: master prompts 14/15 done (P11 real phone = item 4); W6 owner, W7 after launch; EDGE-CASES stale rows closed. Phone checklist sent to Mike.
- 12-14 drought refilled (rebuild 49171692496, week 12-08); layers cache saved (layers-49171692496), restore unproven until a source fails. -all zoom dots open no card: after launch (EDGE-CASES.md).
- 12-14 ships LIVE on Open Waters: 2,318 ships, credit "Open Waters AIS" on live bundle (deploy 49188312799). 14 busy-water boxes; world box refused by personal token. Other AIS emails still unanswered.
- 12-13 FULL CHECK (do not repeat unless changed): browser runs 49160834289 + 49165564106 = all 170 layer-views finished, 168 ok, drought empty (fallback fix cd79f3a). Cards: 80/122 library views; 26 no clickable point (tile layers, -all zoom layers, 1-3 point layers off view), 16 phone taps hit the Stories teaser.
