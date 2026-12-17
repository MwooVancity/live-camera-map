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
DEEP AUDIT 12-17: 84 findings, backlog in docs/verifications/audit-2026-12-17.md (full line archived)
FACTORY 12-17 (owner: 5-step not enforced): hooks check wording, nothing measures waste. NEXT: ops/budgets.json (code deploy <=10 min, daily <=30, Actions min/week, no duplicate test/build per commit, failure emails/day) + check on real gh run data that turns red. Quick deploy 5ad14a1: measure first hand-started run.
VERIFIER OPEN 12-17: items in docs/verifications/61c19a8.md (full line archived)
VERIFIER fbdd2d5 notes: docs/archive/PLAN-archive-2026-12-15.md
LICENCE globe still (Esri to OSM, decided 12-17): docs/archive/PLAN-archive-2026-12-15.md
OWNER-ONLY 12-17: OSM globe still live, credited. openstreetmap imagePermission stays 'unverified' until Mike adds it to data/owner-approvals.json imageApprovals (rule 2). DriveBC + Esri rows 'restricted'; imageDenied blocks their <img> (site/tests/licence-pictures.test.mjs).
OPEN 12-17: maryland-chart, medellin-simm, taiwan-wra, ontario-511 rows are 'unverified' but still show pictures; DriveBC links go to the .jpg, not a camera page (page URL unverified).
VERIFIER c2518fe (PASS): failed feed can ship rows older than live (no age check, production.yml:68-75); scoreboard also reused on hand deploys; production.yml:7,9 notes stale; quick-deploy test should fail on ANY if on feed steps.
VERIFIER 569cf26 astro 7 (PASS): -webkit-backdrop-filter stripped (old iOS Safari loses blur; terminal.css:252,279, map/index.astro:101): set Safari targets in astro config + build test.
DEPLOY 12-17: hand deploy 49975505935 = 12.5 min (budget 10; feeds now refresh every deploy). Decide: raise hand budget to 15 or speed feeds. Watch script found no site.yml run for docs-only 4ab6308: check deploy gate on paths-ignored commits.
RULE 9 RISK 12-17: served dist/data/odbl/viewpoints.json has OSM viewpoint named "God's eye" (n6454457185). Rename/drop brand-matching names in the ODbL export + test that no served file contains it.
IMPORTERS 12-17 (deploy 49979459001, red step fired first time): taiwanwra made optional (verifier bbfede9: also ECONNRESET from laptop = site down/geo-block, not GitHub; fix why text, keep error cause in log, RE-CHECK BY 2026-12-24 else drop its pages);
  nws per-city forecast fails because our 'forecast old' rule rejects normal NWS update gaps (4/15 written locally): loosen to NWS's own cadence + test; tfl licence page 403 (never retry): check terms page by hand once. Hand deploy took 25 min: measure.
VERIFIER 9fcf186 (PASS): no test on printed 'Issued by NWS' line, missing-time case untested, assumes +00:00; check live city page with forecast after deploy.
GRAPHIFY 12-17: ops graph refreshed (graphify update: 1439 nodes, 3005 edges, 78 communities; audit item 22 done). God nodes commitSource 61, robotsAllows 50, fetchText 50 = audit item 15 (importers copy one pattern) confirmed.
TEMPLATE PASS 12-17 (critic r6 on live deploy 07:28 UTC, no blockers; all layer pages share [layer].astro). Cosmetic: desktop empty right half; phone breadcrumb cut; leftover 'Show the live globe here' panel;
  long related-button label. Links checked 12-17 (local build, offline): 8,729 internal links in 245 pages, 0 broken (/map/, /share/ excluded). Search clicks untested. Next page types: home, hazards hub, city.
VERIFIER 859d887 (PASS): still img max-height 70vh may band on short desktop windows (guess); phone-shot.mjs overflow check false alarms (use scrollWidth) + needs MSYS_NO_PATHCONV=1 in Git Bash.
DriveBC pictures: link-only live since deploy 50022000310 (full licence note archived). OWNER go needed to email BC.
GO-LIVE 12-17: ChatGPT NO-GO (docs/chatgpt-prompts/2026-12-17-go-live-review.md ANSWER). Gate: 4 unverified-image sources link-only; OSM share image; re-review home/hub/cities; exclude failing-importer layers; X-Robots-Tag check; 245-page thin audit; contact mail + Search Console + owner 'go live'.
PICTURES 12-17 (913c818, verifier PASS): ALL 6,292 camera pictures now link-only (no camera source has imagePermission allowed). Ships at next deploy. Restore per source after reading its image terms: docs/source-audits/2026-12-17-camera-picture-terms.md (research running).
PIC-IDS OPEN: fix page-gate id match (caltrans, digitraffic; wsdot/odot no row) before any restore. See docs/source-audits/2026-12-17-camera-picture-terms.md
DEPLOY 12-17 09:35 run 50022000310 success, 13.5 min (budget 10, open). Live /cameras/canada/british-columbia/vancouver/ 0 <img>, title "54 official links" (curl 10:00; earlier /cities/ URL was a 404, my error).
CRITIC r7 12-17: home PASS phone+desktop (desktop empty area left of still; phone header logo only). OPEN: re-judge /layers/hazards/ + /cameras/canada/british-columbia/vancouver/; 404 page footer touches edges on phone. Sitemap is empty (check before go-live).
CRITIC r7b: Vancouver city PASS; hazards hub REJECT: light search box (fixed, test site/tests/critic-r7), Wildfires/Hurricanes cards show bare UNAVAILABLE (OPEN: DESIGN says last good value + age). Mono-font note wrong: engine uses JetBrains Mono.
FROZEN FEEDS 12-17 10:40: 12 layers (fires, cyclones, firms, launches, news...) read worldtrafficcameras-map.pages.dev, frozen since 12-16 00:23 (static map retired, no job builds it). Hazards cards UNAVAILABLE. Importer said "76 of 78 fresh": freshness check blind (fixed: source time vs MAX_AGE_H). Fixed aabd624+stations OMM; news: 1st verifier 0 rows, 2nd 18 rows (recheck after deploy).
STATIC-MAP: build-static-map, gev-snapshots dead but rebrand/registryRows/cctvSources still used by live server; split, then delete (OPEN).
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
- [ ] Camera pictures (12-17): rule now = <img> only if source-permissions imagePermission "allowed"; no camera source is allowed, so the built site has 0 camera <img> (was 6,292 across 16 sources). Read each camera source's terms and mark allowed with a quote to bring pictures back (check: site/tests/licence-pictures.test.mjs).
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
