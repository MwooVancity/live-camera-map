# Plan: God's Atlas (godsatlas.com)

Goal (owner 12-20): "Host the engine. That's literally all the point of this project." "We are literally just the engine. With some extra benefits."
12-20 evening: "We could delete everything... We just need to literally host the engine." "Do what you think is best." Chosen: the engine plus one short page per layer.
Rules: CLAUDE.md. What it must be: SPEC.md. How it is built: ARCHITECTURE.md. Look: DESIGN.md. Faults and edge cases: EDGE-CASES.md.

## Go-live rule (owner 12-18, his words)
"we are not going live until we are sure we have nothing left to do. That our site is literally like an engine" and "only I can say the site is now due index or live index."
Claude never flips noindex or LAUNCH. Order: 1 the list below; 2 bug review clean; 3 ChatGPT says GO; 4 Mike says go live.

## Where it stands (12-20)
- Cut 12-20: cameras, roads, guides, then everything of our own (59 extra layers, lists, importers, 80 MB of copied data). Full copies: git 19017068 (cameras), 142fdf39 (layers and lists).
- Cameras on the globe are the engine's own (12-20): our frozen list of 2,700 extra dots is gone; the engine's Hong Kong feed with pictures is on.
- Every engine feature is on live.godsatlas.com. The engine updates itself daily (gev-update.yml); what an update needs from us is in ops/engine-needs.md.

- Seen 12-20 08:53 UTC on godseyeview.ai: the engine's authors host the globe themselves at app.godseyeview.ai (early access; "a free tier to start, with paid plans"), Google Play pre-registration, iPhone app coming. Looked 12-20 09:37 UTC: account and invite needed ("We're letting people in a few at a time"). Ours needs neither.
- Owner 12-20: "Of course we need to launch this site." Settled, do not ask again. Ask the final review (item 8) what makes a visitor pick us over theirs, and how the site earns money while ships, flights and weather data are free only without ads (item 17).

## Next (top to bottom; the Stop hook reads this heading)
3. WAITING 2027-01-31 on: the owner switching bike share on (Mike). S18: BA Ecobici bike share: terms read 12-20. The operator's feed states no licence, the city's own copies are CC BY 2.5 AR. Needs a row only if bike share is ever switched on: our server refuses the whole route.
8. WAITING 2026-12-21 on: Mike's real-phone test (Android and iPhone) before indexing. S40: final ChatGPT review 12-20: NO-GO for Google, hosting approved; rows F1 to F8 in docs/chatgpt-prompts/actions.json (older P11, W6, W7, G6, G7).
   Engine static files 146 of 151 served (5 refused: licence or a README). Gap check runs after each deploy (ops/deploy/live-gaps.mjs; GitHub run 50651839514: 0 unexplained).
   Camera page 12-20, phone size, one view: loading screen gone at 16.1 s, slowest request 3.3 s of 206, so the time is the engine drawing, not our hosting; cause not found. Claude: look again only if a real phone is also slow. OWNER: written OpenSky and ship-data licence answers before any ad (item 17).
9. WAITING 2027-01-31 on: go-live (Mike). S40: before noindex comes off: index allowlist, sitemap, robots and canonicals on the launch build; re-read the Esri terms before any ads.
   Checked on the build 12-20: titles, descriptions, H1s and canonicals unique. /map/ only forwards to the globe, so it is out of the index and the sitemap (site/tests/seo-launch.test.mjs).
   Risk (S9): the 26 layer pages are about 60 to 115 words on one template; Google may treat them as thin. Ask the final review which ones to index; index only those, never pad.
10. WAITING 2026-12-13 on: Datalastic, AISHub and VesselFinder replies (whole-world ships). UCDP token asked 12-15.

### Owner (only Mike can do these)
11. OWNER decide: an AI key for the globe's chat (costs money per use, needs a cap). Without it the chat shows an error to visitors.
    OWNER decide: SeeSat-L satellites stay off unless you say post; Mapillary terms.
    Military feed: left out of our build (Mike: yes, 12-20) and reported at github.com/bilawalsidhu/gods-eye-view/issues/2589. WAITING 2026-12-20 on: their answer. Once it works, take leaveOutMilitary out of ops/deploy/gev-static.vite.config.mjs and bring the page back.
14. OWNER sign in: UptimeRobot, Search Console. Claude does the rest.
15. OWNER security: split the Cloudflare token in two (Pages only, DNS and tunnel only); server host key from the Hetzner console; a deploy user instead of root.
16. OWNER look-and-tick on your phone and desktop; test mail to the contact address; then say "go live".
    Email: new commits use GitHub's private address since 12-20 (Mike: yes). OWNER decide: the old ones (nearly every commit, one commit message, old versions of data/accounts.json) still show it; cleaning them rewrites the whole public history and cannot be undone.
17. OWNER licences before ads: OpenSky and Open-Meteo are free only without ads (data/owner-approvals.json).
    Mike 12-20: traffic first; ads only after hundreds of thousands of visits, paying for licences then. Providers were emailed 12-07 to 12-14 (data/permission-requests.json holds the sends; Open-Meteo and Open Waters answers are in it).
    Other replies are only in Gmail (read as subjects and starts 12-20, not yet copied into that file): Datalastic paid plans only; AISHub community feeds only; VesselFinder paid API; OpenSky tickets 838041 (11-24) and 838418 (12-14), the first answer not fully read. Claude: copy these into that file. Ask for prices only when traffic justifies it.

### After launch
18. WAITING 2027-01-31 on: go-live. Then: which pages get visits (Search Console); cut or improve the layer pages nobody opens.

19. OWNER decide: hide the engine's Map Stories card? It covers the top of every layer panel on first load; you said leave it as shipped, before this finding. Also: fire layers look thin in December (real data), flight view is flat Esri imagery (no Google 3D). Mic and CHAT are hidden live (journey check: width 0). Notes: docs/archive/plan-2026-12-20-walk-notes.md.
20. WAITING 2026-12-21 on: Mike (real-phone test item 8, Map Stories answer item 19) and the go-live pass. S43: visitor-journey check runs after each deploy (ops/deploy/journey.mjs); layer walk (ops/reports/layer-walk.mjs) and feature sweep (ops/reports/feature-sweep.mjs) run by Claude after map changes and before go-live (CLAUDE.md rule 11, hard rule R15).
    By hand 12-20 (real Chrome, active fires): HIGH and NOMINAL+ work. Card line 'N of M shown' changes (HIGH: 3,674 of 56,297 shown), dots thin out, URL gets lo=w.c.h; only the big header number stays at the total. Nearest fire opened a card: 80 MW, 89% high, Aqua MODIS, 22 h ago, Crestview, Fly to. Earlier note that the count never changes was wrong.
    The sweep false alarm is fixed (ab201813..cbcb9d7c).
    First USED walk 12-20 (26 layers): item cards work on 12 layers; not exercised: news, radio, cameras, street photos, buses, sea marks, ski pistes; rocket-launches first list item is a satellite; hurricanes empty with no visitor message; Map Stories card covers the panel title on every layer (Mike decides).
    Walk rerun 12-20 (26 layers, 2 zoom steps, own-layer toggle, all USED+SEES lines written from the pictures): 0 failures; new find: zooming the news page makes the engine pop up REGIONAL VIEW and switch Fire Perimeters + Rain radar on by itself (engine behaviour, report only).
    Street photos still no photo opened; whales engine error flag (iNaturalist refused); hurricanes empty. Left: phone-size pass, fresh critic vs engine, hand jobs (ships, satellites, rockets, street photos).
    By hand in real Chrome: flights, cameras, radio (sound unverified), news worked; street photos did not (a click only highlights a path). Sweep of 7 layers: 0 page errors. Sweep of all 26 layers done 12-20: 0 page errors; 4 refused per layer (known) except whales 19 (iNaturalist, blocked on purpose, asked repeatedly).
    Known limit: the sweep strips digits, so filters that only change counts (fire confidence ALL/NOMINAL+/HIGH) read 'nothing changed'; fix: keep digits, drop only clocks. Left: phone-size pass, a critic beside the engine, hand jobs (fires, ships, satellites, whales).
    Phone pass 12-20 (headless Chrome 390x844 touch, NOT a real phone; item 8 still needs one): 5 layers (flights, fires, cameras, news, radio) load in 6 to 15 s, no sideways scroll, bottom bar Layers/Context/More works.
    Finding: the Map Stories card fills about 40% of the screen over the globe on every first load until NOT NOW is pressed (the item 19 decision matters more on a phone). Pictures in the git-ignored phone folder of the walk.
    Fresh critic 12-20 (brutal visitor, saw only the 26 first-view pictures and the 5 phone pictures, not the live site, no engine reference): REJECT hurricanes, news, ski-pistes, street-photos, sea-marks, wind, lightning, and the phone view of every layer.
    Its top problem: the Map Stories card hides the layer name on a phone (item 19). Others, all engine looks, not ours to change (rule 1): faint wind, rain and lightning; 'Live' badge on the static ski-pistes and sea-marks layers; empty hurricanes and news first views; data-centers list is 'Meta' four times.
    Not a PASS: the critic could not read small desktop text and the engine globe stays behind its invite sign-in, so match-to-engine is unchecked. Only the Map Stories card is something we may change (Mike's yes, item 19).
    By hand 12-20 (real Chrome, desktop): ships WORKED (Rotterdam coast, 12,000 vessels, click a ship, card AQUA TIBERIS tanker 6.1 kt course 72, destination, source AISStream, 3D model, FOLLOW and PIN). Rocket launches WORKED (list row FALCON 9 BLOCK 5 opens a launch card: Dec 19 launch time, Space Launch Complex 40, orbit, altitude, booster, Replay, Fly to, Pin).
    Street photos by hand 12-20: Amsterdam link shows 3,341 photo lines; clicking the nearest Mapillary row opens a card 'No street-level imagery within 50 m of that point' (engine asked graph.mapillary.com directly, 200, no photo; written in EDGE-CASES.md). Job NOT achieved, engine side.
    Whales by hand 12-20: WORKED (orca row opens a card: Acartia, 46 h ago, credit Spotter-API CC BY 4.0, Fly to, Pin). A visitor also sees an orange line 'iNaturalist HTTP 403, Degraded' under the list, and after Fly to a banner 'SIMULATED - TRAFFIC SERVICE UNREACHABLE' (the engine's own honest labels; CLAUDE.md rule 11 calls a visible error a bug: hiding needs Mike's yes).
    Buses by hand 12-20: WORKED (Prague, 717 vehicles: 380 bus, 259 tram, 36 metro; nearest row opens tram 9250, Route 11, GTFS-RT 27 s ago, course, 3D model, FOLLOW, PIN). The SIMULATED traffic banner showed again on this district view (engine, street traffic needs a service that is refused: overpass 403 in live-gaps EXPECTED).
    Sea marks by hand 12-20 (Rotterdam port): marks draw correctly (red and green buoys, lights, rings) but clicking a buoy opens nothing and the layer card has no list, only a 'Live' badge on static data: a visitor can see marks but cannot learn what one is. Engine behaviour, report only.
    Ski pistes by hand 12-20 (Chamonix): runs, lifts and big blue icon labels draw; no list or card on the layer, only a 'Live' badge on static data; at 20 km altitude the icons crowd the map. My one click missed a piste, so piste click is NOT tested. Page load: splash hidden at 6.9 s.
    Left for the go-live Level 3 pass (small): satellites card click (the walk clicked its first list item), hurricanes empty-state (API has no storm today), a real piste click, and all of it again on a real phone.
21. WAITING 2027-01-31 on: go-live and Mike's yes (Cloudflare account). S10: Mike 12-20: one domain, not godsatlas.com plus live.godsatlas.com. Checked 12-20: the engine asks for /cesium /assets /icons /models /sprites and /api at the root; our site shares only index.html and logo.svg with it (same logo).
    Plan: root paths and /api go to the server, the globe page at /map/, the rest static; redirect the old live address; keep noindex on the globe page.
    Checked 12-20 in the repo: godsatlas.com is Cloudflare Pages (static, no proxy) and the map is a tunnel to the Hetzner server (ARCHITECTURE.md, docker-compose tunnel profile).
    Pages cannot send paths to a server, so one domain needs a Cloudflare Worker route on godsatlas.com/* (engine paths to the tunnel, the rest to Pages) plus a Cloudflare token Claude does not hold (item 15), plus a CSP and iframe change in site/public/_headers.
    Lazy option, recommended: keep two hostnames until traffic proves it matters; visitors see live.godsatlas.com only in the address bar of the full map. Not started: it changes every page address after go-live, and noindex is still on. Revisit with the Search Console data in item 18.

## Facts to keep
- Upstream's hardened image (PR #1424) is still an open pull request (read 12-20), not in our engine. Look again when an update brings it.
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
