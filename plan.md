# Plan: God's Atlas (godsatlas.com)

Host the engine. Check: side-by-side with the local engine (`node ops/reports/side-by-side.mjs`). Rules: CLAUDE.md. History: git.

## Next
- OWNER Ottawa said yes (commercial, credit, 60 s): apply for the camera access key ("Certificate Request Form", traffic.ottawa.ca), secret OTTAWA_CAMERA_CERTIFICATE.
  Before the key is used, Claude: pass the secret through the deploy, show "Contains information licensed under the Open Government Licence – City of Ottawa.", note MTO cameras and that the engine relays pictures.
- OWNER 12-24: Atlas Monitor (hosted World Monitor) removed and deleted (server, address, GitHub copy, PC folder, Analytics property). Only the God's Eye View map is hosted.
- OWNER decision 12-23: unclear-licence sources stay on unless the provider says paid; sources that forbid use stay off (Claude advised: no price stated is not permission).
0. WAITING 2026-12-23 on: Mike's phone test (item 8); deploy 51253378293 is live with bigger list buttons. Then: street names after a search, sideways layout, newcomer words, newly opened layers by finger; next batch: status button width (we narrow 82px to 56px), collapse size hits all panels, tap-size test reads engine tests.
Order: deadlines, then what blocks go-live, then the rest. Put a new item in its place, not at the bottom.
Done for launch = every layer used as a lost visitor (CLAUDE.md 2) and helpful, and the five phone steps pass after a deploy: (1) first visit shows the globe, and Layers opens the list (owner 12-24); (2) a layer on, tap a thing, off; (3) search a place and get there; (4) sideways, steps 1-3; (5) back to the start view. Other finds go to Later unless legal or security.
7. OWNER paste the "Gods Atlas" Mapillary token into GitHub secret MAPILLARY_CLIENT_TOKEN, or leave street photos on KartaView.
8. OWNER 12-23 "go do live, index all the pages" (done: LIVE, sitemap sent, indexing requested for 4 pages; deploy 51491481684, gap and journey checks not run). Check Search Console after 12-26. OWNER: try it on a real phone; email contact@godsatlas.com and see it arrive. Remove a source the day its owner asks. Old domain live.godseyeview.ca answers 403.

4. WAITING 2026-12-22 on: Lyft reply about the "Bluebikes" name (asked bike-data@lyft.com). Boston is live as "Boston bike share" (599 stations, one station card checked on a phone view 12-22).

## Later (does not block go-live; none can be fixed now)
- 12-23 layer results (emulated, engine pin d5230ff2): FAIL traffic, local-adsb, military-awareness, osm-places (engine; no key, radio or switch); air quality weak, fires and lightning partly; the rest PASS. Camera picture seen (Austin).
- 12-23 checker: sideways language menu, Stories overlap and Stories name fixed, seen live (run 51507111884). Open: at 320px Privacy sits under a top button.
- 12-23 fixes live (runs 51467664517, 51469010273). Layers 1-21 finds, ours: camera view draws 429 height lookups (engine limit, no picture failure shown); (Close/Streets and cockpit Privacy fixed, run 51471448522); blocked visit counter; refused calls.
- 12-23 layer finds, rows 22-35 (mostly engine): fires invisible from globe; Undo popup covers fire card; GhostMaps pile and git text; raw IDs on cards; wildlife tap flies to street; no legends; cyclones no go-to. Ours: blocked visit counter, 4 refused calls.
- 12-23 menu finds still open (ours): sideways the list covers the map; Arabic sideways the Streets pill covers Stories; 4 small tap targets; Sources links by colour only; map blocks our visit counter.
- 12-23 rivals the owner means: godseyeview.ai (globe via its /santa page) and argosatlas.com. godsviewai.com is another site, NOT meant. Santa: countdown, replay, ride-along, share. Argos: nearby-camera list; cheap idea: hide camera pins whose picture keeps failing.
- 12-23 REA captures (CLI 7.2.0): our first 20 s fetch 130+ 3D model files before any tap, and 4 blocked calls (403). Argos map did not render headless, so no load comparison; godsview.ai does not resolve.
- 12-23 rival check (argosatlas.com, godseyeview.ai; their maps need sign-in, not compared inside): loading screen says "Loading Google 3D Tiles" (false), live robots.txt 403, sprites/models not cached, first visit 14.2 MB. No search pages: noindex and owner choice.
- 12-23: ALPR near Boston fixed, seen live (run 51448864312: 87 cameras, phone and desktop). Traffic is engine behavior (simulated without a key); GNSS works (faint). No "coming soon" labels unless owner insists. Test gap: not asserted that the engine still passes fetchImpl: tileFetchImpl.

- Still off by the owner rule: paid (Google, TomTom, Liveuamap, World News, AI chat); forbidden (FL511, NYC DOT, Houston, DriveBC pictures, 511WI, 511 Alaska, adsbdb, Google News, three US imagery, 3D-Tiles camera heights).
- Ground-heights row stays off: the heights come from Google 3D Tiles (forbidden).
- Air-quality model field and Shinjuku pack: the engine ships no grid script and no pack file.
- Docked camera says "Frame unavailable", not the licence reason: the engine keeps only live frame kinds.
- Dams blank over Hoover: the engine data has no Hoover Dam.
- 12-23 lost-visitor finds: Austin cameras fixed and seen (ENGINE FAULT: its city feed answers 410). ENGINE FAULT: news country badges opened nothing; now plain story icons (deploy 51234754241). Open: red unnamed 'Temporarily unavailable' banner; 'Clear layers' leaves cameras on; camera clusters cover news.
- Not fixable on our side: Hamburg (no live cameras in the engine; Data Library has 22 positions only), aerial and 15 km blur (engine draws one pixel per screen point; sharper tiles = 4x provider requests), faint GNSS hexes (engine; legend is in the layer row).
- Welcome-card headline wording: not changed, needs a wording choice.
- 12-22 finger test of new layers: ALPR, flight trail, bike share useful; traffic (simulated specks, nothing to tap) and Alaska imagery not; Swiss and Arizona imagery partly. A reported pinch jump to Alaska did not reproduce (likely the Alaska card's own ZOOM). Also 502 inciweb list, 404 MTA rail paths.
- 12-22 finger pass, all 39 (emulated): 35 useful; broken ALPR near Boston (tile host 404); empty traffic (simulated), GNSS (hexes not seen); Nepal event has no visible switch. /api/terrain/heights 502 (62x) in busy views, 429 once.
- 12-23 weak layers: build rules for cloud filter 50, sharp sea marks and pistes, no empty news card, dam dots, plus a camera count in deploy. NOT looked at: check each by picture after deploy.
- Engine: search lands very low; name plus Enter can fly elsewhere; an early welcome-card tap can do nothing; CSP needs unsafe-eval.
- Sideways, the Stories button sits over the Smart layers switch: a test requires Stories to stay visible.

## Facts to keep
- Before any ads: switch off the non-commercial sources (data/owner-approvals.json, data/source-permissions.json); Open Waters is ad-free only.
- 12-22 owner: delete as much as possible. Removed: browser-layers and rollback-drill jobs, process tests (git keeps them).
- 12-22 practice update (run 50940488778): builds and starts. Upstream is 461 commits ahead; it adds src/data/local_data/egm96 with no licence row, so the licence and test alarms turn red when it lands. Add the row (quote its README) then.
- 12-21 picture check of a1ac280a (run 50939410985, all 78; then local retakes of 13 layers). Unexplained: desktop rocket rings; Hong Kong cameras 1012 vs 411.
- 12-21 click-through test deleted (untrusted). Retakes: no defect found on our side; directions and recent imagery never exercised. ChatGPT packet: docs/chatgpt-prompts/2026-12-21-side-by-side-method.md.
- 12-21 Open Waters: said yes to the link, told them the Ships page is gone, asked them to check our usage. Waiting for reply.
- 12-21 owner: side-by-side is judged once per engine version (pictures run after an engine update; start them by hand after a layer fix). Judge again only after an engine update or a fix to a named layer.
- ChatGPT's NO-GO points: licensing (Caltrans pins without a licence sentence stay by owner decision 11-24); privacy page says its outside-host list is not complete (full per-layer visit not run: harness rate guard); its camera/layer count mismatch is false (live Sources says 14 networks, home redirects). noindex read on live 12-21.
- 12-21 every-layer run (qa-bug-hunt/every-layer.txt). ENGINE FAULTS (to fix, rule 6 as changed 12-22): rocket Replay label widens the phone page (engine CSS, .mission-replay-overlay-callout); "Ask the map" chat cannot connect without a key (hiding its rows broke keyboard use). Air quality was not broken: a tapped station is listed in its layer card.
- 12-22 home page of layer links built, then removed (owner: no more pages to test). Same day gev-update moved the pin to 2026-12-18 (5a8284d3): check its CI and test new or changed layers.
- 12-22 38 licence rows added for engine 12-18 (4 with owner-page quotes, the rest engine notes: read owners' pages before ads; DGT Spain non-commercial). Deploy 51116103179: 429 /api/flights, identity and visitor journey skipped.
- 12-22 live, phone size: Spain, Illinois, Singapore camera pins show (7,350 total). Illinois picture answered 403 by our proxy though its row allows use; /api/terrain/heights answered 502 and 429. Not tapped, not compared with the engine.
- 12-22 NOT caught by my tests: on a phone the search box's keyboard hides the Layers tab and it shows no full layer list (owner got stuck); Tools/Authoring panels draw over the layer list (not compared with engine); flights once said "Updated 4 h ago". Fix per rule 6 as changed 12-22.
- 12-22 first lost-visitor test (emulated phone): camera picture takes 12+ taps; Tools/Authoring boxes show layer rows through them (engine boxes are solid); globe button is not "back to start"; random "LOAD FAILED"; "GEV news" label shows (brand).
- Open engine-update work (backlog): ops/engine-needs.md.
- 12-22 full phone pass (emulated; agent scratchpad/visitor): 429 flights; chat 403; Tools boxes over list; name+Enter flies to wrong place (engine too); London cameras empty; landscape layout broken; military+GNSS 502; traffic "SIMULATED".
- 12-22 camera pictures: only rows with image allowed are served (USGS, Iceland, Hong Kong); Luxembourg, Illinois, Spain, Singapore stay closed (image unverified, no owner approval). USGS pictures pass (deploy 51154673410; usgs-hivis-AK_Klehini answered 200 image/jpeg). Gap check red: 429 /api/flights; identity and journey skipped.
- Owner 12-22, many-visitors audit: NO load test. Never fire traffic at the live map or any data provider (bans). Work it out from code, proxy limits, cache times, provider terms and logs already recorded.
- 12-22 ENGINE FAULT, no good fix on our side: typing a place name and pressing Enter can fly somewhere else (engine does the same). "Back to start" exists: the top-left logo. London cameras: our env switch removed; dots only, pictures stay closed (unverified).
- Military 502 (12-22): not seen 12-23 (live /api/military 200, 105 aircraft; no adsb.lol error lines, run 51310865071; a keyless server curl timed out, cause not checked). GNSS 502 not re-checked. Desktop language button label mismatch (axe), not patched.

## Social video plan (12-24; not approved yet, no accounts, nothing posted)
Second opinion: Gemini guest chat (ChatGPT showed a robot check). Old 12-03 plan: git show a95eeed1~1:docs/archive/2026-12-03-social-blitz.md
- OWNER 12-24 "whatever is laziest": no load rework and no video batch now. He shares the plain link first; fix load or make shorts only if visits show why.
- If videos: 6 shorts, how-to videos as a separate help page. No video per layer.
- Shorts: earthquakes, fires, satellites, ships, weather, Austin cameras. 2-3 openings each. No flight-led short (non-commercial feed, throttles).
- TikTok + Reels (YouTube Shorts optional), 3-5 a week, the owner posts. No monetizing: flight terms; Esri video terms unchecked.
- Stop or continue: 3-second hold. Gemini's 20% / 25-35% are its guesses (UNKNOWN); set ours after the first 10 posts, with visits.
- UNKNOWN: which files make the 14 MB, cellular load time, how Argos's creator videos turned into visits.

## Launch plan (12-24; method: coreyhaines31/marketingskills launch + social, 68,306 stars, MIT, read 12-24, not installed)
Goal is visitors, not one viral hit. Order: borrowed audiences, then one-off launches, then our own shorts.
1. Creators: list 10 small map, space and OSINT creators; a short personal note each with a link. Mike sends. No paid posts.
2. One-off posts: Show HN, one fitting subreddit (read its rules, say it is ours), Product Hunt, free directories. One a day; answer comments.
3. Shorts: the 6 ideas above, one a day on TikTok, once step 1-2 show which layer people mention.
4. Each post: a specific true fact in the first line. Count visits per post (Cloudflare counter); repeat what brought people.
Before 1: check the 14 MB load on a real phone; say the engine is open source (God's Eye credit rules apply, never the name on our pages).
Short rules (read 12-24 from sergebulaev/tiktok-skills, rediumvex/viral-hooks-skill, marcosmodly/marketing-skill; not installed; platform weights are community reports):
- Result in the first second, no intro, big text (many watch muted), shortest length that is watched to the end, ending loops to the start.
- 2-3 openings per topic with different words and pictures; no near-copies; no other app's watermark; up to 5 hashtags.
- Before each community post read that community's rules and say the site is ours; never ask for votes.
