# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Launch bar = good enough (owner 12-13): each layer works as the engine draws it (phone + desktop), every source licensed, owner look-and-tick. No new items before launch; ships with Finland only do not block. Open edge cases: EDGE-CASES.md. Old: docs/archive/.

## Before search engines (noindex off): phases (owner 12-14, update after every step)
KEEP CURRENT (owner 12-15, improved prompt): get every engine and upstream update live as fast as checks allow, with the least owner input. gev-update moves the pin daily by itself; ops/engine-needs.md (rewritten automatically on each pin move) lists what the update needs. Claude items: done by Claude the same session, no asking.
  OWNER items: only sign-ups, passwords, payment, go-live; batched into Owner item 5, asked once. Session start: read ops/engine-needs.md + last gev-update run; red run or pin over 7 days = fix before plan work.
BROWSER RUN 49693488314 (12-16, engine 3e632c19): 170/170 machine ok but brand showed GOD'S EYE VIEW. 12-16 attacker: live /map/ STILL said it (frame title + credit; last deploy predated fix e7734a2). Redeploy 49706232630: verify by curl. Test misses search box (68), Layers button (54): update finders; add brand text check.
REDESIGN FROZEN 12-16 in DESIGN.md v2 (ChatGPT + attacker converged; one build, 5-block home <=3,376 px, hard-fail list): 1 home; 2 globe loading screen (stage bar only from real engine events: check gev embed.js for progress signals first); 3 earthquake page, hazards hub, Vancouver city; roll out.
ATTACK 12-16 (fresh agent, not yet in plan): map cover hides after 30 s with no error state (map/index.astro:80); health.yml always green, ran ~1/day, checks live only; engine hashed assets served no-cache (set immutable); city pages hand-picked (Vancouver 404; calgary/laval as regions; montreal dup).
  also: production.yml runs no tests + brand tests skip when unbuilt; add one post-deploy live check (brand text, cache headers, sitemap, 404 sample); production cron every 3 h wastes minutes; map search coords only; no-WebGL dead frame on layer pages. ChatGPT browse-and-hate review pending: docs/chatgpt-prompts/2026-12-16-browse-and-hate.md.
CHATGPT BROWSED 12-16 (same packet): one layer count shown everywhere (home 95 vs /layers/ 78 live) + coverage tag per layer (world/regional/city); ships say 3 different things (/layers/ships/, /map/, /globe/); MLIT row has ODOT text (source-permissions.json:7655); broken engine layers off or labelled.
  OWNER 12-16: keep all layers (not 12); front-end UI first. Also: commercial gate before ads; wildfire page needs coverage note; status '90%' must show share of whole catalogue.
LOGO: interim cyan ring live; NEXT design a God's Atlas mark, phone + desktop shots, critic PASS, replace site/public/logo.svg.
HOW WE CHECK: SPEC S41 + ARCHITECTURE.md "How a change is proven" (owner 12-16: screenshots are part of the design). Todo: review step for flagged shots; 10-layer screenshot gate in gev-update.
STANDING ORDER (owner 12-14 "Okay"): work this list top to bottom without stopping. Each item: do, test on real data, look (phone+desktop), commit+push, update plan.md (rule 8). Visual: critic vs engine shots; 3 rounds = change approach. Owner-only items: mark OWNER with one action, skip on. Stop only when all DONE/OWNER/BLOCKED, then one short report. Free CI only.
- ENGINE 3e632c19 LIVE 12-16: news, air, Street level via engine (curl). Our news/air snapshots stay (static page text uses them). NEXT: Street level chip in browser test.
  Doc diff read 12-16: new keyless sources (GNSS adsb.lol ODbL, Open-Meteo CAMS air, SeeSat-L, Sentinel-2) need licence rows; FIRMS route 503 without FIRMS_MAP_KEY (we have the secret: check it reaches the server); MARC/Tri-Rail/Irish Rail no licence: keep off.
- NEXT GUARD: updater lists new .env.example keys as OWNER lines automatically; summary of engine changes for owner.
- WORLD COVERAGE 12-16 (audit): ~14 layers world, ~4 fill-as-you-look (OpenAQ: whole-world view gave 5 stations, engine spends 1/4 of the free hourly quota per pass), ~15 regional by source.
  Ours-limited: ships 14 boxes (Open Waters key caps 400 sq deg: OWNER better key or more boxes); global CAMS air /api/air-quality/model blocked (Open-Meteo free API non-commercial: OWNER call like OpenSky, allowed while no ads?);
  GDACS + /api/air-quality field/national/regional not allowlisted (licence first); library tiles JRC/Black Marble/Macrostrat: check render.
- GUARD MISSING 12-15: nothing checks upstream engine for fixes to our engine-deviations rows (news/air 'can never answer' 12-13 was never re-checked). Add a weekly upstream-changelog check vs engine-deviations.json.
- P2a NOW homepage: 19,500 px on a phone, number lists repeat "on the globe", stale headings (ships Finland, flights 5 airports). Pass = phone visitor gets it in 5 s, map in 1 tap; fresh critic PASS.
- P2a also: home says "77 live layers" (lead) and "95 map layers" (list): one number, explained once. Counts: 77 globe layers, 95 listed layers, ~211 sources, 170 browser views. Full browser run 49442078459 started 12-14 for P2g.
- DESIGN BAR (owner 12-14): every page and layer must be beautiful and look like the engine (dark HUD, cyan, mono labels). Shoot engine reference (phone+desktop); critic judges each page type and each layer batch side by side with it; REJECT = fix + re-shoot. Shared fixes go in the one site stylesheet.
- P2a found while doing (12-14, rule 8):
  never build the site while a commit runs (its hook builds too; two builds deleted each other's files twice).
  owner 12-07 "clean, no glow" vs 12-14 "like the engine": 12-14 wins; CLEAN block in terminal.css now overridden by ENGINE block.
  home clips DROPPED 12-15 (3 MB, 16 files, clip-saver deleted); home sections now text + nearest live road camera. Open: home has no layer visual now; new visuals = creative, owner/critic, not recorded by agents.
  photographic globe on home: no (Esri imagery terms); NASA night globe kept.
  country list misaligned, road names in huge mono: fixed in round 3 (local).
  sed replacement with & garbled the h1 (& = matched text): edit text with node scripts, never sed with & (12-14).
  home earthquake section picks a travel advisory as its nearest item (hazards silo mixes advisories in): caption now camera name only; check silo grouping.
  CelesTrak asks a voluntary $100/month once profiting: OWNER money call.
  SPEC Guard:todo 9 -> 0 (12-14: S5/S6/S8 site/tests/spec-guards.test.mjs; S3/S4/S17 owner look-and-tick; S2 goal; S12 engine limit; S27 owner).
  P2b left: 4-min cap checked 12-14: 13 views still hit it (map ready 22-86 s on the no-GPU runner; data+cards were checked, drag/search skipped; real-device speed in P3 web-perf). NDW: parked after launch (12-13, no published terms). scoreboard re-run.
  AFDC US chargers: NREL (now developer.nlr.gov) key requested 12-15 for owner Gmail; terms "any purpose whatsoever" + indemnity clause; next: key into gh secret, then build layer.
- P2f OPEN: 10 visitor walkthroughs on a phone browser + fresh critic (full text: docs/archive/PLAN-archive-2026-12-15.md).
- P2g EVERY LAYER (owner 12-14: too many layers to trust spot checks): one grid data/layer-matrix.json, a row per layer: page loads with data+date, fresh or marked old, draws on globe (phone+desktop), card opens with credit+link, screenshot looked at. Filled from browser-layers run + site tests + critic batches of 10. Plan.md shows N of M fully pass + the failing list.
- P2a OPEN (critic 12-14): /layers/: topic cards need a picture; chips as glass buttons; drop "76 data layers with data at this build" filler.
- P2h GAPS not covered elsewhere (owner 12-14 "list literally everything"):
  visitors: site logo (cyan target) differs from engine logo (eye+globe); visitor counts exist (Cloudflare, no cookies; 12-14 correction) but nobody reads them; visitor JS errors unseen; map on slow phone/3G untested; server-down message untested; no share pictures; English only.
  google: thin-page risk on 174 indexable pages (sample with content-quality-auditor); demand unproven (own rule: 1 page, then 25, Search Console day 1); no competitor benchmark (W7).
  money: no plan; OpenSky non-commercial, Esri terms, OpenAQ no-compete all clash with ads.
  legal: terms-of-use page unchecked; attributions page completeness (ODbL); 54 licence emails unanswered.
  ops: no outage alert reaches owner (phone push, not email); no owner restart page; Hetzner/Cloudflare costs and limits unchecked; Open Waters personal token can stop; no npm audit; snow 60.7 in shown as-is.
  P2h OWNER: phone push alert when the site is down (free uptime service, your account); lawyer-level terms page if you want one; Hetzner bill and Cloudflare plan limits (your accounts).
  process: engine reference shots (only 1 so far); find tests that test nothing (3 found 12-14); 42 old worktrees.
- P2g phone panel FIXED 12-15: phone Layers tab is named 'layers Layers' and a hidden DATA LAYERS copy won .first(); finder now regex + visible=true; live --only=ga-heritage,earthquakes 12:31Z: phone notes no longer say 'no Data Layers panel button'. Open: line 68 (-all panel count read) still clicks only DATA LAYERS, fails on phone (guess, not run).
- P2g OPEN test fault 12-15: zoom finder misses points that are on screen (flights phone shot shows thousands, note says none); weather-cyclones true miss (storms are SH, view opens on N America). Tried adding Entity/dataSource scan: still missed flights and hit the 4-min cap on fire-perimeters+cyclones desktop; reverted. Next: probe what primitive flights use.
  16 no-card: 6 are -all dot layers (known, after launch); 10 engine layers (radio, rocket-launches, transit, rail, shipwrecks; phone+desktop): real-tap check in P2f walkthroughs.
  Test notes: "no Data Layers button" (110) was the test (phone tab is "Layers"): fixed 12-14, local run earthquakes phone+desktop clean. No search box 49: FIXED 12-15 in the test (live map has the box; 40 of 49 had a card open that took the click; test now presses Escape first; heritage+evde 4/4 found it).
  The other 9 were slow-runner views (60 s+ load). NEW 12-15: phone still notes "no Data Layers panel button" (heritage, evde): find the real phone tab name.
  Still to triage: 66 tiles not loaded in 60 s, 49 no search box, 35 zoomed at centre, 23 drawer did not close, 13 hit 4-min cap.
- P3 audits 12-15 (local site/dist, read-only; live not fetched):
  home after clip drop: 4 'hl-sec' + 4 camera links in build vs 8 ORDER layers; unchecked if 4 sections; not yet seen phone/desktop.
  thin FIXED 12-15: quiet layer pages now noindex + out of sitemap (layerIndexable; spec-guards test); live earthquake + pm2.5 pages had data (32 empty = stale local build).
  Was: 32 layer pages say "Nothing to show right now" (<140 words, pm2-5 69w); noindex/drop from sitemap while empty (check live vs stale 12-10 local data).
  ~30 layer intros are one template sentence: write per-layer facts or noindex. /near/ 74w client-only. no2-pollution 94w, wildlife-records 136w thin.
  quality: /roads/i-210/ stretch "Xxx (1)"; norway/norway duplicate slug; georgia cameras 60k words, mountain-height-map 71k: paginate.
  SEO: 0/266 pages og:image or twitter:card; 188 titles >60 chars; 83 descriptions >160 (/cameras/canada/ 906); 404 canonical DROPPED 12-15 (noindex pages carry none; dist test); _headers noindexes only old domains, not godsatlas.com (guard test 12-15; go-live = unset PUBLIC_NOINDEX). hreflang n/a (English only).
  sec (low): CSP has no script-src/frame-src; add frame-src live.godsatlas.com + script allowlist, run tests/deploy/headers.test.mjs, curl live headers.
  perf (Lighthouse mobile local): NSW page CLS 0.115 from Inter swap (preload + size-adjust); home TBT 250 ms from Earth globe script 476 ms (start on idle/visible); render-blocking CSS 70-200 ms (inlineStylesheets); short-cache assets (guess, check live Cache-Control); home images -77 KiB, jetbrains-mono-700 needed?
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
1. WAITING 2026-12-13 on: Datalastic, AISHub, VesselFinder replies (whole-world ships). Kystverket does not connect. BarentsWatch AIS client + secrets saved 12-15 (BARENTSWATCH_CLIENT_ID/SECRET): build Norway ships layer next (engine first, R16).

### Owner
4. OWNER look-and-tick checklist on staging (phone + desktop; P11 real phone), then ChatGPT GO. Launch 12-19.
5. OWNER keys/logins (data/accounts.json; read it + gh secret list + Gmail before any sign-up). Saved 12-15: NREL, Trafikverket, BODS, BarentsWatch (Swiss 12-11). UCDP token asked by email 12-15 (mertcan.yilmaz@pcr.uu.se), WAITING; then gh secret set UCDP_TOKEN. Network Rail BLOCKED (full). Left: ECMWF, Estonia DATEX, 511NY, Fuel UK, Roundshot; TDX + Ontario keys not checked.
6. OWNER 5 Gmail drafts ready to send (agency re-walk passed 12-14 desktop: nuclear list+globe card, GBIF credit+globe, home; phone in item 4) (IAEA, GBIF, TrafficWatchNI, Global Fishing Watch, Gatineau). Freesound form. Traffic Scotland sign-up. Edmonton call 780-496-5656.
7. OWNER licences: signed agreements 511NY, Michigan, Panomax; ask terms MN 511, COtrip; ask Acartia (whale layer, no licence on its site); eBird likely no; 36 parked (gap-candidates.json).
8. OWNER before go-live: test mail to the contact address; Search Console; say "go live". IAEA wants the nuclear page link.
- Claude at go-live (12-10 NO-GO item, docs/archive/2026-12-10-go-live-review.md:45): before noindex comes off, check index allowlist + sitemap + robots + canonicals on the godsatlas.com launch build.

### After launch
- 12-14 sweep of old logs: 16 non-blocking open items (5,365 cameras unchecked on status page, TfL buses + Iowa webcams approved not built, CelesTrak yes not saved, 940 links to agency home pages, parked guides/film/growth pages, NDW terms). List: docs/chatgpt-prompts/2026-12-14-every-layer-screenshots.md (answer) and this session.
9. WAITING 2026-12-12 on: launch 12-19. Then trails + power lines (data/reference/osm-lines.json), open-licence share picture, engine extras (UCS satellite info, plane/ship photos, camera health, visitor language), re-read Esri terms before ads.
10. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.

## Facts to keep
