# Plan: God's Atlas (godsatlas.com)

Host the engine. Check: side-by-side with the local engine (`node ops/reports/side-by-side.mjs`). Rules: CLAUDE.md. History: git.

## Next
0. CLAUDE after deploy: owner 12-23 "turn everything on" is built (data/owner-approvals.json decisions). Use each newly opened layer on live, phone first (camera pictures and video, library imagery, ALPR/roads, place search, flight trails, bike share); read the server log for 403/429. Not yet used on live.
Order: deadlines, then what blocks go-live, then the rest. Put a new item in its place, not at the bottom.
Done for launch = every layer used as a lost visitor (CLAUDE.md 2) and helpful, and the five phone steps pass after a deploy: (1) first visit shows the layer list; (2) a layer on, tap a thing, off; (3) search a place and get there; (4) sideways, steps 1-3; (5) back to the start view. Other finds go to Later unless legal or security.
1. OWNER before 2026-12-24: turn on GitHub two-factor (github.com/settings/security) or the account is restricted.
5. WAITING 2026-12-23 on: a day of server logs to exist. CLAUDE then reads them.
6. OWNER say yes or no: a privacy link on the map.
7. OWNER paste the "Gods Atlas" Mapillary token into GitHub secret MAPILLARY_CLIENT_TOKEN, or leave street photos on KartaView.
8. OWNER real phone test, then say "go live" (ChatGPT 12-21: GO if the phone test passes, docs/chatgpt-prompts/2026-12-22-go-live-2.md; noindex until then).

4. WAITING 2026-12-22 on: Lyft reply about the "Bluebikes" name (asked bike-data@lyft.com). Boston is live as "Boston bike share" (599 stations, one station card checked on a phone view 12-22).

## Later (does not block go-live)
- 12-23 still off: paid (Google, TomTom, Liveuamap, World News, AI chat); forbidden (FL511, NYC DOT, Houston, DriveBC pictures, 511WI, 511 Alaska, adsbdb routes, Google News, Grand Forks/Lee/New Orleans imagery, Google 3D-Tiles camera heights).
- 12-23 not switchable: air-quality model field (no grid files; the engine ships no script to bake them), Shinjuku pack (file not in engine).
- Do NOT run ops/audit/build-inventory.mjs: hand rows (Wisconsin, Alaska 511 and maybe others) exist only in source-permissions.json and would be dropped.
- 12-23 military flights back with our adsb.lol key (live /api/military 200, 137 aircraft, run 51204560828). Free key: 1,000 a day; answers shared 3 minutes.
- 12-23 docked camera view shows "Frame unavailable", not the licence reason (engine keeps only live frame kinds); calling the drawing live would be false.
- 12-22 tap test of 35 layers: camera cards give no reason for a missing picture and re-ask a refused frame; ship bridge view unusable on phone; search lands very low; LOAD FAILED banner stays (military).
- Dams blank over Hoover: engine data has no Hoover Dam. Radar 503 and terrain 502 not reproduced (single tries 200): read the server log before any fix. .gev-cache has no volume.
- 12-22 five steps on live: pass (sideways re-run after the card fix). Step 2: tapping a thing never tested. A welcome-card tap during the first seconds of loading did nothing once. Sideways the layer list shows about one row.
- 12-22 audits (emulated): Lighthouse desktop accessibility 89, best practices 92, SEO 66 (noindex, wanted). Slow phone (4x CPU, Fast 4G): map ready in 13 s, 36 files, 5.4 MB. Desktop first visit looks right.
- Engine page blocks pinch zoom of text (user-scalable=no), one bad ARIA label, heading order.
- Server: the proxy rate limit covers only news, air quality, Mapillary; other routes rely on engine caches. No load test (owner). CSP allows unsafe-eval (engine).
- http:// is not redirected to https (Cloudflare "Always Use HTTPS").
- Typing a place name plus Enter can fly elsewhere (engine does the same).
- Sideways: buttons sit over search suggestions.
- No reminder to run pictures after a layer fix.
- London dots: no picture on tap, no link to TfL; ground-heights licence row is off though owner-approved.
- Built-map check misses some looks (logo, wordmark, green tab).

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
- 12-22 flights work with the OpenSky client (deploy 51159332317, 0 unexplained; live 11.3K). Phone layer-list overlap: fix built, check on live after its deploy.
- Owner 12-22, many-visitors audit: NO load test. Never fire traffic at the live map or any data provider (bans). Work it out from code, proxy limits, cache times, provider terms and logs already recorded.
- 12-22 phone layer list fixed, proven live (deploy 51166787857, panel as tall as its list, nothing drawn over). Keyboard fix 0861f148 failed its checker (engine handles the keyboard itself) and is reverted; next try must hide time bar and corner buttons while typing.
- 12-22 green Layers tab deploying (51173491318). Layer list opens once on a first phone visit: built (owner: easiest and most helpful); welcome card text still says Press / and Click.
- 12-22 first-visit list deployed (51177604315). Six more fixes built (sideways, keyboard tabs, Ask the map rows, news label, welcome text, traffic note); military and GNSS 502 needs the server engine log, adsb.lol proxy lines.
- 12-22 ENGINE FAULT, no good fix on our side: typing a place name and pressing Enter can fly somewhere else (engine does the same). "Back to start" exists: the top-left logo. London cameras: our env switch removed; dots only, pictures stay closed (unverified).
- 12-22 security first look (headers and config only): no open port but loopback, engine publishes none, CSP, nosniff and frame DENY present. Gaps to judge in the audit: no HSTS header on live; CSP allows unsafe-eval; the proxy rate limit covers only news, air quality and Mapillary.
