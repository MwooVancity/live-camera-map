# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Launch bar = good enough (owner 12-13): each layer works as the engine draws it (phone + desktop), every source licensed, owner look-and-tick. No new items before launch; ships with Finland only do not block. Open edge cases: EDGE-CASES.md. Old: docs/archive/.

## Before search engines (noindex off): phases (owner 12-14, update after every step)
STANDING ORDER (owner 12-14 "Okay"): work this list top to bottom without stopping. Each item: do, test on real data, look (phone+desktop), commit+push, update plan.md (rule 8). Visual: critic vs engine shots; 3 rounds = change approach. Owner-only items: mark OWNER with one action, skip on. Stop only when all DONE/OWNER/BLOCKED, then one short report. Free CI only.
- P0 DONE b7c1f00: laptop edits committed (feed alert, status reasons, 4 more 511 hosts).
- P1 DONE 12-14: 49 open items + ~250 sources listed to owner (213 live, 52 blocked, 35 waiting, 25 parked, 33 never started).
- P2a NOW homepage: 19,500 px on a phone, number lists repeat "on the globe", stale headings (ships Finland, flights 5 airports). Pass = phone visitor gets it in 5 s, map in 1 tap; fresh critic PASS.
- P2a round 1 (12-14): HomeLayers lists cut, page 19,472 -> 9,554 px on phone; stale flights/ships wording fixed (local, not committed).
  Critic vs engine shot (browser-report/engine-ref-phone.png): REJECT. Fix next in shared CSS:
  1 engine logo + pill search + icon tab bar + whole globe, no text on it; 2 one filled button;
  3 cards in engine panel style (navy, cyan glow border, starfield all page); 4 line icons not emoji;
  5 mono only for labels, one-line sections, short camera captions, compact country list.
- P2a also: home says "77 live layers" (lead) and "95 map layers" (list): one number, explained once. Counts: 77 globe layers, 95 listed layers, ~211 sources, 170 browser views. Full browser run 49442078459 started 12-14 for P2g.
- DESIGN BAR (owner 12-14): every page and layer must be beautiful and look like the engine (dark HUD, cyan, mono labels). Shoot engine reference (phone+desktop); critic judges each page type and each layer batch side by side with it; REJECT = fix + re-shoot. Shared fixes go in the one site stylesheet.
- P2a found while doing (12-14, rule 8):
  never build the site while a commit runs (its hook builds too; two builds deleted each other's files twice).
  owner 12-07 "clean, no glow" vs 12-14 "like the engine": 12-14 wins; CLEAN block in terminal.css now overridden by ENGINE block.
  home clips (public/home-clips) recorded before 12-10 and look like a third globe style (critic r2): re-record from the live engine or drop.
  photographic globe on home: no (Esri imagery terms); NASA night globe kept.
  country list misaligned, road names in huge mono: fixed in round 3 (local).
  sed replacement with & garbled the h1 (& = matched text): edit text with node scripts, never sed with & (12-14).
  home earthquake section picks a travel advisory as its nearest item (hazards silo mixes advisories in): caption now camera name only; check silo grouping.
  rounds 3-4 (12-14): REJECT both, fewer issues each. Left: hero globe cut off under empty band; small story globes look like stock; raw camera ids; style stops after screen 1.
  4 rounds of CSS tweaks = wrong target (rule): next, a design spec taken from the engine own UI styles (tokens, panels, type), applied to shared components, then one critic round.
- P2a round 5 (12-14): engine spec tokens applied (neutral glass, 8% borders, blur 24px, #00d4ff); whole globe on phone. Critic r5 REJECT, small items: fixed country padding, glass main button, repeated label, globe under tab bar.
  Round 6 (12-14): captions road+town, story globes framed; critic REJECT narrowly (screen 1 ~80%). Critics now contradict each other (r4 picture-first, r6 heading-first): homepage loop stopped by the 3-round rule; next homepage pass only from your phone look-and-tick (P11) or a new reference.
  Was open for round 6: raw camera ids in captions (Sly_Park_ED50_EB_1); hero globe-first with search in a glass tray; small story globes framed; then same bar on /layers/, a topic page, a city page, /status/.
- P2a page types (critic 12-14, all 4 REJECT; shared fix first: no underlined links, quiet breadcrumbs, glass buttons, a visual above the fold on every page):
  /layers/: topic cards need a picture; chips as glass buttons; drop "76 data layers with data at this build" filler.
  topic pages DONE 12-14: one "Open on the 3D globe" button, duplicate globe chips removed, name matches breadcrumb (test). Was: breadcrumb "Earthquakes and fires" vs h1 "Earthquakes and wildfires"; 11 pill buttons, duplicates ("X map" and "Open on the globe: X"); needs a live count + one globe button first.
  city (Atlanta): live tiles load real agency pictures (511ga.org 176 KB, 12-14); blank only in headless lazy-load shots. DONE 12-15: counts print with commas (h1, jump link, greater-area; tests/area.test.mjs). Source note already one paragraph.
  /status/ DONE 12-14: commas, leads with "91% of checked camera links work" + green/amber/red bar, one-sentence intro.
  P2b worktrees DONE 12-14: 40 removed; 14 with edits saved as patches in .claude/worktree-backups-2026-12-14 (243 MB); branches kept.
- P2b fix-its DONE 12-14: worktrees, dead guards (prompt-packets test, engine-docs test), card wording, CelesTrak yes saved.
  CelesTrak asks a voluntary $100/month once profiting: OWNER money call.
  SPEC Guard:todo 9 -> 0 (12-14: S5/S6/S8 site/tests/spec-guards.test.mjs; S3/S4/S17 owner look-and-tick; S2 goal; S12 engine limit; S27 owner).
  P2b left: 4-min cap checked 12-14: 13 views still hit it (map ready 22-86 s on the no-GPU runner; data+cards were checked, drag/search skipped; real-device speed in P3 web-perf). NDW: parked after launch (12-13, no published terms). scoreboard re-run.
- P2c sources checked 12-14 (rule 16, engine first): LL2 landings already in the engine launches layer; OpenAQ stations come from the engine per view (engine-deviations row).
  AFDC US chargers: NREL (now developer.nlr.gov) key requested 12-15 for owner Gmail; terms "any purpose whatsoever" + indemnity clause; next: key into gh secret, then build layer.
  After launch (our-drawn, low value now): TfL buses (arrivals only, no positions), IMO showers, eclipse paths, SatNOGS, CDC/ECDC.
- P2e graph check 12-14 (ops/graphify-out, 131 ops files): 1 orphan deleted; 4 camera lists were by hand only and stale (Finland 11-23, DriveBC 11-24, Caltrans 11-29, Quebec 12-08): now in run-all (one request each, 2-13 s). Re-run the graph after P2 (it predates 12-14 deletions).
- P2d DONE 12-14: settled rows closed (actions G1 G2 -> TODO_MAX 5; EDGE stems + engine screens closed). Left open in EDGE: Acartia licence (OWNER).
- P2f+ owner 12-14 roads: site Roads pages are camera lists by highway; the map draws roads but has no Roads tab (engine, not edited). DONE (checked 12-14): each road page has "Open on the globe" at the road with l=c (cameras on); live map proof: l=c loads CCTV.
- P2f link crawl DONE 12-14: 266 built pages, 10,249 internal links, 0 broken (map frame links skipped).
- P2f walkthroughs 12-14: search (Atlanta, earthquake, fires, flights, snow, ships) all land right; near-me by typed position works (browser geolocation needs a real phone, P11); road pages open the globe with cameras on. Near-me said "Our copy is too old" when a source lags: reworded.
- P2f visitor-eye checks: 10 task walkthroughs on a phone browser (find a camera on a road, near me, a layer, the globe, search, a country, status, saved, a topic page, back home); fresh-eyes critic on screenshots; crawl every link on all pages for 404s. Owner prompt that always works: "Continue plan.md".
- P2g EVERY LAYER (owner 12-14: too many layers to trust spot checks): one grid data/layer-matrix.json, a row per layer: page loads with data+date, fresh or marked old, draws on globe (phone+desktop), card opens with credit+link, screenshot looked at. Filled from browser-layers run + site tests + critic batches of 10. Plan.md shows N of M fully pass + the failing list.
- P2h GAPS not covered elsewhere (owner 12-14 "list literally everything"):
  visitors: site logo (cyan target) differs from engine logo (eye+globe); visitor counts exist (Cloudflare, no cookies; 12-14 correction) but nobody reads them; visitor JS errors unseen; map on slow phone/3G untested; server-down message untested; no share pictures; English only.
  google: thin-page risk on 174 indexable pages (sample with content-quality-auditor); demand unproven (own rule: 1 page, then 25, Search Console day 1); no competitor benchmark (W7).
  money: no plan; OpenSky non-commercial, Esri terms, OpenAQ no-compete all clash with ads.
  legal: terms-of-use page unchecked; attributions page completeness (ODbL); 54 licence emails unanswered.
  ops: no outage alert reaches owner (phone push, not email); no owner restart page; Hetzner/Cloudflare costs and limits unchecked; Open Waters personal token can stop; no npm audit; snow 60.7 in shown as-is.
  P2h done 12-14: About "Using this site" (information only, emergencies to official warnings, sources' terms apply; test). npm audit: 8 warnings all via Astro (build tool, not served; fix = Astro 7 major): upgrade after launch with a full test run. Snow 60.7 in: NOAA's own provisional value, shown as published (decided).
  P2h OWNER: phone push alert when the site is down (free uptime service, your account); lawyer-level terms page if you want one; Hetzner bill and Cloudflare plan limits (your accounts).
  process: engine reference shots (only 1 so far); find tests that test nothing (3 found 12-14); 42 old worktrees.
- P2g baseline run 49442078459 (12-14, 12 shards green): 168/170 views draw data (ga-emscfelt empty both views: FIXED 12-14, list was dated by its newest quake, now by fetch; test tests/conditions/emsc-felt.test.mjs; proof = next rebuild); cards 112/170 open, 42 no clickable point, 16 tapped but no card (check each).
- P2g phone panel FIXED 12-15: phone Layers tab is named 'layers Layers' and a hidden DATA LAYERS copy won .first(); finder now regex + visible=true; live --only=ga-heritage,earthquakes 12:31Z: phone notes no longer say 'no Data Layers panel button'. Open: line 68 (-all panel count read) still clicks only DATA LAYERS, fails on phone (guess, not run).
  16 no-card: 6 are -all dot layers (known, after launch); 10 engine layers (radio, rocket-launches, transit, rail, shipwrecks; phone+desktop): real-tap check in P2f walkthroughs.
  Test notes: "no Data Layers button" (110) was the test (phone tab is "Layers"): fixed 12-14, local run earthquakes phone+desktop clean. No search box 49: FIXED 12-15 in the test (live map has the box; 40 of 49 had a card open that took the click; test now presses Escape first; heritage+evde 4/4 found it).
  The other 9 were slow-runner views (60 s+ load). NEW 12-15: phone still notes "no Data Layers panel button" (heritage, evde): find the real phone tab name.
  Still to triage: 66 tiles not loaded in 60 s, 49 no search box, 35 zoomed at centre, 23 drawer did not close, 13 hit 4-min cap.
- SKILLS per phase (owner 12-14): P2a content-quality-auditor on home. P2b qa-bug-hunter:hunt (site, ops), ponytail-audit site/, graphify site/. End P2 code-review medium. P3 seo-technical, web-perf, seo-schema, seo-geo, security-review, parallax-threejs:sweep (globe).
- NEW SKILLS to consider (12-14): SEO Audit plugin (Anthropic Directory, no account; offered to owner), heydamir/unslop (30k stars, UI polish; read licence+code first), Search Console skills after GSC set up. Catalogues: ComposioHQ/awesome-claude-skills, travisvn/awesome-claude-skills.
- GUARDS added 12-14: no camera list imported by hand (importers-listed test). Next: auto-count open items into plan.md; orphan-file test for ops/.
- P3 final report: only OWNER / BLOCKED left, each with its next action. Then owner says "go live".

## Where open items live (counts 12-14; re-count when a phase ends)
- EDGE-CASES.md: 36 rows, 18 mention "open".
- data/permission-requests.json: 136 rows: 54 sent, 21 to-send, 20 owner, 26 answered, 4 bounced, 4 paid-later, 6 not-needed, 1 granted.
- docs/chatgpt-prompts/actions.json: 92 review rows, 85 done, 7 todo (P11, W6, W7, G1, G2, G6, G7).
- data/gap-candidates.json: 345 sources: 146 on site, 65 built, 89 candidate, 39 off, 4 approved, 2 blocked.
- data/world-coverage.json: 80 countries: 5 built, 8 partial, 3 small, 64 blocked.
- data/scoreboard.json (12-12, stale): 22 PASS, 12 FAIL, 44 UNKNOWN cards.
- SPEC.md: 9 rules "Guard: todo". ops/harness/hard-rules.json: 18 of 18 built.
- data/our-drawn.json: 55 layers we draw; 6 still need cards (drought + 5 -all layers).
- ops/harness/failures.jsonl: 35 past mistakes, each with a guard (2 guards dead: P2b).
- Also: data/source-permissions.json (licence rows), data/owner-approvals.json, data/engine-deviations.json, docs/archive/ (old plans).


## Next (top to bottom; the Stop hook reads this heading)
HOW: phases above; ops/harness/hard-rules.json (R1-R16), EDGE-CASES.md. Engine draws first; ours last resort (R16).

### Claude
1. WAITING 2026-12-13 on: Datalastic, AISHub, VesselFinder replies (whole-world ships). Kystverket does not connect. Owner: free BarentsWatch account (Norway).

### Owner
4. OWNER look-and-tick checklist on staging (phone + desktop; P11 real phone), then ChatGPT GO. Launch 12-19.
5. OWNER keys/logins (owner 12-15: does the 8 password sign-ups ~8 h later; Claude fills forms, owner types passwords): BODS, Network Rail, opentransportdata.swiss, ECMWF, Estonia DATEX, TDX, 511NY, UCDP, Fuel UK, Roundshot, Sweden, Ontario 511.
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
- 12-14 ships LIVE on Open Waters: 2,318 ships, credit "Open Waters AIS" on live bundle (deploy 49188312799). 14 busy-water boxes; world box refused by personal token. Other AIS emails still unanswered.
- 12-13 FULL CHECK (do not repeat unless changed): browser runs 49160834289 + 49165564106 = all 170 layer-views finished, 168 ok, drought empty (fallback fix cd79f3a). Cards: 80/122 library views; 26 no clickable point (tile layers, -all zoom layers, 1-3 point layers off view), 16 phone taps hit the Stories teaser.
