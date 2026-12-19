# plan.md lines archived 2026-12-15 (finished items)
- P0 DONE b7c1f00: laptop edits committed (feed alert, status reasons, 4 more 511 hosts).
- P1 DONE 12-14: 49 open items + ~250 sources listed to owner (213 live, 52 blocked, 35 waiting, 25 parked, 33 never started).
  /status/ DONE 12-14: commas, leads with "91% of checked camera links work" + green/amber/red bar, one-sentence intro.
  P2b worktrees DONE 12-14: 40 removed; 14 with edits saved as patches in .claude/worktree-backups-2026-12-14 (243 MB); branches kept.
- P2b fix-its DONE 12-14: worktrees, dead guards (prompt-packets test, engine-docs test), card wording, CelesTrak yes saved.
- P2f link crawl DONE 12-14: 266 built pages, 10,249 internal links, 0 broken (map frame links skipped).
  P2h done 12-14: About "Using this site" (information only, emergencies to official warnings, sources' terms apply; test). npm audit: 8 warnings all via Astro (build tool, not served; fix = Astro 7 major): upgrade after launch with a full test run. Snow 60.7 in: NOAA's own provisional value, shown as published (decided).
  topic pages DONE 12-14: one "Open on the 3D globe" button, duplicate globe chips removed, name matches breadcrumb (test). Was: breadcrumb "Earthquakes and fires" vs h1 "Earthquakes and wildfires"; 11 pill buttons, duplicates ("X map" and "Open on the globe: X"); needs a live count + one globe button first.

## Moved from plan.md 12-15 (P2a rounds 3-6 history)
  rounds 3-4 (12-14): REJECT both, fewer issues each. Left: hero globe cut off under empty band; small story globes look like stock; raw camera ids; style stops after screen 1.
  4 rounds of CSS tweaks = wrong target (rule): next, a design spec taken from the engine own UI styles (tokens, panels, type), applied to shared components, then one critic round.
- P2a round 5 (12-14): engine spec tokens applied (neutral glass, 8% borders, blur 24px, #00d4ff); whole globe on phone. Critic r5 REJECT, small items: fixed country padding, glass main button, repeated label, globe under tab bar.
  Round 6 (12-14): captions road+town, story globes framed; critic REJECT narrowly (screen 1 ~80%). Critics now contradict each other (r4 picture-first, r6 heading-first): homepage loop stopped by the 3-round rule; next homepage pass only from your phone look-and-tick (P11) or a new reference.
  Was open for round 6: raw camera ids in captions (Sly_Park_ED50_EB_1); hero globe-first with search in a glass tray; small story globes framed; then same bar on /layers/, a topic page, a city page, /status/.


  city (Atlanta): live tiles load real agency pictures (511ga.org 176 KB, 12-14); blank only in headless lazy-load shots. DONE 12-15: counts print with commas (h1, jump link, greater-area; tests/area.test.mjs). Source note already one paragraph.
- P2d DONE 12-14: settled rows closed (actions G1 G2 -> TODO_MAX 5; EDGE stems + engine screens closed). Left open in EDGE: Acartia licence (OWNER).
- P2f+ owner 12-14 roads: site Roads pages are camera lists by highway; the map draws roads but has no Roads tab (engine, not edited). DONE (checked 12-14): each road page has "Open on the globe" at the road with l=c (cameras on); live map proof: l=c loads CCTV.

- P2a round 1 (12-14): HomeLayers lists cut, page 19,472 -> 9,554 px on phone; stale flights/ships wording fixed (local, not committed).
  Critic vs engine shot (browser-report/engine-ref-phone.png): REJECT. Fix next in shared CSS:
  1 engine logo + pill search + icon tab bar + whole globe, no text on it; 2 one filled button;
  3 cards in engine panel style (navy, cyan glow border, starfield all page); 4 line icons not emoji;
  5 mono only for labels, one-line sections, short camera captions, compact country list.

- 12-14 rebuild chain fixed (3b719db): production now dispatches rebuild-chain (workflow_run never fired after chain-started runs). Chain proven 04:44 (49214349591). Stale policy: slow data dated up to 30 d, LIVE_ONLY hidden (SPEC S20). OpenSky on (owner, no ads); emailed. 19 unused files deleted.
- 12-14 ships LIVE on Open Waters: 2,318 ships, credit "Open Waters AIS" on live bundle (deploy 49188312799). 14 busy-water boxes; world box refused by personal token. Other AIS emails still unanswered.

- P2c sources checked 12-14 (rule 16, engine first): LL2 landings already in the engine launches layer; OpenAQ stations come from the engine per view (engine-deviations row).
  After launch (our-drawn, low value now): TfL buses (arrivals only, no positions), IMO showers, eclipse paths, SatNOGS, CDC/ECDC.
- P2f walkthroughs 12-14: search (Atlanta, earthquake, fires, flights, snow, ships) all land right; near-me by typed position works (browser geolocation needs a real phone, P11); road pages open the globe with cameras on. Near-me said "Our copy is too old" when a source lags: reworded.

- 12-14 owner: NOT going live until every open item is closed or owner-only. Phase 1 lists (49 items, ~250 sources) given to owner; waiting for scope approval before Phase 2 (fixes, homepage redesign, sources). Local build 3 min (was 10.5).
- 12-13 FULL CHECK (do not repeat unless changed): browser runs 49160834289 + 49165564106 = all 170 layer-views finished, 168 ok, drought empty (fallback fix cd79f3a). Cards: 80/122 library views; 26 no clickable point (tile layers, -all zoom layers, 1-3 point layers off view), 16 phone taps hit the Stories teaser.

- P2a page types (critic 12-14, all 4 REJECT; shared fix first: no underlined links, quiet breadcrumbs, glass buttons, a visual above the fold on every page):
  /layers/: topic cards need a picture; chips as glass buttons; drop "76 data layers with data at this build" filler.
- P2e graph check 12-14 (ops/graphify-out, 131 ops files): 1 orphan deleted; 4 camera lists were by hand only and stale (Finland 11-23, DriveBC 11-24, Caltrans 11-29, Quebec 12-08): now in run-all (one request each, 2-13 s). Re-run the graph after P2 (it predates 12-14 deletions).

- P2f visitor-eye checks: 10 task walkthroughs on a phone browser (find a camera on a road, near me, a layer, the globe, search, a country, status, saved, a topic page, back home); fresh-eyes critic on screenshots; crawl every link on all pages for 404s. Owner prompt that always works: "Continue plan.md".

- P2g baseline run 49442078459 (12-14, 12 shards green): 168/170 views draw data (ga-emscfelt empty both views: FIXED 12-14, list was dated by its newest quake, now by fetch; test tests/conditions/emsc-felt.test.mjs; proof = next rebuild); cards 112/170 open, 42 no clickable point, 16 tapped but no card (check each).
- P2g notes triage 12-15 (live --only, 1 runner, 16 views): "drawer did not close" (23, all desktop, 14 also had 60 s tile timeouts) did not reproduce on ga-imocams/ga-phenocam/street-level/weather-cyclones; default-view probe: Collapse DATA LAYERS closes it. Guess: 12-shard load. "tiles not loaded" 0 of 16 views today. Re-check both on next full run.

- 5-STEP SWEEP 12-16 done: static backup map, 5 dead workflows, 4 unread data files deleted (b536a24). Kept rebuild-chain (GitHub cron ~1/day). GitHub secret scanning ON 12-16, session3b-scan deleted. Left: rebrand twice (nginx + rebrand-dist), immutability.yml into tests.yml, ponytail on site/ + tests.

- ENGINE FIRST 12-15 (rule 1, top): upstream engine has GEV_TRUSTED_PROXY_IPS (changelog 1013): news, OpenAQ, Mapillary routes work behind our proxy the engine way; would retire our news+air snapshot copies. Ours: adced13be 11-28, upstream 2,646 commits ahead.
  OWNER: update engine before or after 12-19? Then nginx: list proxy IP, drop cf-* headers, keep one X-Forwarded-For. Street level now: keyless KartaView/Panoramax already in our copy (check). Packet: docs/chatgpt-prompts/2026-12-15-engine-proxy-gate.md.

- ENGINE 3e632c19 LIVE 12-16 (server-deploy 49688545017): news, air quality (42 Vancouver stations), Street level answer 200 through the engine (curl 12-16); spoofed X-Forwarded-Host ignored. NEXT: delete our own news + air snapshot copies (engine serves them now); show Street level in browser test.
- P2g street-level LOAD FAILED: engine-way fix live 12-16 (GEV_TRUSTED_PROXY_IPS); /api/mapillary/status 200. Re-check the chip in the next browser run.
LOGO 12-16 (owner: design a new one): site + map used the engine eye logo (copied 12-14, title God's Eye View inside). Interim: cyan ring. NEXT: design a God's Atlas mark, phone + desktop shots, fresh critic PASS, then replace site/public/logo.svg.

REDESIGN FROZEN 12-16 in DESIGN.md v2 (ChatGPT + attacker converged; one build, 5-block home <=3,376 px, hard-fail list): 1 home; 2 globe loading screen (stage bar only from real engine events: check gev embed.js for progress signals first); 3 earthquake page, hazards hub, Vancouver city; roll out.
ATTACK 12-16 (fresh agent, not yet in plan): map cover hides after 30 s with no error state (map/index.astro:80); health.yml always green, ran ~1/day, checks live only; engine hashed assets served no-cache (set immutable); city pages hand-picked (Vancouver 404; calgary/laval as regions; montreal dup).
  also: production.yml runs no tests + brand tests skip when unbuilt; add one post-deploy live check (brand text, cache headers, sitemap, 404 sample); production cron every 3 h wastes minutes; map search coords only; no-WebGL dead frame on layer pages. ChatGPT browse-and-hate review pending: docs/chatgpt-prompts/2026-12-16-browse-and-hate.md.
CHATGPT BROWSED 12-16 (same packet): one layer count shown everywhere (home 95 vs /layers/ 78 live) + coverage tag per layer (world/regional/city); ships say 3 different things (/layers/ships/, /map/, /globe/); MLIT row has ODOT text (source-permissions.json:7655); broken engine layers off or labelled.
  OWNER 12-16: keep all layers (not 12); front-end UI first. Also: commercial gate before ads; wildfire page needs coverage note; status '90%' must show share of whole catalogue.

## Archived 2026-12-16 (done: 5-block home, one count, brand fixed live)
BROWSER RUN 49693488314 (12-16, engine 3e632c19): 170/170 machine ok but brand showed GOD'S EYE VIEW. 12-16 attacker: live /map/ STILL said it (frame title + credit; last deploy predated fix e7734a2). Redeploy 49706232630: verify by curl. Test misses search box (68), Layers button (54): update finders; add brand text check.
- P2a NOW homepage: 19,500 px on a phone, number lists repeat "on the globe", stale headings (ships Finland, flights 5 airports). Pass = phone visitor gets it in 5 s, map in 1 tap; fresh critic PASS.
- P2a also: home says "77 live layers" (lead) and "95 map layers" (list): one number, explained once. Counts: 77 globe layers, 95 listed layers, ~211 sources, 170 browser views. Full browser run 49442078459 started 12-14 for P2g.

## Archived 2026-12-17
- SKILLS per phase (owner 12-14): P2a content-quality-auditor on home. P2b qa-bug-hunter:hunt (site, ops), ponytail-audit site/, graphify site/. End P2 code-review medium. P3 seo-technical, web-perf, seo-schema, seo-geo, security-review, parallax-threejs:sweep (globe).
- NEW SKILLS to consider (12-14): SEO Audit plugin (Anthropic Directory, no account; offered to owner), heydamir/unslop (30k stars, UI polish; read licence+code first), Search Console skills after GSC set up. Catalogues: ComposioHQ/awesome-claude-skills, travisvn/awesome-claude-skills.

## Archived 2026-12-17 (b)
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
- P2a OPEN (critic 12-14): /layers/: topic cards need a picture; chips per engine chip.css (pressable = engine action button); drop "76 data layers with data at this build" filler.
- P2g phone panel FIXED 12-15: phone Layers tab is named 'layers Layers' and a hidden DATA LAYERS copy won .first(); finder now regex + visible=true; live --only=ga-heritage,earthquakes 12:31Z: phone notes no longer say 'no Data Layers panel button'. Open: line 68 (-all panel count read) still clicks only DATA LAYERS, fails on phone (guess, not run).
- GUARDS added 12-14: no camera list imported by hand (importers-listed test). Next: auto-count open items into plan.md; orphan-file test for ops/.

## Archived 2026-12-17 (c): P3 audits 12-15 (superseded by docs/verifications/audit-2026-12-17.md)
- P3 audits 12-15 (local site/dist, read-only; live not fetched):
  home after clip drop: 4 'hl-sec' + 4 camera links in build vs 8 ORDER layers; unchecked if 4 sections; not yet seen phone/desktop.
  thin FIXED 12-15: quiet layer pages now noindex + out of sitemap (layerIndexable; spec-guards test); live earthquake + pm2.5 pages had data (32 empty = stale local build).
  Was: 32 layer pages say "Nothing to show right now" (<140 words, pm2-5 69w); noindex/drop from sitemap while empty (check live vs stale 12-10 local data).
  ~30 layer intros are one template sentence: write per-layer facts or noindex. /near/ 74w client-only. no2-pollution 94w, wildlife-records 136w thin.
  quality: /roads/i-210/ stretch "Xxx (1)"; norway/norway duplicate slug; georgia cameras 60k words, mountain-height-map 71k: paginate.
  SEO: 0/266 pages og:image or twitter:card; 188 titles >60 chars; 83 descriptions >160 (/cameras/canada/ 906); 404 canonical DROPPED 12-15 (noindex pages carry none; dist test); _headers noindexes only old domains, not godsatlas.com (guard test 12-15; go-live = unset PUBLIC_NOINDEX). hreflang n/a (English only).
  sec (low): CSP has no script-src/frame-src; add frame-src live.godsatlas.com + script allowlist, run tests/deploy/headers.test.mjs, curl live headers.
  perf (Lighthouse mobile local): NSW page CLS 0.115 from Inter swap (preload + size-adjust); home TBT 250 ms from Earth globe script 476 ms (start on idle/visible); render-blocking CSS 70-200 ms (inlineStylesheets); short-cache assets (guess, check live Cache-Control); home images -77 KiB, jetbrains-mono-700 needed?

## Archived 2026-12-17 (d)
- P2h GAPS not covered elsewhere (owner 12-14 "list literally everything"):
  visitors: site logo (cyan target) differs from engine logo (eye+globe); visitor counts exist (Cloudflare, no cookies; 12-14 correction) but nobody reads them; visitor JS errors unseen; map on slow phone/3G untested; server-down message untested; no share pictures; English only.
  google: thin-page risk on 174 indexable pages (sample with content-quality-auditor); demand unproven (own rule: 1 page, then 25, Search Console day 1); no competitor benchmark (W7).
  money: no plan; OpenSky non-commercial, Esri terms, OpenAQ no-compete all clash with ads.
  legal: terms-of-use page unchecked; attributions page completeness (ODbL); 54 licence emails unanswered.
  ops: no outage alert reaches owner (phone push, not email); no owner restart page; Hetzner/Cloudflare costs and limits unchecked; Open Waters personal token can stop; no npm audit; snow 60.7 in shown as-is.
  P2h OWNER: phone push alert when the site is down (free uptime service, your account); lawyer-level terms page if you want one; Hetzner bill and Cloudflare plan limits (your accounts).
  process: engine reference shots (only 1 so far); find tests that test nothing (3 found 12-14); 42 old worktrees.
- P2g OPEN test fault 12-15: zoom finder misses points that are on screen (flights phone shot shows thousands, note says none); weather-cyclones true miss (storms are SH, view opens on N America). Tried adding Entity/dataSource scan: still missed flights and hit the 4-min cap on fire-perimeters+cyclones desktop; reverted. Next: probe what primitive flights use.
  16 no-card: 6 are -all dot layers (known, after launch); 10 engine layers (radio, rocket-launches, transit, rail, shipwrecks; phone+desktop): real-tap check in P2f walkthroughs.
  Test notes: "no Data Layers button" (110) was the test (phone tab is "Layers"): fixed 12-14, local run earthquakes phone+desktop clean. No search box 49: FIXED 12-15 in the test (live map has the box; 40 of 49 had a card open that took the click; test now presses Escape first; heritage+evde 4/4 found it).
  The other 9 were slow-runner views (60 s+ load). NEW 12-15: phone still notes "no Data Layers panel button" (heritage, evde): find the real phone tab name.
  Still to triage: 66 tiles not loaded in 60 s, 49 no search box, 35 zoomed at centre, 23 drawer did not close, 13 hit 4-min cap.
VERIFIER fbdd2d5 (PASS, docs/verifications/fbdd2d5.md): globe-shot --accept with no path crashes (:41); live capture can save half-loaded globe (:30, person must look); dead check :46; og:image path relative to build cwd (Base.astro:12).
LICENCE 12-17 globe still: Esri item 10df2279 licenseInfo = Esri Master License; 'not intended to be used to export tiles for offline' = no grant to republish a still. DECIDED: before index swap to OSM still + '© OpenStreetMap contributors' (static image allowed, openstreetmap.org/copyright), after page-types builder. Looks paler: owner may prefer no still.
VERIFIER OPEN 12-17 (docs/verifications/61c19a8.md): no-dispatch test only matches literal 'gh workflow run production' (miss API/workflow_run); test does not prove the daily cron is the only one; hand deploy drops /scoreboard.json and reuses camera health of any age; budget counts clock not billed minutes; gev-update.yml:3 says every 3 h.
DEEP AUDIT 12-17: 84 findings in docs/verifications/audit-2026-12-17.md (backlog; mark each fixed there). Wave 1 running: guards 35-37/44/55-56, dead tests 38-42, map server 1-2/4-6/9. Next: security 46-53 (npm audit critical astro, root SSH, token scope, CSP unsafe-inline) after quake builder; then data/git bloat 23-34, docs 54-66, importers 68-70.
LICENCE BLOCKER 12-17 DriveBC pictures: imagePermission unverified; BC Data Catalogue has no webcam dataset (package_search webcam = 0); gov.bc.ca copyright: 'may not be reproduced or redistributed without the prior written permission'. Default before index: DriveBC cameras link-only (no pictures). OWNER go to email BC for permission.
FACTORY 12-17 (owner: 5-step not enforced): hooks check wording, nothing measures waste. NEXT: ops/budgets.json (code deploy <=10 min, daily <=30, Actions min/week, no duplicate test/build per commit, failure emails/day) + check on real gh run data that turns red. Quick deploy 5ad14a1: measure first hand-started run.
STATIC-MAP: build-static-map, gev-snapshots dead but rebrand/registryRows/cctvSources still used by live server; split, then delete (OPEN).
FROZEN FEEDS 12-17 10:40: 12 layers (fires, cyclones, firms, launches, news...) read worldtrafficcameras-map.pages.dev, frozen since 12-16 00:23 (static map retired, no job builds it). Hazards cards UNAVAILABLE. Importer said "76 of 78 fresh": freshness check blind (fixed: source time vs MAX_AGE_H). Fixed aabd624+stations OMM; news: 1st verifier 0 rows, 2nd 18 rows (recheck after deploy).
CRITIC r7 12-17: home PASS phone+desktop (desktop empty area left of still; phone header logo only). OPEN: re-judge /layers/hazards/ + /cameras/canada/british-columbia/vancouver/; 404 page footer touches edges on phone. Sitemap is empty (check before go-live).
CRITIC r7b: Vancouver city PASS; hazards hub REJECT: light search box (fixed, test site/tests/critic-r7), Wildfires/Hurricanes cards show bare UNAVAILABLE (OPEN: DESIGN says last good value + age). Mono-font note wrong: engine uses JetBrains Mono.
PIC-IDS OPEN: fix page-gate id match (caltrans, digitraffic; wsdot/odot no row) before any restore. See docs/source-audits/2026-12-17-camera-picture-terms.md
PIC-IDS OPEN: page-gate id mismatch before any picture restore (detail archived).
PICTURES 12-17 (913c818, verifier PASS): ALL 6,292 camera pictures now link-only (no camera source has imagePermission allowed). Ships at next deploy. Restore per source after reading its image terms: docs/source-audits/2026-12-17-camera-picture-terms.md (research running).
- 12-14 sweep of old logs: 16 non-blocking open items (5,365 cameras unchecked on status page, TfL buses + Iowa webcams approved not built, CelesTrak yes not saved, 940 links to agency home pages, parked guides/film/growth pages, NDW terms). List: docs/chatgpt-prompts/2026-12-14-every-layer-screenshots.md (answer) and this session.
- P2g EVERY LAYER (owner 12-14: too many layers to trust spot checks): one grid data/layer-matrix.json, a row per layer: page loads with data+date, fresh or marked old, draws on globe (phone+desktop), card opens with credit+link, screenshot looked at. Filled from browser-layers run + site tests + critic batches of 10. Plan.md shows N of M fully pass + the failing list.
- DESIGN BAR (owner 12-14): every page and layer must be beautiful and look like the engine (dark HUD, cyan, mono labels). Shoot engine reference (phone+desktop); critic judges match to engine side by side (never picks a look); REJECT = fix + re-shoot. Engine first; deviation only with measured proof, recorded in DESIGN.md 2b. Shared fixes go in the one site stylesheet.

## Moved 2026-12-17 (plan.md NOW-only trim)
BUILT 12-16 (48deb61, 56f7f46; deploy 49715433489, verify live): 5-block home (2,444 px phone, globe still dated 13 Dec, critic PASS), /map/ real-event stages + 45 s error, live-check gate after deploy, health.yml red on failure, daily deploy, one layer count, MLIT row split, one ships sentence, city pages by count (Vancouver).
ROOT CAUSE 12-16: site.yml failed since the engine update (privacy host moved file), production skipped every step yet said success; fixed 660925d. NEXT: site.yml job failure must turn the run red (today continue-on-error hides it); production must fail when its gate skips.
ENGINE TIPS 12-16: no still/og export in engine; layer pictures = headless shot of ?embed=1#v=2&l=<token> (extend ops/reports/globe-shot.mjs, add workflow step). Unused: gev:view postMessage, per-layer heading/pitch.
  gev/docs/media/site clips not ours. Earthquake = template only if fresh critic says closest to engine (owner 12-16). DESIGN.md line 23: change UNAVAILABLE to last-good + age.
DEEP AUDIT 12-17: 84 findings, backlog in docs/verifications/audit-2026-12-17.md (full line archived)
FORKS 12-17 (gh api): engine 69,544 stars, 13,864 forks; top fork 8 stars, all point to the original homepage; no fork business. Rivals (Argos Atlas, GodsView) are not forks.
VERIFIER OPEN 12-17: items in docs/verifications/61c19a8.md (full line archived)
VERIFIER fbdd2d5 notes: docs/archive/PLAN-archive-2026-12-15.md
LICENCE globe still (Esri to OSM, decided 12-17): docs/archive/PLAN-archive-2026-12-15.md
VERIFIER 569cf26 astro 7 (PASS): -webkit-backdrop-filter stripped (old iOS Safari loses blur; terminal.css:252,279, map/index.astro:101): set Safari targets in astro config + build test.
DEPLOY 12-17: hand deploy 49975505935 = 12.5 min (budget 10; feeds now refresh every deploy). Decide: raise hand budget to 15 or speed feeds. Watch script found no site.yml run for docs-only 4ab6308: check deploy gate on paths-ignored commits.
RULE 9 RISK 12-17: served dist/data/odbl/viewpoints.json has OSM viewpoint named "God's eye" (n6454457185). Rename/drop brand-matching names in the ODbL export + test that no served file contains it.
GRAPHIFY 12-17: ops graph refreshed (graphify update: 1439 nodes, 3005 edges, 78 communities; audit item 22 done). God nodes commitSource 61, robotsAllows 50, fetchText 50 = audit item 15 (importers copy one pattern) confirmed.
TEMPLATE PASS 12-17 (critic r6 on live deploy 07:28 UTC, no blockers; all layer pages share [layer].astro). Cosmetic: desktop empty right half; phone breadcrumb cut; leftover 'Show the live globe here' panel;
  long related-button label. Links checked 12-17 (local build, offline): 8,729 internal links in 245 pages, 0 broken (/map/, /share/ excluded). Search clicks untested. Next page types: home, hazards hub, city.
VERIFIER 859d887 (PASS): still img max-height 70vh may band on short desktop windows (guess).
DriveBC pictures: link-only live since deploy 50022000310 (full licence note archived). OWNER go needed to email BC.
DEPLOY 12-17 13:47 run 50067697361 success 14 min: hazards 4 cards live (wildfires 27). Feeds 69 of 78 fresh; 9 kept old rows (news empty, cityplanes 429, 6 fetch failed, imocams 0). OPEN: why 6 fetch failed.
MAP FALSE ALARM 12-17: our 61 layers were live all along; map-freshness looked for "ga-x" but the build writes `ga-x` (backticks). Fixed with ops/deploy/map-entries-check.mjs; efe99b7 force-recreate and 9f8ef9b log lines removed. OPEN: freshness red must fail the run.
CRITIC r7b: hazards hub fixed + live (full note archived).
FROZEN FEEDS 12-17: fixed (aabd624, 0577edc, a6c4ea5, bcd97eb; full note archived). Live after next deploy.
- ENGINE 3e632c19 LIVE 12-16: news, air, Street level via engine (curl). Our news/air snapshots stay (static page text uses them). NEXT: Street level chip in browser test.
  Doc diff read 12-16: new keyless sources (GNSS adsb.lol ODbL, Open-Meteo CAMS air, SeeSat-L, Sentinel-2) need licence rows; FIRMS route 503 without FIRMS_MAP_KEY (we have the secret: check it reaches the server); MARC/Tri-Rail/Irish Rail no licence: keep off.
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

## Moved from plan.md 2026-12-17 (finished or superseded by the DONE 12-17 line)
ENGINE AUDIT 12-17 (owner: 'fix everything you missed'; fresh adversarial agent, 12 items). DONE 546d15d+07d4bfb: engine globe tap-to-load on layer hubs + camera pages, Earth.astro deleted. Audit wrong: home uses a real globe still; /passes/ = mountain passes.
  KEPT: ISS box, wildfire list, /map/ hash, our loader; workflow wf_1300c5fa-74f (4 builders, all NO-CHANGE with file:line proof): saved page (engine has no saved list), search (engine finds places, not our pages), /globe/ counts (computed), thin city noindex + meta noindex live.
OPEN WATERS 12-17: linked credit live on /layers/ships/ + /sources/ (deploy 50122552561); reply sent in thread 1a270d785892148f. Their email was in Gmail Trash (check filter).


## Moved from plan.md 2026-12-17 (finished, word for word)
  DONE 12-17 route audit = browser-layers run 50178158529 (records every >=400 per layer; no new script needed). Catalog + transit/vessel sprites opened 5859533 (live: server deploy 50184992733 12-17, catalog/transit sprite/layer-counts/mapillary overview 200, adsbdb route 403 as meant).
  12-17 judged: opened mapillary/overview (c108b24). Closed on purpose: adsbdb/route (no publishing without D. J. Taylor's OK; c5c9a61), setup/status, realtime/debug-log, local-receivers (operator tools), satellites/classified (SeeSat-L), flights/track (OpenSky). layer-counts opened (sources all already open).
  12-17 browser-layers 50178158529: rail/paths 404, inciweb 502, terrain 502 = engine/upstream (EDGE-CASES.md). Terrain 429 was CI's one address (phone visit: none). Engine retries terrain (terrain.js:242,262). Stripped UCS files harmless (satellites ok, 0 errors).
  GATE DONE 12-17: failing importers imocams (quiet page, noindex) + news (19 last-good); noindex on 3 hosts; launch build 244 pages, 138 indexed = sitemap; no thin city page; finland/finland dup + /near/ noindexed.
  12-17 route audit + proxy decisions + engine faults: moved to docs/archive/PLAN-archive-2026-12-15.md (12-17 section).

## Moved from plan.md 2026-12-18 (replaced goal line; finished DONE line)
Goal: every GEV layer on our own pages, globe-first, licensed. NO LIVE DATE (owner 12-18: not going live until nothing is left and the site is like the engine; only Mike says 'go live'/index). Launch bar = good enough (owner 12-13): each layer works as the engine draws it (phone + desktop), every source licensed, owner look-and-tick. No new items before launch; ships with Finland only do not block. Open edge cases: EDGE-CASES.md. Old: docs/archive/.
DONE 12-17 (proof): layer hubs + camera pages tap-to-load engine globe (546d15d..c63ef6a, verified); static map retired, guards on live build (1dfa6bc); map built into its image before swap, server deploy 50172258332 + 50174824152 OK, disk 9.7/38 GB;
  CACHE 12-17: renamed engine assets now year-cached, live (deploy 50216279864: /assets/index-NDH4N-Qp-ga7c8dd794.js immutable); hash = rules + original (2704fb0).
4 unverified-image sources DONE 12-17: launch <img> only Iceland+HK; proxy frames only those 2.

## Moved from plan.md 2026-12-18 (open verifier notes, word for word)
VERIFIER c2518fe (PASS): failed feed can ship rows older than live (no age check, production.yml:68-75); scoreboard also reused on hand deploys; production.yml:7,9 notes stale; quick-deploy test should fail on ANY if on feed steps.
VERIFIER 9fcf186 (PASS): no test on printed 'Issued by NWS' line, missing-time case untested, assumes +00:00; check live city page with forecast after deploy.
  RE-REVIEW 12-17 critic (5 pages, phone+desktop shots): hazards PASS; home/Vancouver/Oulu/LA REJECT. LA 36 of 51 'not answering' is real: Caltrans serves its placeholder picture (health 12-17 14:09, 8 failures, last real 12-04); page states it honestly.
VERIFIER notes c2518fe, 9fcf186 (feed age, NWS line tests): moved to docs/archive/PLAN-archive-2026-12-15.md 12-18; still OPEN there.
OPEN UI (owner 12-16: front end first, keep all layers): happening-now cards show last good value + age instead of UNAVAILABLE; globe still refreshed automatically (not hand-picked); footer one sentence; then globe loading screen live check, earthquake page, hazards hub, Vancouver city page; roll out.
  OPEN: LiveWall vs engine, layer data copies (rule 1). Phone load + screenshots after next deploy.
10. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.
- NEXT GUARD: updater lists new .env.example keys as OWNER lines automatically; summary of engine changes for owner.
- P3 final report: only OWNER / BLOCKED left, each with its next action. Then owner says "go live".
OWNER-ONLY 12-17: OSM globe still live, credited. openstreetmap imagePermission stays 'unverified' until Mike adds it to data/owner-approvals.json imageApprovals (rule 2). DriveBC + Esri rows 'restricted'; imageDenied blocks their <img> (site/tests/licence-pictures.test.mjs).
  OPEN flaky in pre-commit (pass alone): commit-tests-ci '#41' (12-17); health A2 time-budget (12-18, twice; its comment already widened once). Never two jobs on site/dist at once.
  A BROKEN: layer-page "Show the live globe here" = grey "content is blocked" box; /map/ engine in embed mode (no panel/search), pale OSM ball; Esri off (owner 12-18: use Esri); no loading bar.
  C Layer hub/silo/layer pages: grey chips, link lists, small pale globe still; no big globe or screenshots.
  D Camera/road pages: walls of tiny text, stats box beside empty gap, no map; 700 px column on wide screens; text 11-12 px; boilerplate pushes content down. /near/ nearly empty.
  B Home: small headline/button, pale static globe, text-only cards; rivals: huge live count, big button, screenshot feature grid.
UX WALK 12-18 (live, desktop; owner "list everything wrong"). FIX ORDER A-E. Not walked: phone, guides, passes, corridors, saved, data, privacy, work-zones, 404.
PICTURES 12-17 (docs/source-audits/2026-12-17-picture-terms-7.md): Iceland + HK allowed (owner yes 12-17); region LiveWall shows 6 each with linked credit (38cc7d9, 99c86de, deploys daily). DriveBC 403 (run 50105185297). Fintraffic, Toronto, Taiwan WRA, BRLA off. OPEN: credit test skips in CI (no health file); tile rename guarded.
ENGINE DIFF 12-18 (fresh agent, 22 rows, cites file:line): root causes = document site wrapped around an app; embed mode strips the engine's panel/search/cards so we rebuilt copies; lists written for Google repeat what the globe shows; "like the engine" applied to colours, not layout; no rule for sending visitors to the full app.
  Sev 1: embed everywhere (fix: open-the-globe = full app with share link); text dumps (sources 4,173 words, Vancouver 2,638, earthquake 54 cards, /map/ 120 rows); 55% empty on wide screens; globe after the lists on city/road pages; pale OSM still on home.
  OPEN 12-18: deploy cron skipped; hand run 50300717062 FAILED page gate: wa-sr-520 vs wa-sr-522 61% shared (local 52%). Gate turns digits into #, so "SR 522 at MP 4: NE 145th St" matches SR 520 names. 3 gate fixes tried, reverted (rule: wrong target).
FEEDS 12-17: the 6 "fetch failed" on run 50067697361 were a one-off (runs 50022000310, 50068363844 fine). Repeat failures: cityplanes (adsb.lol 429, no retry), imocams (0 rows). Checked 12-17: imocams = vedur.is answers 503 (one request, no retry); cityplanes = adsb.lol 429 (never retry, rule 4). Both keep last good rows (run 50122552561). Source-side; layers kept (owner: every layer unique).
  Home hero globe pale (OSM style): engine look needs Esri imagery, approved for the map only; keep or ask owner for Esri on stills.
