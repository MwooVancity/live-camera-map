# Plan: God's Atlas (godsatlas.com)

PHASE: MARKETING since 2026-12-27 (Mike: "our infinite last step"). Rules: CLAUDE.md. Engine check: `node ops/reports/side-by-side.mjs`. Old plan: docs/archive/PLAN-archive-2026-12-27.md.

## Next
GOAL: strangers open the map. PITCH (Mike yes 12-27): "opens right now, no account". True 12-27: phone-size globe at 5 s, planes by 10 s. The official hosted app is invite-only (seen 12-27); the day it opens to all, rewrite the pitch.
BUILD FREEZE: no new layers, pages or features. Only broken, legal or security fixes, and engine updates. Exceptions: 7b if the search test wins, and 7c.
1. OWNER now: create TikTok and Instagram as "God's Atlas" with contact@godsatlas.com, never a personal login (Mike 12-27); 15 minutes a day of watching, liking and commenting on map and "cool website" videos for 3-7 days; no posts yet. Name, bio, picture and caption are ready (ACCOUNT KIT in VIDEO-RECIPE.txt).
2. OWNER this week: film clip 1, "I tapped a random plane over Europe" (steps in research-private/VIDEO-RECIPE.txt). Posted only after the warm-up in item 1; Mike posts. Or the finished one Mike chose: research-private/video/godsatlas-clip-1-voice.mp4.
3. WAITING 2026-12-27 on: the first post. Baseline read 12-27 in Cloudflare Web Analytics: 44 visits in 7 days (about 6 a day, 43 direct, some are ours; 32 desktop, 12 phone). A typed address counts as direct, so compare totals. Clips show godsatlas.com; it forwards to the map. Recheck the rival's sign-in page before each post.
4. WAITING 2026-12-27 on: Mike's first raw clip. THE LOOP, repeats for good: one clip a day, same idea, new place (Mike's yes on each before it is posted) -> 48 h numbers into the VIDEO-RECIPE log -> repeat the best, drop the worst. One clip in five tries something new.
5. WAITING 2026-12-27 on: 5 posted clips. GATE: a clip over 1,000 views or visits clearly above baseline = go on to 14. All under a few hundred views = pause 2-3 days, new idea. After 14 with no visits = stop clips, use item 6. (Rules of thumb, not platform rules.)
6. OWNER, one a week: a short personal note, sent only on Mike's yes, to a curator (Dense Discovery next: they want it written by Mike, not AI, so Claude gives facts only; then Bellingcat toolkit; Maps Mania, Recomendo and The OSINT Newsletter show no free route, read 12-27). Claude drafts the others. One fitting community at a time, its rules read first, say the site is ours.
7. WAITING 2027-01-03 on: Google re-reading the page (deploy 52094773598). GOOGLE, words in order. A: our name. Read 12-27: "god's atlas live map" 1st, "gods atlas map" 3rd, "gods atlas" not on page one (Greek myth). A new TikTok account likely cannot make our address clickable, so people will search for it: clips say "God's Atlas live map" and show godsatlas.com.
   Google reads 2 MB of our 5.7 MB engine script, so it showed "Error: Cesium is not defined" as our text. Live 12-27: a cut engine file now shows our description. Then check the result text again.
   B: links from real sites (item 6). Kottke emailed 12-27, no follow-up; if a link appears, visits show it. Next, from 2027-01-03: Dense Discovery (research-private/CURATOR-NOTES.txt). C: big words ("live flight tracker", "satellite map"): not now, Flightradar24 and Google own them.
7b. WAITING 2027-01-23 on: Google. SEARCH TEST: only page godsatlas.com/iceland-ring-road/. Judge in Search Console 2027-01-23: real clicks = plan 5 more; none = fix or delete. No other search page before that. Baseline 12-26: 3 impressions, 0 clicks, whole site. Page indexed 12-28. Also read the 4 pages sent for indexing 12-23.
7c. Iceland trip checker (owner yes 12-28): built, in review, then live; note the date in 7b. Rival: roadinfo.is; ours: gust spots by wind direction + our 3D globe. No forecast: MET Norway missed Hali (3.5 against 15 m/s). Then: closure log.
8. WAITING 2027-02-05 on: traffic. MONEY, later: at hundreds of thousands of views a month (owner 12-24), ads and paid licences. First switch off non-commercial sources (CLAUDE.md 4) and ask Open Waters (ships) again: their yes is only for a free, ad-free site (data/permission-requests.json, data/owner-approvals.json).
   Traffic check 30 days after the first post: 1,000+ visits = go on; 150-999 = fix speed and hook; under 150 and no newsletter = park.
9. WAITING 2026-12-28 on: a full day of feed checks. WATCH: planes run on one shared copy per 95 s since 12-26; feed checks green 12-26 to 12-27. A full day at clip traffic is unproven; an empty answer can replace the good copy; stand-in answers are not shared. Flights going empty while a clip runs = first priority.

Marketing rules: no paid posts, never ask for votes, no money from flights, credit the engine where its rules ask, never its name on our pages. Cockpit is 3D, never call it footage. No DriveBC pictures. No Show HN: it must be your own work.
Flight risk, accepted by the owner 12-24: OpenSky's terms ask a written licence; may be shown in posts; do NOT ask them yet (ticket 838418); no $99/month before profit. If they say stop: switch Live Flights off (or adsb.lol near the view), take flight clips down. Tell Mike the day they write.
Rejected, do not retry: rendered globe videos, cockpit ride, green filter, flat city close-ups, ships, 14 different subjects.

## Owner, not urgent
- OWNER: Cesium account "godsatlas" waits for the emailed 6-digit code (ion.cesium.com). Laptop test only until their terms allow a public site.
- OWNER: Ottawa said yes (commercial, credit, 60 s): apply for the camera key ("Certificate Request Form", traffic.ottawa.ca), secret OTTAWA_CAMERA_CERTIFICATE.
  Before the key is used, Claude: pass the secret through the deploy, show "Contains information licensed under the Open Government Licence – City of Ottawa.", note MTO cameras and that the engine relays pictures.
- OWNER: paste the "Gods Atlas" Mapillary token into GitHub secret MAPILLARY_CLIENT_TOKEN, or leave street photos on KartaView.
- OWNER: try the map on a real phone; email contact@godsatlas.com and see it arrive. Remove a source the day its owner asks.
- OWNER decision 12-23: unclear-licence sources stay on unless the provider says paid; sources that forbid use stay off (Claude advised: no price stated is not permission).
- OWNER 12-24: Atlas Monitor stays deleted; only this map is hosted.
- WAITING 2026-12-22 on: Lyft reply ("Bluebikes" name).
- Kept ideas: challenge post "Find the plane over your house". Iceland: keep last good readings.
- After every map deploy, five phone steps: globe shows and Layers opens; a layer on, tap a thing, off; search a place; sideways; back to start.
- Phone leftovers after a real-phone test: street names after a search, sideways layout, newcomer words, status button width, tap-size test reads engine tests.

## Later (frozen: only if broken, legal or security)
- 12-23 layer results (emulated, engine pin d5230ff2): FAIL traffic, local-adsb, military-awareness, osm-places (engine; no key, radio or switch); air quality weak, fires and lightning partly; the rest PASS. Camera picture seen (Austin).
- 12-23 checker: sideways language menu, Stories overlap and Stories name fixed, seen live (run 51507111884). Open: at 320px Privacy sits under a top button.
- 12-23 fixes live (runs 51467664517, 51469010273). Layers 1-21 finds, ours: camera view draws 429 height lookups (engine limit, no picture failure shown); (Close/Streets and cockpit Privacy fixed, run 51471448522); refused calls.
- 12-23 layer finds, rows 22-35 (mostly engine): fires invisible from globe; Undo popup covers fire card; GhostMaps pile and git text; raw IDs on cards; wildlife tap flies to street; no legends; cyclones no go-to. Ours: 4 refused calls.
- 12-23 menu finds still open (ours): sideways the list covers the map; Arabic sideways the Streets pill covers Stories; 4 small tap targets; Sources links by colour only.
- 12-23 rivals the owner means: godseyeview.ai (globe via its /santa page) and argosatlas.com. godsviewai.com is another site, NOT meant. Santa: countdown, replay, ride-along, share. Argos: nearby-camera list; cheap idea: hide camera pins whose picture keeps failing.
- 12-23 rival check (argosatlas.com, godseyeview.ai; their maps need sign-in, not compared inside): loading screen says "Loading Google 3D Tiles" (false), live robots.txt 403, sprites/models not cached, first visit 14.2 MB.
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
- 12-21 picture check of a1ac280a (run 50939410985, all 78; then local retakes of 13 layers). Unexplained: desktop rocket rings; Hong Kong cameras 1012 vs 411.
- 12-21 Open Waters: said yes to the link, told them the Ships page is gone, asked them to check our usage. Waiting for reply.
- 12-21 owner: side-by-side is judged once per engine version (pictures run after an engine update; start them by hand after a layer fix). Judge again only after an engine update or a fix to a named layer.
- ChatGPT's NO-GO points: licensing (Caltrans pins without a licence sentence stay by owner decision 11-24); privacy page says its outside-host list is not complete (full per-layer visit not run: harness rate guard); its camera/layer count mismatch is false (live Sources says 14 networks, home redirects). noindex read on live 12-21.
- 12-21 every-layer run (qa-bug-hunt/every-layer.txt). ENGINE FAULTS (to fix, rule 6 as changed 12-22): rocket Replay label widens the phone page (engine CSS, .mission-replay-overlay-callout); "Ask the map" chat cannot connect without a key (hiding its rows broke keyboard use). Air quality was not broken: a tapped station is listed in its layer card.
- 12-22 38 licence rows added for engine 12-18 (4 with owner-page quotes, the rest engine notes: read owners' pages before ads; DGT Spain non-commercial). Deploy 51116103179: 429 /api/flights, identity and visitor journey skipped.
- 12-22 live, phone size: Spain, Illinois, Singapore camera pins show (7,350 total). Illinois picture answered 403 by our proxy though its row allows use; /api/terrain/heights answered 502 and 429. Not tapped, not compared with the engine.
- 12-22 NOT caught by my tests: on a phone the search box's keyboard hides the Layers tab and it shows no full layer list (owner got stuck); Tools/Authoring panels draw over the layer list (not compared with engine); flights once said "Updated 4 h ago". Fix per rule 6 as changed 12-22.
- Open engine-update work (backlog): ops/engine-needs.md.
- 12-22 full phone pass (emulated; agent scratchpad/visitor): 429 flights; chat 403; Tools boxes over list; name+Enter flies to wrong place (engine too); London cameras empty; landscape layout broken; military+GNSS 502; traffic "SIMULATED".
- 12-22 camera pictures: only rows with image allowed are served (USGS, Iceland, Hong Kong); Luxembourg, Illinois, Spain, Singapore stay closed (image unverified, no owner approval). USGS pictures pass (deploy 51154673410; usgs-hivis-AK_Klehini answered 200 image/jpeg). Gap check red: 429 /api/flights; identity and journey skipped.
- Owner 12-22, many-visitors audit: NO load test. Never fire traffic at the live map or any data provider (bans). Work it out from code, proxy limits, cache times, provider terms and logs already recorded.
- 12-22 ENGINE FAULT, no good fix on our side: typing a place name and pressing Enter can fly somewhere else (engine does the same). "Back to start" exists: the top-left logo. London cameras: our env switch removed; dots only, pictures stay closed (unverified).
- Military 502 (12-22): not seen 12-23 (live /api/military 200, 105 aircraft; no adsb.lol error lines, run 51310865071; a keyless server curl timed out, cause not checked). GNSS 502 not re-checked. Desktop language button label mismatch (axe), not patched.
## Engine and layer notes
12-28 engine 8d0bf97d: all 35 rows used, phone+desktop (simulated): pass but traffic, local-adsb. Keep dam dots. Untried: status page 36.
Layer check 12-24 (simulated phone + desktop): 20 pass, 15 fail of 35. Seen: Street Traffic says "add TomTom key for live" (our text rule misses it); London camera expand button covers the TfL logo; map label hides behind the phone panel.
12-24 fixed in code: those three, card map credit, GhostMaps developer line. Flight photo CORS: not our code. Unproven until live: the real cards (only a mock-up was looked at).
12-25 engine compare: weather faint, Hoover Dam missing, GhostMaps pile, GNSS faint, flight photo CORS all happen in the unchanged engine. Drafts (not posted): research-private/2026-12-24-engine-issue-drafts.txt. Camera view got 429 on /api/terrain/heights, not compared.
12-25 FAULT: ships went empty 39 min, no reconnect (engine watch off for chosen areas); fixed with AISSTREAM_SILENCE_TIMEOUT_MS in compose.
12-25 live: feed-watch on GitHub (set hourly, but GitHub ran it once on schedule 07:53-19:59 UTC 12-25; owner chose 12-25 to leave it, add a server timer only if layers go empty again) checks 8 feeds, restarts the map server only for empty flights/military/ships, max once a day, never after a refusal. Unproven: no real restart yet; satellites/weather/transit unchecked.
12-25 engine pin 5ee1ea5ac (12-22) shipped; egm96 height grid got its licence row. NOT tested on live: vessel/flight heights (sea-level fix), Import shapefile, named straits.
12-25 phones showed flat icons (proxy blocked the half-size sheets): fixed with a check; live in deploy 51842138021, plane shapes seen on a simulated phone 12-25. Owed: side-by-side with the engine; no real phone. Pictures of the fault: qa-bug-hunt/visitor-12-25/.
12-25 visitor test: desktop 32 of 39 layers not tested (terrain.reearth.land 429); phone 6 not tested.
12-25 scans (zizmor, gitleaks, osv, Lighthouse): Sources/About/Privacy 100 in all scores. Gitleaks: our 2 local .env keys never committed. Open: site 9 and engine 19 known package flaws (engine one not ours to edit); production.yml restores a cache before deploy (zizmor high). Back-end behaviour not covered.
