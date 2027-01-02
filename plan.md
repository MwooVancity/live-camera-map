# Plan: God's Atlas (godsatlas.com)

PHASE: MARKETING since 2026-12-27 (Mike: "our infinite last step"). Rules: CLAUDE.md. Engine check: `node ops/reports/side-by-side.mjs`. Old plan: docs/archive/PLAN-archive-2026-12-27.md.

## Next
GOAL: strangers open the map. PITCH (Mike yes 12-27): "opens right now, no account". True 12-27: phone-size globe at 5 s, planes by 10 s. The official hosted app is invite-only (seen 12-27); the day it opens to all, rewrite the pitch.
BUILD FREEZE: no new layers, pages or features. Only broken, legal or security fixes, and engine updates. One exception: 7b, if the search test wins.
0. WAITING 2027-01-02 on: bug finder round 9 (runs since 11:40) and Mike: stop it, PCWorld tip, Cloudflare sign-in? Bug fixing (Mike 12-30; files in research-private/layer-audit, laptop only): batch 1 live 12-30, 9 of 11 seen gone. Batch 2 live 12-31 08:58, 23 of 25 seen gone. Batch 3 (37 repairs + cleanup) live 12-31 11:58 after five reviews: 32 of 38 seen right, 6 half (list in OPEN4.json).
   Left by batch 3: Contact and Privacy stay English in other languages; imaging satellites 500 in the list, 364 in Context.
    Batches 4 to 10 live. Engine update fa1b31305 live 01-01 05:29 (run 53137482400); 13 of 13 repairs seen, 10 more areas used live on a phone size: nothing broken by it.
   Batch 11 live 01-01 (09a9ad67, run 53147077131): ISS search, old floods off, Monaco, small X, Draw, own allowance per visitor, plane types asked at most 480 times a minute. Live look: 5 right, 5 half (end of SECOND-PASS.txt).
   Batch 12 released 01-01 (72424619, run 53168942508): map slides to the tapped thing, eight camera videos at once, layer list knows everyday words, no wall of fire brackets,
   clouds on the whole Earth, plain bus names, a dead camera says so. Own changes: 92. Live look: 7 right, 1 half, 1 wrong.
   Batch 13 live 01-01 (275f4a53, run 53189505780): searches for a layer, the station or a continent, airline names, bus codes, overlaps. Live look: 6 of 8 right.
   Batch 14 live 01-01 (e9cf04ae, run 53206106301): camera heights from Google's map gone from the server (seen: 0 of 7,350), 17 finds of the finder, the station ride named right. Count 95. Live look: 8 right, rain half, cockpit scale not tested.
   Batches 15 to 19 live 01-01 (3cb24a16, run 53246859106). Live looks: 15-17 9 of 13 right, 4 half; 18-19 5 of 9 right, 3 half, slow line 31 s. Mike was told of the count and of his smaller phone buttons.
   Batches 20-22 went live 01-02 00:28 (63a8abbe, run 53265640187; count 107; Cesium.js arrives as br); Next camera and the wreck box taken out, both open again. Live check running.
   Live 01-02 01:03 (9c0ab1fe, runs 53268865018 and 53269570899): new link preview picture, Stories hint fits a phone in every language tried. share.png changes need production.yml too. Finder: round 5 gave 12 (one repaired live, one here, ten listed), round 6 running; leftovers in SECOND-PASS.txt.
   Batch 24 live 01-02 01:59 (bbb3da11, run 53274891182; count 108): library finds countries by name, labels in words, first visit on a slow line 20.4 s (31 on 01-01). Less than that needs the engine's one big script split. 
   Batch 25 live 01-02 04:03 (8925699c, run 53287620956; count 109): a clear sky no longer called Erase in 13 languages, wind direction shown. Finder round 6 gave 13, none high, 2 repaired, 11 left alone; round 7 running. 
   Batch 26 live 01-02 04:33 (de5acee7, run 53290922794): two of our own changes deleted, count 107; all 109 judged, the rest stays. 
   Batch 27 live 01-02 08:18 (9f3ede00, run 53315611474; count 108): a story keeps its own layers on its last picture. Round 7 gave 13, none high, 2 repaired. 
   Batch 28 live 01-02 10:04 (401b6eef, run 53328214636; count 109): closing a rocket card no longer throws the map to New Zealand. Round 8 gave 13, none high, 1 repaired. Finder goes on at round 9 (wf_c6f7810f-4f0, loop2.js). Open: Mike's yes or no to the PCWorld mail (research-private/posts).
   Running: the finder skill-loop/loop2.js, round 2 (round 1: 30 bugs, FINDER-ROUND1.txt; causes BATCH14-CAUSES.txt) until two dry looks. Next repairs: end of SECOND-PASS.txt and round 2.
   Safety: since batch 5 every S2 map shows only type, date, counts, Unverified and the source link; base and dam names stay S2's own text. After the batches: research-private/plan-run/APPLY-AFTER-LOOP.txt.
   Google Analytics works; not loaded in Europe since 12-31, so its totals drop. Bing read 01-02: 0 impressions, 0 clicks 12-24 to 12-31; look again 01-15. gev-update only reports; reviewed and switched on again 12-31.
1. OWNER now: TikTok exists (Mike 12-28, signed up by phone number). Set name, bio, picture (ACCOUNT KIT in VIDEO-RECIPE.txt), then 15 minutes a day of watching, liking and commenting on map and "cool website" videos; no posts before 01-01.
2. OWNER: a YouTube channel for Shorts (contact@godsatlas.com), our proof is all from there.
2b. OWNER: launch post is on X (Mike 12-30, words only, his word; not seen by Claude, username needed). Reply under it with launch.png. Look at the green button on his real phone. After it: one picture per big news event (HOW.txt).
   Engine 4c9cf330 live 12-30: 40 of 42 layers on, 0 red; radar playback seen at phone and desktop size. Phone tap test: 18 of 20 open a card. Sharp globe live 12-30 (3-5x Esri tiles, Low up to 12x: watch for refusals).
   READ 01-02 in Google Analytics (counts since 12-31, not Europe): 10 visitors, all direct, none from X, 3 of them maybe robots. Repairs do not move this number; items 5, 6 and the PCWorld mail do.
3. WAITING 2027-01-02 on: Mike signing in to Cloudflare in Chrome (baseline is there); first post 12-30. Baseline read 12-27 in Cloudflare Web Analytics: 44 visits in 7 days (about 6 a day, 43 direct, some are ours; 32 desktop, 12 phone). A typed address counts as direct, so compare totals. Clips show godsatlas.com; it forwards to the map. Recheck the rival's sign-in page before each post.
4. WAITING 2026-12-29 on: the first real post. No opinion replaces it. THE LOOP: Mike posts -> share watching at 5 s and sends per view after 48 h into the VIDEO-RECIPE log -> repeat a winner once, drop losers. Try two openings on one body.
5. WAITING 2026-12-27 on: 5 posted clips. GATE: a clip over 1,000 views or visits clearly above baseline = go on to 14. All under a few hundred views = pause 2-3 days, new idea. After 14 with no visits = stop clips, use item 6. (Rules of thumb, not platform rules.)
6. OWNER, one a week: a short personal note, sent only on Mike's yes, to a curator (Dense Discovery next: they want it written by Mike, not AI, so Claude gives facts only; then Bellingcat toolkit; Maps Mania, Recomendo and The OSINT Newsletter show no free route, read 12-27). Claude drafts the others. One fitting community at a time, its rules read first, say the site is ours.
7. WAITING 2027-01-03 on: Google re-reading the page (deploy 52094773598). GOOGLE, words in order. A: our name. Read 12-27: "god's atlas live map" 1st, "gods atlas map" 3rd, "gods atlas" not on page one (Greek myth). A new TikTok account likely cannot make our address clickable, so people will search for it: clips say "God's Atlas live map" and show godsatlas.com.
   Google reads 2 MB of our 5.7 MB engine script, so it showed "Error: Cesium is not defined" as our text. Live 12-27: a cut engine file now shows our description. Then check the result text again.
   B: links from real sites (item 6). Kottke emailed 12-27, no follow-up; if a link appears, visits show it. Next, from 2027-01-03: Dense Discovery (research-private/CURATOR-NOTES.txt). C: big words ("live flight tracker", "satellite map"): not now, Flightradar24 and Google own them.
7b. WAITING 2027-01-23 on: Google, Bing. SEARCH TEST: only page godsatlas.com/iceland-ring-road/. Judge 2027-01-23: real clicks = plan more; none = delete. 8+ live rivals; Bing asked 12-28. No other search page before that. Baseline 12-26: 3 impressions, 0 clicks, whole site. Open: forecast skips the end town's station; grey card if road feed is down.
   Indexed 12-28; rebuilt that day as a trip checker (live 20:18 UTC; rival roadinfo.is; ours: gust spots, 3D globe). Six reviews: no more trip checkers before clicks. Also read the 4 pages sent for indexing 12-23.
8. WAITING 2027-02-05 on: traffic. MONEY, later: at hundreds of thousands of views a month (owner 12-24), ads and paid licences. First switch off non-commercial sources (CLAUDE.md 4) and ask Open Waters (ships) again: their yes is only for a free, ad-free site (data/permission-requests.json, data/owner-approvals.json).
   Traffic check 30 days after the first post: 1,000+ visits = go on; 150-999 = fix speed and hook; under 150 and no newsletter = park.
9. WAITING 2026-12-28 on: a full day of feed checks. WATCH: planes run on one shared copy per 95 s since 12-26; feed checks green 12-26 to 12-27. A full day at clip traffic is unproven; an empty answer can replace the good copy; stand-in answers are not shared. Flights going empty while a clip runs = first priority.

Marketing rules: no paid posts, never ask for votes, no money from flights, credit the engine where its rules ask, never its name on our pages. Cockpit is 3D, never call it footage. No DriveBC pictures. No Show HN: it must be your own work.
Flight risk, accepted by the owner 12-24: OpenSky's terms ask a written licence; may be shown in posts; do NOT ask them yet (ticket 838418); no $99/month before profit. If they say stop: switch Live Flights off (or adsb.lol near the view), take flight clips down. Tell Mike the day they write.
Rejected, do not retry: rendered globe videos, green filter, flat city close-ups, ships, 14 different subjects.

## Owner, not urgent
- OWNER: Cesium account "godsatlas" waits for the emailed 6-digit code (ion.cesium.com). Laptop test only until their terms allow a public site.
- OWNER: Ottawa said yes (commercial, credit, 60 s): apply for the camera key ("Certificate Request Form", traffic.ottawa.ca), secret OTTAWA_CAMERA_CERTIFICATE.
  Before the key is used, Claude: pass the secret through the deploy, show "Contains information licensed under the Open Government Licence – City of Ottawa.", note MTO cameras and that the engine relays pictures.
- OWNER: paste the "Gods Atlas" Mapillary token into GitHub secret MAPILLARY_CLIENT_TOKEN, or leave street photos on KartaView. If it returns photos, give it to BOTH compose files, never one.
- OWNER: try the map on a real phone; email contact@godsatlas.com and see it arrive. Remove a source the day its owner asks.
- OWNER decision 12-23: unclear-licence sources stay on unless the provider says paid; sources that forbid use stay off (Claude advised: no price stated is not permission).
- OWNER 12-24: Atlas Monitor stays deleted; only this map is hosted.
- WAITING 2026-12-22 on: Lyft reply ("Bluebikes" name).
- Search Console read 01-01: map is on Google, 5 of 5 pages indexed, no penalties. Its "161 not indexed" are removed pages of the old site (forwarded): leave them. 18 impressions, 0 clicks since 12-21; look again 01-15.
- DATED, 01-16 to 01-18: jet swarm into Davos (WEF 01-18 to 01-22), then the Super Bowl (02-14, Los Angeles). No names or tail numbers. First count a normal day: posts/HOW.txt, number 7.
- Kept ideas: challenge post "Find the plane over your house". Iceland: keep last good readings.
- After every map deploy, five phone steps: globe shows and Layers opens; a layer on, tap a thing, off; search a place; sideways; back to start.
- Phone leftovers after a real-phone test: street names after a search, sideways layout, newcomer words, status button width, tap-size test reads engine tests.

## Later (frozen: only if broken, legal or security)
- Open faults, ours and the repo's: research-private/layer-audit/TRIAGE.txt and WALK-gap-*.txt (laptop only). Seen 12-22/23 and not in TRIAGE: a place name plus Enter can fly somewhere else (engine too, WALK-gap-2-0); search lands very low; Undo popup covers the fire card; Clear layers leaves cameras on; camera clusters cover news.
- 12-23 menu finds still open (ours): sideways the list covers the map; 4 small tap targets.
- Rivals (owner 12-23): godseyeview.ai, argosatlas.com; 12-28 also GodsView (godsviewai.com). All use Esri; first two add 3D cities. NASA + Sentinel-2 photos: WE HAVE THEM free (Tools > Recent imagery; seen live 12-28, Dubai same day); GodsView charges $99.99 a year. Gaps + feeds: docs/research/2026-12-28-godsview-gaps.md.
- No "coming soon" labels unless owner insists.

- Still off by the owner rule: paid (Google, TomTom, Liveuamap, World News, AI chat); forbidden (FL511, NYC DOT, Houston, DriveBC pictures, 511WI, 511 Alaska, adsbdb, Google News, three US imagery, 3D-Tiles camera heights).
- Ground-heights row stays off: the heights come from Google 3D Tiles (forbidden).
- Docked camera says "Frame unavailable", not the licence reason: the engine keeps only live frame kinds.
- Not fixable on our side: Hamburg (no live cameras in the engine; Data Library has 22 positions only).
- Seen 12-22, not looked at since: Alaska imagery not useful, Swiss and Arizona imagery partly; 502 inciweb list, 404 MTA rail paths (rail 404 seen again 12-30).
- Security: the engine needs unsafe-eval in its page policy (gev/build/vite.js:50); not ours to drop.

## Facts to keep
- 12-21 picture check of a1ac280a (run 50939410985, all 78; then local retakes of 13 layers). Unexplained: desktop rocket rings; Hong Kong cameras 1012 vs 411.
- 12-21 Open Waters: said yes to the link, told them the Ships page is gone, asked them to check our usage. Waiting for reply.
- 12-21 owner: side-by-side is judged once per engine version (pictures run after an engine update; start them by hand after a layer fix). Judge again only after an engine update or a fix to a named layer.
- Privacy page says its outside-host list is not complete: still true, no full per-layer visit was run (harness rate guard). Caltrans pins have no licence sentence: they stay by owner decision 11-24.
- Before any ads: read the owners' own pages for the 12-22 licence rows that rest on engine notes only; DGT Spain is non-commercial.
- Open engine-update work (backlog): ops/engine-needs.md.
- Owner 12-22, many-visitors audit: NO load test. Never fire traffic at the live map or any data provider (bans). Work it out from code, proxy limits, cache times, provider terms and logs already recorded.
- Desktop language button label mismatch (axe, 12-22), not patched.
## Engine and layer notes
Drafts for the repo, not posted: research-private/2026-12-24-engine-issue-drafts.txt (GhostMaps pile, flight photo blocked by CORS).
Feed check: once a day in production.yml, all 8 feeds, looks only, never restarts (hourly feed-watch deleted 12-31: 14 of 100 turns ran, no restart ever needed). A server timer only if layers go empty again (owner 12-25). Satellites, weather, transit unchecked.
Never tested on live: vessel/flight heights (sea-level fix, 12-25), Import shapefile, named straits.
Open: site 5 known package flaws (npm audit 12-30, 2 of them high; astro, svgo and helpers), engine 19 (12-25, not ours to edit). Back-end behaviour not covered.
