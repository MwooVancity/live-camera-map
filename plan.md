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

19. S40: Mike 12-20 used the live globe and found: (a) the mic button shows an error (voice and chat need a paid AI key); he says remove them if unused. Claude: hide the mic and CHAT buttons in the built map (ops/deploy/rebrand-dist.mjs), his yes is in this note; (b) fire layers show almost nothing; (c) the flight POV view looks bad.
    Looked 12-20: (b) is real data, thin in December (61,086 fire points, 29 perimeters drawn as a few small dots).
    (c) flight card works (ENTER COCKPIT, FOLLOW, PIN buttons); the close-in view is small white planes on the flat Esri picture. Guess: the engine's own globe uses Google 3D, which we have no key for; its globe needs a sign-in, so no side-by-side yet. (a) hidden live (journey run 12-20: both buttons width 0).
20. S43: the visitor-journey check runs after each deploy (ops/deploy/journey.mjs, machine part) and the layer walk exists (ops/reports/layer-walk.mjs); hook-truth.mjs blocks "layers ready" without its index.txt read that turn. First walk 12-20 (26 layers, all looked at): 20 clear, 3 weak, 3 subtle but working.
    Three levels (CLAUDE.md rule 11): every deploy = journey + gap checks; map change or before go-live = layer-walk.mjs + feature-sweep.mjs (every control of each layer panel, a picture each; first trial on radio 12-20: 364 controls found, first 30 operated with the old cap, 2 stray 403s seen); before go-live = the jobs by hand.
    Weak: active-fires and wildfire-outlines (tiny dots at that zoom), hurricanes (empty: no storm has an advisory, /api/cyclones gave none), lightning (one small cluster; real data). Subtle but working at full size: rain-radar, satellite-clouds.
    Every layer: the engine's Map Stories card covers the top of the layer panel on first load; Mike decides whether to hide it (he said no to hiding it 12-20 earlier, before this finding).
    Claude next: a critic beside the engine's own globe once it is reachable; a phone-size walk; opening views that show weak layers properly (zoom into where the data is).
    Real-Chrome jobs 12-20 (Claude as a visitor): flights worked (click a plane, card with photo and altitude, ENTER COCKPIT shows a HUD); cameras worked (cluster, zoom, one camera, a Hong Kong snapshot). Seen: the cockpit's Local Info says REGION UNAVAILABLE; the ground is flat Esri imagery. Not yet done by hand: radio, fires, news, ships, the other jobs in data/layer-jobs.json.
    First USED walk 12-20 (26 layers, pictures looked at): item cards work on flights, ships, trains, satellites, fires, wildfire outlines, shipwrecks, airspace, bases, data centers, dams, whales. Not exercised: news, radio, cameras, street photos, buses, sea marks, ski pistes (no list item). rocket-launches: the first list item is a satellite, not a launch.
    Hurricanes empty with no message for the visitor.
    Walk script flaws fixed after the run: the toggle step hit flights not the page layer; zoom 6 to 2 steps. Rerun needed for the toggle and for the not-exercised layers (jobs in data/layer-jobs.json), plus the full feature-sweep.mjs.
    Real Chrome 12-20: radio worked (Europe station markers; clicked RMC Info Talk Sport: panel said now playing, player bar with controls; sound itself not heard or verified).
    Real Chrome 12-20, more jobs: news worked (click a marker: card with headline, source deccanchronicle.com via GDELT, FLY TO, PIN). Street photos NOT achieved: Amsterdam shows dense green street lines; clicking a line only highlights its track in blue, no photo opened in 14 s. Not tried: the Mapillary list rows lower in the panel.
    Feature sweep 12-20 on the 7 layers the walk could not test (news, radio, buses-and-trams, street-photos, sea-marks, ski-pistes, traffic-cameras): 0 page errors; 4 refused requests each (the known ones); 'nothing changed' only on list paging at its ends, already-selected tabs, layer headers and radio city chips (map moves, panel words do not).
    Pictures under ops/reports/layer-walk/2026-12-20/features (git-ignored). Remaining: sweep the other 19 layers, the by-hand jobs left (fires, ships, satellites, whales...), a phone-size pass.
21. S10: Mike 12-20: one domain, not godsatlas.com plus live.godsatlas.com. Checked 12-20: the engine asks for /cesium /assets /icons /models /sprites and /api at the root; our site shares only index.html and logo.svg with it (same logo). Plan: root paths and /api go to the server, the globe page at /map/, the rest static; redirect the old live address; keep noindex on the globe page.
    Unchecked: how Cloudflare routes a path to the server here, service worker and header clashes. Claude: try it on a spare address first, then the visitor-journey check on both before switching.

## Facts to keep
- Upstream's hardened image (PR #1424) is still an open pull request (read 12-20), not in our engine. Look again when an update brings it.
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
