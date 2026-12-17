# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed. LIVE TARGET 2026-12-19 (owner 12-12). Launch bar = good enough (owner 12-13): each layer works as the engine draws it (phone + desktop), every source licensed, owner look-and-tick. No new items before launch; ships with Finland only do not block. Open edge cases: EDGE-CASES.md. Old: docs/archive/.

## Before search engines (noindex off): phases (owner 12-14, update after every step)
KEEP CURRENT (owner 12-15, improved prompt): get every engine and upstream update live as fast as checks allow, with the least owner input. gev-update moves the pin daily by itself; ops/engine-needs.md (rewritten automatically on each pin move) lists what the update needs. Claude items: done by Claude the same session, no asking.
  OWNER items: only sign-ups, passwords, payment, go-live; batched into Owner item 5, asked once. Session start: read ops/engine-needs.md + last gev-update run; red run or pin over 7 days = fix before plan work.
BUILT 12-16 (48deb61, 56f7f46; deploy 49715433489, verify live): 5-block home (2,444 px phone, globe still dated 13 Dec, critic PASS), /map/ real-event stages + 45 s error, live-check gate after deploy, health.yml red on failure, daily deploy, one layer count, MLIT row split, one ships sentence, city pages by count (Vancouver).
ROOT CAUSE 12-16: site.yml failed since the engine update (privacy host moved file), production skipped every step yet said success; fixed 660925d. NEXT: site.yml job failure must turn the run red (today continue-on-error hides it); production must fail when its gate skips.
OPEN UI (owner 12-16: front end first, keep all layers): happening-now cards show last good value + age instead of UNAVAILABLE; globe still refreshed automatically (not hand-picked); footer one sentence; then globe loading screen live check, earthquake page, hazards hub, Vancouver city page; roll out.
ENGINE TIPS 12-16: no still/og export in engine; layer pictures = headless shot of ?embed=1#v=2&l=<token> (extend ops/reports/globe-shot.mjs, add workflow step). Unused: gev:view postMessage, per-layer heading/pitch.
  gev/docs/media/site clips not ours. Earthquake = template only if fresh critic says closest to engine (owner 12-16). DESIGN.md line 23: change UNAVAILABLE to last-good + age.
OVERNIGHT 12-17 (owner asleep: "make sure you're not missing anything"). Per finished workflow, in order, no skipping:
  1 read EVERY agent result to its last line (journal.jsonl if cut); a FAIL/REJECT = fix + re-run that part, never merge it.
  2 merge passing worktree diffs (git apply --3way), full site + repo tests, commit, fresh verifier per commit (report in docs/verifications/<sha>.md), push.
  3 hand-started deploy; read job RESULTS + minutes; node ops/budget/check.mjs; budget broken = cut the slow step.
  4 live check: curl pages + phone/desktop screenshots looked at; fresh critic vs engine-phone.png until PASS; then roll template to all layer pages.
  5 then plan.md top to bottom (OPEN UI, OPEN other, VERIFIER OPEN); each surprise into plan.md first (rule 8).
  6 go-live packet for ChatGPT (TEMPLATE.md, engine rule pasted); noindex stays until owner says "go live".
  7 morning report: every item done (with proof id), failed, skipped, owner-only; never "done" without proof.
DEEP AUDIT 12-17: 84 findings in docs/verifications/audit-2026-12-17.md (backlog; mark each fixed there). Wave 1 running: guards 35-37/44/55-56, dead tests 38-42, map server 1-2/4-6/9. Next: security 46-53 (npm audit critical astro, root SSH, token scope, CSP unsafe-inline) after quake builder; then data/git bloat 23-34, docs 54-66, importers 68-70.
FACTORY 12-17 (owner: 5-step not enforced): hooks check wording, nothing measures waste. NEXT: ops/budgets.json (code deploy <=10 min, daily <=30, Actions min/week, no duplicate test/build per commit, failure emails/day) + check on real gh run data that turns red. Quick deploy 5ad14a1: measure first hand-started run.
VERIFIER OPEN 12-17 (docs/verifications/61c19a8.md): no-dispatch test only matches literal 'gh workflow run production' (miss API/workflow_run); test does not prove the daily cron is the only one; hand deploy drops /scoreboard.json and reuses camera health of any age; budget counts clock not billed minutes; gev-update.yml:3 says every 3 h.
VERIFIER fbdd2d5 (PASS, docs/verifications/fbdd2d5.md): globe-shot --accept with no path crashes (:41); live capture can save half-loaded globe (:30, person must look); dead check :46; og:image path relative to build cwd (Base.astro:12).
LICENCE RISK 12-17: hero/layer still = Esri World Imagery screenshot (imagePermission unverified). OSM static image allowed with credit (openstreetmap.org/copyright 'a static image'); OSM candidates (*osm*.candidate.png) look pale, rejected by eye.
  NEXT: read Esri terms on static reuse; allowed = keep + credit; not = OSM still + '© OpenStreetMap contributors' or no still. Before index. globe-shot --live takes map + name args (uncommitted).
VERIFIER c2518fe (PASS): failed feed can ship rows older than live (no age check, production.yml:68-75); scoreboard also reused on hand deploys; production.yml:7,9 notes stale; quick-deploy test should fail on ANY if on feed steps.
VERIFIER 569cf26 astro 7 (PASS): -webkit-backdrop-filter stripped (old iOS Safari loses blur; terminal.css:252,279, map/index.astro:101): set Safari targets in astro config + build test.
DEPLOY 12-17: hand deploy 49975505935 = 12.5 min (budget 10; feeds now refresh every deploy). Decide: raise hand budget to 15 or speed feeds. Watch script found no site.yml run for docs-only 4ab6308: check deploy gate on paths-ignored commits.
RULE 9 RISK 12-17: served dist/data/odbl/viewpoints.json has OSM viewpoint named "God's eye" (n6454457185). Rename/drop brand-matching names in the ODbL export + test that no served file contains it.
IMPORTERS 12-17 (deploy 49979459001, red step fired first time): taiwanwra made optional (verifier bbfede9: also ECONNRESET from laptop = site down/geo-block, not GitHub; fix why text, keep error cause in log, RE-CHECK BY 2026-12-24 else drop its pages);
  nws per-city forecast fails because our 'forecast old' rule rejects normal NWS update gaps (4/15 written locally): loosen to NWS's own cadence + test; tfl licence page 403 (never retry): check terms page by hand once. Hand deploy took 25 min: measure.
VERIFIER 9fcf186 (PASS): no test on printed 'Issued by NWS' line, missing-time case untested, assumes +00:00; check live city page with forecast after deploy.
OPEN other: engine hashed assets no-cache (set immutable); map search coords only; no-WebGL frame on layer pages; brand tests skip when unbuilt; commercial gate before ads; wildfire coverage note; status 90% vs catalogue; region slugs calgary/laval, montreal dup.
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
- DESIGN BAR (owner 12-14): every page and layer must be beautiful and look like the engine (dark HUD, cyan, mono labels). Shoot engine reference (phone+desktop); critic judges match to engine side by side (never picks a look); REJECT = fix + re-shoot. Engine first; deviation only with measured proof, recorded in DESIGN.md 2b. Shared fixes go in the one site stylesheet.
- P2f OPEN: 10 visitor walkthroughs on a phone browser + fresh critic (full text: docs/archive/PLAN-archive-2026-12-15.md).
- P2g EVERY LAYER (owner 12-14: too many layers to trust spot checks): one grid data/layer-matrix.json, a row per layer: page loads with data+date, fresh or marked old, draws on globe (phone+desktop), card opens with credit+link, screenshot looked at. Filled from browser-layers run + site tests + critic batches of 10. Plan.md shows N of M fully pass + the failing list.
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
- OWNER security 12-17 (exact steps in workflow wf_f997dca8 report): split Cloudflare token (Pages-only + DNS/Tunnel-only) as 2 repo secrets; server host key from Hetzner console into var SERVER_HOST_KEY; deploy user instead of root. Claude switches workflows after.
- OWNER 12-17: sign in to UptimeRobot in Chrome (logged out; Claude never logs in), then Claude adds godsatlas.com + live.godsatlas.com monitors.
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
