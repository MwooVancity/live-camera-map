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

20. WAITING 2026-12-21 on: Mike (real-phone test item 8, Map Stories answer item 19) and the go-live pass. S43: visitor-journey check runs after each deploy (ops/deploy/journey.mjs); layer walk (ops/reports/layer-walk.mjs) and feature sweep (ops/reports/feature-sweep.mjs) run by Claude after map changes and before go-live (CLAUDE.md rule 11, hard rule R15).
    12-20 results (full text: docs/archive/plan-2026-12-20-item20-notes.md): walk of 26 layers and sweep done, 0 page errors; hand jobs worked: fires (filter + nearest fire), ships, rocket launches, whales, buses; not achieved: street photos (Mapillary returns no photo, EDGE-CASES.md); sea marks and ski pistes draw but open no card.
    Fresh critic: only the Map Stories card was ours to change (hidden: commit a1b1e329, deploy run 50692089609; fresh phone visitor on the live map shows no card, popup display none, Stories button still there, picture phone/after-card-hide.png).
    Left for the go-live pass: satellites card click, hurricanes empty-state, a real piste click, all of it again on a real phone.
21. WAITING 2027-01-31 on: Search Console traffic (item 18) before spending on one domain. S10: Mike wanted one domain (12-20).
    Tried 12-20 (cf-probe run 50694240799, cf-origin-test run 50694505145): the zone is on the Cloudflare Free plan and refuses the Origin Rule host override ('not entitled to use the HostHeader override'). The spare host test.godsatlas.com and the token permission added for it are removed again (DNS, Pages domain, token back to Pages, Tunnel, DNS, Single Redirect).
    Left, both with a cost: a Cloudflare Worker route (Workers paid from about $5 a month, a map visit is 160+ requests) or serving the static site from the Hetzner server (no money, but the whole site then depends on that one server). Lazy path chosen: keep two hostnames, which costs nothing. Old text: docs/archive/plan-2026-12-20-item20-notes.md.
22. WAITING 2026-12-21 on: R5 critic report (agent running), then Mike for R7 real-GPU and R9 real phones. S43: evidence checks from ChatGPT's literal-engine review 12-21 (docs/chatgpt-prompts/2026-12-21-real-user-check.md, rows R4 to R7 in actions.json). R4 (machine evidence per layer, gate on layer id and picture hash) is done.
    Then R6 (served build equals the pinned engine commit), R5 (critic with its own browser, no access to Claude's notes), R7 (headful real-GPU pictures, tilesSettled). Done 12-21: engine QA matrix (its layer QA needs a dev seam the hosted build lacks), rule 12 in CLAUDE.md, basemap row in DESIGN.md 2b. Phone: item 8.
    R5 first run 12-21 (fresh agent, own real Chrome, desktop size 1552 wide, saw no notes): fires WORKED, ships WORKED, trains FAILED: Rail shows 'No feed here yet' at Rotterdam, Stockholm, London and 0 in view at Helsinki, while /layers/ promises trains in Finland, Norway, Spain.
    My own 12-21 walk had trains as working (blue dots): the critic disagrees, so the train page text or my walk is wrong; check Norway, Spain, Australia, fix the page text if empty. Also: 'ship' search finds only Shipwrecks; 'train' finds nothing. Not run: other 23 layers, phone size.
    R5 round 2 12-21 (critic, real Chrome, desktop size, ~01:30 UTC): trains found in Finland, Norway, Boston; NOT in Spain (Madrid, Barcelona), Ireland (Dublin, night), Australia (Sydney: engine says 'No feed here yet'). Round 1 saw 0 at Helsinki, so Finland is flaky or zoom-dependent. No train card shows a destination, which our trains job promises.
    Flights, earthquakes, wind, webcams WORKED. Fixed 12-21 in layers.mjs and layer-jobs.json (page now Finland, Norway, US only); recheck Spain and Ireland by day before adding back. Not run: phone size, 18 layers.
    R5 round 3 12-21 (critic, real Chrome, desktop size): satellites, whales, buses, shipwrecks WORKED; lightning PARTLY (switches on, 'nowCOAST 20m ago', nothing visible); ski pistes FAILED (lines draw, 4 clicks open no card); whales show a 'LOAD FAILED' badge while 31 sightings load and the card has no date; bus popup says 'No recent fix' and 'Reported 1 min ago'.
    Whale and ski names differ between page and map. 14 of 26 layers now seen by a fresh viewer; 12 not (phone size never). Engine behaviours: record only, no workaround (rule 1); the ski line on the page 'Opens at Chamonix' stays unproven.
    R5 round 4 12-21 (critic, real Chrome, desktop): news, rocket launches, world radio WORKED (radio audio not checked); hurricanes PARTLY (0 advisories, empty globe, no on-map message); street photos FAILED (lines after ~20 s, clicks never show a photo); sea marks FAILED (clicks open no card).
    20 of 26 layers now seen by a fresh viewer, all desktop size; fails so far: ski pistes, street photos, sea marks (all draw but open nothing), lightning blank. Fix choice is Mike's: hide those four layers from our pages until the engine fixes them, or keep and say so (rule 11: a control that changes nothing is a bug).
    Engine side-by-side 12-21: godseyeview.ai now puts the globe behind sign-in/waitlist (app.godseyeview.ai), so a critic cannot compare ski pistes, sea marks, street photos, lightning there; not signed in (rule: never log in for Mike). Without it, 'engine fault' vs 'our hosting fault' for those four stays UNPROVEN.
    Options: Mike signs in once and a critic uses that tab, or a local engine run (gev/dist is a built copy, but the server proxies are missing without the Docker route).
    Read all of gev/docs/KNOWN-ISSUES.md 12-21: it documents lightning (an 8 km, 15-minute density grid, Americas and Pacific only, not live strikes: faint dots are by design) and whale grid fallback; it says NOTHING about ski pistes, sea marks or street photos, so those three stay unexplained.
    'Hosted as-is' is NOT literal (read 12-21 in ops/deploy/gev-static.vite.config.mjs, gev-exclusion.env, rebrand-dist.mjs): the live build stubs 3 Nepal flood data modules (non-commercial licence), leaves Military Flights out (Mike 12-20),
    switches 16 CCTV packs and 6 library sources off by env, empties news keys, renames text, hides AI/mic buttons and the Stories popup, uses Esri not Google 3D.
    gev/ itself is the unmodified clone at pin c2f42cc0 (git status clean). A byte match of our bundle to a plain engine build is impossible by design (the stubs change it); a plain local build here also failed until geotiff was installed in a scratch copy. Local engine run: scratchpad copy, dev server 127.0.0.1:4173, used by critic a6bc35ddf28002daa.
    Basemap ladder (gev/README.md 480-486, read 12-21): no key = Esri 2D (ours); free Cesium ion token = Google 3D cities, 'eligible personal, non-commercial use' only (our ads plan likely fails it: UNVERIFIED, read ion terms first); Google key = metered, needs a card (Mike declined). Signing up for ion needs Mike's yes.
    LOCAL ENGINE vs OUR HOST 12-21 (critic a6bc35ddf28002daa, same place and zoom): ski pistes, sea marks, lightning SAME (engine behaviour, no card / nothing drawn on both); trains SAME (Madrid works on both, Dublin and Sydney none on both: Spain works by day, round 2 was night;
    Spain restored on the page). Street photos DIFFERENT but not comparable: live loads Mapillary (2,221 lines, no photo opens), local has no Mapillary token so showed KartaView (791 lines, photo opened); still our token setting or Mapillary, unexplained.
    WHY 12-21: sea marks and ski pistes are picture tiles (OpenSeaMap, OpenSnowMap) in gev/src/data/osmOverlays.js, so no card is by design; lightning is a faint 8 km grid by design; our jobs were wrong and are fixed. Street photos:
    Mapillary Graph image search with the token in our build returns {"data":[]} in 3 busy city boxes (Amsterdam, London, Berlin; 12-21, 4 single requests) while the map draws 2,221 lines, so clicks find no photo;
    cause unknown (token type or scope?), engine asks the Graph directly with that token (source.js:122). Next: read Mapillary's token docs, or try a second token only with Mike's yes.
    Street photos CAUSE 12-21: with a Mapillary token in the build the engine starts on Mapillary (streetLevel/index.js 213-222), and our token's image search returns empty, even for the docs' sample box; without it the engine starts on keyless KartaView (CC BY-SA, licence row present) and a photo opened on the local engine.
    FIX: token no longer built into the page (docker-compose.preview.yml); live after the next deploy, then a critic rechecks.
    R4 DONE 12-21: a real walk (26 layers, folder 2026-12-21 of the walk reports) wrote evidence for all 26 and the gate accepted it; a swapped picture was refused. R6 recorded 12-21: every deploy now logs site commit, pinned engine commit and the live engine bundle (ops/deploy/identity.mjs).
    Equality NOT proven: the bundle suffix -gae37e4f7f is our own rebrand-dist.mjs hash of rules plus file bytes (line 114), not an engine commit; read 12-21. A marker file of ours needs Mike's yes (rule 1). Next: R5, R7.
    Visitor pass on the godsatlas.com layer pages 12-21 (headless Chrome, NOT a real phone;
    pictures in the git-ignored pages folder of the walk): 26 phone pages and 6 desktop pages, status 200, no sideways scroll, no page errors, every page has a clear title, one-line description, one button and a poster; tapping the globe loads the engine and it draws on all 26 (frame drawn true).
    Looked at all the pictures: phone fires frame shows a plain globe at that size (the dots are small; desktop shows them); each page carries an honest 'Good to know' line; the poster is our own satellite picture on every page.
    Not done: using each layer INSIDE the frame on these pages (list click, card), and a real phone. 'Restoring shared view' splash was not seen on these pages.

## Facts to keep
- Upstream's hardened image (PR #1424) is still an open pull request (read 12-20), not in our engine. Look again when an update brings it.
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
