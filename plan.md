# Plan: God's Atlas (godsatlas.com)

Goal: every GEV layer on our own pages, globe-first, licensed, the site like the engine. NO LIVE DATE: GO-LIVE RULE below replaces the 12-13 'good enough' bar. Every source licensed; owner look-and-tick. Open edge cases: EDGE-CASES.md. Old: docs/archive/.

## Before search engines (noindex off): phases (owner 12-14, update after every step)
KEEP CURRENT (owner 12-15, improved prompt): get every engine and upstream update live as fast as checks allow, with the least owner input. gev-update moves the pin daily by itself; ops/engine-needs.md (rewritten automatically on each pin move) lists what the update needs. Claude items: done by Claude the same session, no asking.
  OWNER items: only sign-ups, passwords, payment, go-live; batched into Owner item 5, asked once. Session start: read ops/engine-needs.md + last gev-update run; red run or pin over 7 days = fix before plan work.
  weather readings live (d6faecd..b6a739a, /api/weather-effects 200, panel shows 1 °C); engine job list 15 -> 1 (SeeSat-L, owner). Engine reads 50 of 5,967 files in full; changelog read is in the overnight workflow.
OVERNIGHT 12-17 wf_63c6f2e9-a96 results: approved-route health probe 45a7930 (verified); agency-vanish test (in 43735ea, passes, 17 sources); changelog 181/181 read, 7 DESIGN.md rows 53718b5 (verified); bikes/events/tides stay ours (engine entries browser-direct, refused by its server; gbfs not proxied).
  OPEN flaky in pre-commit (pass alone): commit-tests-ci '#41' (12-17); health A2 time-budget (12-18, twice; its comment already widened once). Never two jobs on site/dist at once.
AFTER IT: screenshots + fresh critic of layer-page globe after daily deploy (~06:47 UTC); one-place-per-fact for route state (root cause of 3 review rounds 12-17); layer data copies (rule 1); CI-built map image pulled by server.
OWNER: look-and-tick phone + desktop, Search Console, contact mail test, Cloudflare token split, UptimeRobot sign-in, picture approval Commons + Sentinel-2, SeeSat-L stays off unless you say post, then 'go live'.
  OPEN: LiveWall vs engine, layer data copies (rule 1). Phone load + screenshots after next deploy.
ENGINE BACKEND AUDIT 12-17 (fresh agent, 9 findings): 1 static map still built on every engine update: no longer holds the update (12-17); delete after moving its guards (restricted data, privacy hosts, rebrand, cctvSources) to the live build; 2 layers.mjs fetches bikes/events/tides the engine serves (/api/gbfs, library entries);
  3 CCTV_CALTRANS_DISTRICTS= is the Caltrans off switch (gev-exclusion.env:3 says none); 4 live map runs vite preview, engine ships dev server only (smoke-test every route); 5 no OpenSky login; 6 Nominatim cap: WRONG, Nominatim is off unless NOMINATIM_URL is set (gev/.env.example:323-334), search uses bundled data then Photon; 7 health check copied; 9 ISS telemetry unset.
ENGINE READ 12-17: 50 of 5,967 engine files read in full (29 docs/, README, SECURITY, .env.example...). Never read: src/data 1,661, src/layers 1,049, src/ui 893, server/providers 260, changelog.d 181 and the rest of src/ and scripts/.
ENGINE JOBS 12-17: ops/engine-needs.md 15 -> 1 (verified 6653976). Rows added: Wikimedia Commons vessel photos, Element 84 Sentinel-2 (engine credit lacks [Year]; Element 84 own ToS unread). SeeSat-L (mmccants.org, no terms): stays off (live 403); no published email (mmccants.org read 12-17); public SeeSat-L list post only on owner go.
  Known gap: a host shared by many rows (s3.amazonaws.com, 11 rows) can close a new source's job without its own row; fix if it happens = rows list their own hosts.
ENGINE GITHUB 12-17 (agent, 6 local docs + 7 issue threads read, discussions not read): we follow the authors' hosting advice. OPEN: /api/terrain/heights has no per-visitor nginx limit (engine issue #2147 terrain 429s); measure terrain requests in one real session first, then add it to quota_key.
  OPEN: engine hardened image (upstream PR #1424) would replace our own build; browser keys bake in at build (12-17: now image build args, ops/deploy/map.Dockerfile; a key change needs a new image); Mike: provider key limits and budget alerts.
OPEN UI (owner 12-16: front end first, keep all layers): happening-now cards show last good value + age instead of UNAVAILABLE; globe still refreshed automatically (not hand-picked); footer one sentence; then globe loading screen live check, earthquake page, hazards hub, Vancouver city page; roll out.
OVERNIGHT 12-17 (owner asleep: "make sure you're not missing anything"). Per finished workflow, in order, no skipping:
  1 read EVERY agent result to its last line (journal.jsonl if cut); a FAIL/REJECT = fix + re-run that part, never merge it.
  2 merge passing worktree diffs (git apply --3way), full site + repo tests, commit, fresh verifier per commit (report in docs/verifications/<sha>.md), push.
  3 hand-started deploy; read job RESULTS + minutes; node ops/budget/check.mjs; budget broken = cut the slow step.
  4 live check: curl pages + phone/desktop screenshots looked at; fresh critic vs engine-phone.png until PASS; then roll template to all layer pages.
  5 then plan.md top to bottom (OPEN UI, OPEN other, VERIFIER OPEN); each surprise into plan.md first (rule 8).
  6 go-live packet for ChatGPT (TEMPLATE.md, engine rule pasted); noindex stays until owner says "go live".
  7 morning report: every item done (with proof id), failed, skipped, owner-only; never "done" without proof.
SIMPLIFY 12-17 (ChatGPT B, docs/chatgpt-prompts/2026-12-17-simplify-to-engine.md): engine owns data; keep extra APIs; 10-20 pages at launch. Inventory: at most 6 more can switch; ~59 have no engine route (correction in packet). ChatGPT code audit: 11 yes, 9 partly (sampled/bbox), 58 no; delete only with code+data+deploy proof.
CAMERAS 12-17 engine-loader test (1 call each): engine caps packs (Caltrans 300/3449, TfL 250/792, DriveBC 250/1040, Iceland 250/499; CCTV_<X>_MAX_SOURCES raises), Austin 0, Taiwan loader name wrong.
Same name+place: HK 1005/1011, Calgary 213/222; Caltrans, Toronto, Iceland, Fintraffic 0. Ids map (hk-x = hongkong-traffic-x). But engine rows carry no road or district: switching drops road pages + location lines. OWNER: switch anyway (rule 1) or keep own importers where richer.
OWNER-ONLY 12-17: OSM globe still live, credited. openstreetmap imagePermission stays 'unverified' until Mike adds it to data/owner-approvals.json imageApprovals (rule 2). DriveBC + Esri rows 'restricted'; imageDenied blocks their <img> (site/tests/licence-pictures.test.mjs).
VERIFIER c2518fe (PASS): failed feed can ship rows older than live (no age check, production.yml:68-75); scoreboard also reused on hand deploys; production.yml:7,9 notes stale; quick-deploy test should fail on ANY if on feed steps.
IMPORTERS 12-17 (deploy 49979459001, red step fired first time): taiwanwra made optional (verifier bbfede9: also ECONNRESET from laptop = site down/geo-block, not GitHub; fix why text, keep error cause in log, RE-CHECK BY 2026-12-24 else drop its pages);
  nws per-city forecast fails because our 'forecast old' rule rejects normal NWS update gaps (4/15 written locally): loosen to NWS's own cadence + test; tfl licence page 403 (never retry): check terms page by hand once. Hand deploy took 25 min: measure.
VERIFIER 9fcf186 (PASS): no test on printed 'Issued by NWS' line, missing-time case untested, assumes +00:00; check live city page with forecast after deploy.
GO-LIVE RULE (owner 12-18, verbatim): "Don't index until we're sure our site is pretty much perfect." "we are not going live until we are sure we have nothing left to do. That our site is literally like an engine"
  "only I can say the site is now due index or live index." Claude never flips noindex/LAUNCH. Finish line = every GO-LIVE gate item PASS with proof + ChatGPT GO; then Claude asks Mike once.
GO-LIVE ORDER (owner 12-18): 1 engine-match fixes; 2 whole-site /code-review medium, site/ in parts; 3 ChatGPT GO; 4 Mike says go live.
GO-LIVE 12-17: Gate left: OSM share image; re-review home/hub/cities; contact mail + Search Console + owner 'go live'. OWNER 12-17: keep every layer page; thin check = city link-list pages only.
  OSM share image OPEN: og:image has no OSM credit inside; 4 critic rounds rejected a burned-in credit; next: ChatGPT picks from screenshots, or drop og:image ('or removed' allowed).
  RE-REVIEW 12-17 critic (5 pages, phone+desktop shots): hazards PASS; home/Vancouver/Oulu/LA REJECT. LA 36 of 51 'not answering' is real: Caltrans serves its placeholder picture (health 12-17 14:09, 8 failures, last real 12-04); page states it honestly.
  Data fixed: Finnish roads 'Highway 4 (vt4)' / 'Road 50 (kt50)' as on the corridor page; breadcrumb Finland/Finland kept (region is its own page; reviewer FAIL on dropping it). CSV downloads keep raw codes.
  ENGINE-MATCH 12-18 (142f7f5.md): 34 of 65 parts differed. terminal.css rewritten as ONE engine layer (uncommitted, tests pass); critic r1 REJECT: kept engine tab bar + button colour (rule 11), fixed mono sentences, home h2, tap-to-load. NEXT: shots, critic r2, commit.
  Home hero globe pale (OSM style): engine look needs Esri imagery, approved for the map only; keep or ask owner for Esri on stills.
SLOW DEPLOY 12-17 run 50068363844 (schedule fired 13:51, 7 h late): camera health 893 s of ~29 min, importers 430 s, build 316 s. Health probes pictures (link-only since 913c818). KEEP health (owner wants pictures). NEXT: 7 proxy-picture sources check.
PICTURES 12-17 (docs/source-audits/2026-12-17-picture-terms-7.md): Iceland + HK allowed (owner yes 12-17); region LiveWall shows 6 each with linked credit (38cc7d9, 99c86de, deploys daily). DriveBC 403 (run 50105185297). Fintraffic, Toronto, Taiwan WRA, BRLA off. OPEN: credit test skips in CI (no health file) and on a tile-class rename; add 'health file present => tiles present' assert.
INFRA DIAGNOSIS 12-17 (fresh agent): root causes = same fact in many files (5 picture lists), checks never shown to fail, silent fallbacks, process > product (21 plan-only commits in 3 days). Fix 1 done as a test (tests/licensing/picture-lists.test.mjs: 4 lists must match source-permissions). plan.md NOW-only done 12-17 (16.3 KB to 10.9 KB).
FEEDS 12-17: the 6 "fetch failed" on run 50067697361 were a one-off (runs 50022000310, 50068363844 fine). Repeat failures: cityplanes (adsb.lol 429, no retry), imocams (0 rows). Checked 12-17: imocams = vedur.is answers 503 (one request, no retry); cityplanes = adsb.lol 429 (never retry, rule 4). Both keep last good rows (run 50122552561). Source-side; layers kept (owner: every layer unique).
PONYTAIL 12-17 (whole-repo audit): done: commit hook site build cut (165 s to ~20 s, 97aedc7). hook-skills deleted (888c326); importer runner tried and dropped (saved 113 lines, not 900; added a layer 12 of 27 sources cannot use); old worktrees deleted 12-17 (edits saved in Desktop/worktree-patches-2026-12-17); 40 old screenshots deleted.
REMOVAL AUDIT 12-17 (docs/source-audits/2026-12-17-removal-audit.md): deleted 8 files (13e11c4). Static map kept: gev-update.yml:63 engine-update gate (restricted data, brand, CSP). site.yml kept separate (runs only on site paths; measured 5-6 min, run 50108742170; its 40-70 min notes are stale).
OPEN other: map search coords only; no-WebGL frame on layer pages; brand tests skip when unbuilt; commercial gate before ads; wildfire coverage note; status 90% vs catalogue; region slugs calgary/laval, montreal dup.
LOGO: interim cyan ring live; NEXT design a God's Atlas mark, phone + desktop shots, critic PASS, replace site/public/logo.svg.
HOW WE CHECK: SPEC S41 + ARCHITECTURE.md "How a change is proven" (owner 12-16: screenshots are part of the design). Todo: review step for flagged shots; 10-layer screenshot gate in gev-update.
STANDING ORDER (owner 12-14 "Okay"): work this list top to bottom without stopping. Each item: do, test on real data, look (phone+desktop), commit+push, update plan.md (rule 8). Visual: critic vs engine shots; 3 rounds = change approach. Owner-only items: mark OWNER with one action, skip on. Stop only when all DONE/OWNER/BLOCKED, then one short report. Free CI only.
- NEXT GUARD: updater lists new .env.example keys as OWNER lines automatically; summary of engine changes for owner.
- WORLD COVERAGE 12-16 (audit): ~14 layers world, ~4 fill-as-you-look (OpenAQ: whole-world view gave 5 stations, engine spends 1/4 of the free hourly quota per pass), ~15 regional by source.
  Ours-limited: ships 14 boxes (Open Waters key caps 400 sq deg: OWNER better key or more boxes); Open-Meteo air quality + weather effects open while no ads (owner 12-16, 12-17; close both before ads);
  GDACS + /api/air-quality field/national/regional not allowlisted (licence first); library tiles JRC/Black Marble/Macrostrat: check render.
- GUARD MISSING 12-15: nothing checks upstream engine for fixes to our engine-deviations rows (news/air 'can never answer' 12-13 was never re-checked). Add a weekly upstream-changelog check vs engine-deviations.json.
- P2f OPEN: 10 visitor walkthroughs on a phone browser + fresh critic (full text: docs/archive/PLAN-archive-2026-12-15.md).
- P3 final report: only OWNER / BLOCKED left, each with its next action. Then owner says "go live".


History: docs/archive/PLAN-archive-2026-12-15.md (12-17 NOW-only trim); git log is the diary. Open-item lists: EDGE-CASES.md, data/permission-requests.json, docs/chatgpt-prompts/actions.json, data/gap-candidates.json.

## Next (top to bottom; the Stop hook reads this heading)
- [ ] Camera pictures (12-17): rule now = <img> only if source-permissions imagePermission "allowed"; no camera source is allowed, so the built site has 0 camera <img> (was 6,292 across 16 sources). Read each camera source's terms and mark allowed with a quote to bring pictures back (check: site/tests/licence-pictures.test.mjs).
HOW: phases above; ops/harness/hard-rules.json (R1-R16), EDGE-CASES.md. Engine draws first; ours last resort (R16).

### Claude
1. WAITING 2026-12-13 on: Datalastic, AISHub, VesselFinder replies (whole-world ships). Kystverket does not connect. BarentsWatch AIS client + secrets saved 12-15 (BARENTSWATCH_CLIENT_ID/SECRET): build Norway ships layer next (engine first, R16).

### Owner
- OWNER security 12-17 (exact steps in workflow wf_f997dca8 report): split Cloudflare token (Pages-only + DNS/Tunnel-only) as 2 repo secrets; server host key from Hetzner console into var SERVER_HOST_KEY; deploy user instead of root. Claude switches workflows after.
- OWNER 12-17: sign in to UptimeRobot in Chrome (logged out; Claude never logs in), then Claude adds godsatlas.com + live.godsatlas.com monitors.
4. OWNER look-and-tick checklist on staging (phone + desktop; P11 real phone), then ChatGPT GO, then Mike alone says 'go live'.
5. OWNER keys/logins (data/accounts.json; read it + gh secret list + Gmail before any sign-up). Saved 12-15: NREL, Trafikverket, BODS, BarentsWatch (Swiss 12-11). UCDP token asked by email 12-15 (mertcan.yilmaz@pcr.uu.se), WAITING; then gh secret set UCDP_TOKEN. Network Rail BLOCKED (full). Left: ECMWF, Estonia DATEX, 511NY, Fuel UK, Roundshot; TDX + Ontario keys not checked.
6. OWNER 5 Gmail drafts ready to send (agency re-walk passed 12-14 desktop: nuclear list+globe card, GBIF credit+globe, home; phone in item 4) (IAEA, GBIF, TrafficWatchNI, Global Fishing Watch, Gatineau). Freesound form. Traffic Scotland sign-up. Edmonton call 780-496-5656.
7. OWNER licences: signed agreements 511NY, Michigan, Panomax; ask terms MN 511, COtrip; ask Acartia (whale layer, no licence on its site); eBird likely no; 36 parked (gap-candidates.json).
8. OWNER before go-live: test mail to the contact address; Search Console; say "go live". IAEA wants the nuclear page link.
- Claude at go-live (12-10 NO-GO item, docs/archive/2026-12-10-go-live-review.md:45): before noindex comes off, check index allowlist + sitemap + robots + canonicals on the godsatlas.com launch build.

### After launch
9. WAITING 2026-12-18 on: Mike's 'go live' (no date; post-launch work). Then trails + power lines (data/reference/osm-lines.json), open-licence share picture, engine extras (UCS satellite info, plane/ship photos, camera health, visitor language), re-read Esri terms before ads.
10. WAITING 2026-12-11 on: this session closing. Then move projects to Desktop/Claude projects; keystores stay.

## Facts to keep
