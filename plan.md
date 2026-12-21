# Plan: God's Atlas (godsatlas.com)

Goal (owner 12-20): "Host the engine. That's literally all the point of this project." "We are literally just the engine. With some extra benefits."
12-20 evening: "We could delete everything... We just need to literally host the engine." "Do what you think is best." Chosen: the engine plus one short page per layer.
Rules: CLAUDE.md. What it must be: SPEC.md. How it is built: ARCHITECTURE.md. Look: DESIGN.md. Faults and edge cases: EDGE-CASES.md.

## Go-live rule (owner 12-18, his words)
"we are not going live until we are sure we have nothing left to do. That our site is literally like an engine" and "only I can say the site is now due index or live index."
Claude never flips noindex or LAUNCH. Order: 1 the list below; 2 bug review clean; 3 ChatGPT says GO; 4 Mike says go live.

## RESUME HERE (written 12-21 night; a fresh session starts from this, then reads Next below)
- THE RULE (CLAUDE.md 1, owner 12-21): when the engine adds or changes a layer, add its page (site/src/lib/layers.mjs) and look at a side-by-side picture: ours on the left, the engine run in a terminal on the right. That rule replaces the old long rules.
- The engine reference is the engine run in a terminal, at our pin: npm --prefix gev run dev -- --port 5173 --host 127.0.0.1 (launch.json name gev-dev). Never edit gev/. It has no API keys, so key-based layers (fires, flights) show KEY REQUIRED there while ours has data: expected. godseyeview.ai is not the reference.
- The tool: node ops/reports/side-by-side.mjs [layer-id,id] writes desktop and phone pairs, ops/reports/side-by-side/<id>[-phone]-SIDE-BY-SIDE.png, for every layer the engine registers (39, so a new layer is included before it has a page). .github/workflows/side-by-side.yml runs it after each map deploy (never run in CI yet: unproven).
  A machine cannot judge 'looks the same' (live data differs on every load): open each picture and look, or give a fresh critic the pair. Evidence from today (qa-bug-hunt/evidence/, git-ignored) may be gone; rerun.
- Layer pages are text plus one button to the full map (d6d8babf; deployed run 50877763766). Read live: fire page 0 iframes, button opens the full map with data on desktop. Buttons on the other 26 layers all opened the map with the layer token and 0 page errors, but no picture of them was judged yet.
- FIRST SIDE-BY-SIDE RUN 12-21 night (27 page layers, ours vs terminal engine with FIRMS and WSDOT keys; a fresh model read all 27 pictures, NO human has looked yet): 24 match, 1 licence difference, 1 expected-key, 1 unclear (hurricanes: no storms on either side).
    Licence difference: wildlife (ours 16 whales and orcas from Acartia, engine 162 with iNaturalist birds, plants, fungi; iNaturalist is excluded on purpose, data/exclusion-map.json). AIS: engine side lacked its key, ours has vessels (7,213 in view). Thin proof only: lightning, radar. Satellites 1,299 vs 1,511 (not explained).
- KEYS: the hosted map has exactly four engine keys (AISSTREAM_API_KEY, FIRMS_MAP_KEY, MAPILLARY_CLIENT_TOKEN, OPENAQ_API_KEY), stored as GitHub secrets nobody can read back. This laptop's .env has only FIRMS_MAP_KEY and WSDOT_ACCESS_CODE; side-by-side.yml gives the CI engine the same four, so CI pairs are fully keyed. For a keyed run on the laptop OWNER puts the other three in .env.
- Engine registers 39 layers, 27 have pages; the other 12 (list NO_PAGE_YET in tests/registry/layer-links-engine.test.mjs) have no recorded decision: OWNER decide page or none. A new engine layer turns that test red and names it (never blocks an update).
- Pin job: gev-update/pin failed 12-21 (push rejected, two writers); fixed f4a96bb6 (rebase before push), unproven until the next scheduled run (daily around 15:00 UTC). Layer-page footer still says 'tap to load a globe': stale text in site/src/layouts/Base.astro.
- Ponytail audit 12-21 (more to delete): wording-only tests (12 deleted;
    the 5 deploy-path guards deploy-keys, gate-steps, red-runs, tests-yml, workflow-audit were restored after a verifier found they protect secrets and the deploy), then these need the OWNER's own yes because they are guard hooks on Claude itself:
    hook-truth, hook-prompt, ci-state, selftest, hook-pretool shrink to the engine-folder block only, page-gate shrink, ops/budget, commit-msg. Never remove them without Mike's yes.
- Also held for Mike: licence rows (gate finding P9-3, Irish Rail, Carris, NOAA, Acartia, OpenSky before ads), his email in public git history, real phone and GPU test, go live word. Claude never flips noindex or LAUNCH.

## Where it stands (12-21)
- Hosting only: the engine plus one short page per layer. Everything of our own was cut 12-20 (git 19017068 cameras, 142fdf39 layers and lists). The engine updates itself daily (gev-update.yml; what an update needs from us: ops/engine-needs.md).
- godseyeview.ai now needs an invite for its globe; ours needs none. Owner 12-20: "Of course we need to launch this site." Settled, do not ask again.
- 12-21: map deploy run 50730517242 and site deploy run 50731535088 green; five fresh critics used all 26 layers; our faults fixed (street photos start on KartaView, trains text, /sources/ layout);
fresh ChatGPT review GO-AFTER (docs/chatgpt-prompts/2026-12-21-go-live-review.md). Thin layer pages: Mike says not a worry, do not pad.

## Next (top to bottom; the Stop hook reads this heading)
3. WAITING 2027-01-31 on: Mike deciding BA Ecobici, Bicing and the other Spanish PBSC feeds (no licence published; closed). S18: bike share is ON since 12-21 for the approved GBFS operators (route /api/gbfs, proxy rule in nginx.allowlist.conf, real-nginx test tests/security/real-nginx.test.mjs).
8. WAITING 2026-12-22 on: Mike: real Android and iPhone test, real-GPU pictures (R7, R9), items 14 and 16. S40: ChatGPT 12-21 GO-AFTER.
   Gap check runs after each deploy (ops/deploy/live-gaps.mjs). Camera page on a phone is slow because the engine draws (16.1 s, slowest request 3.3 s); look again only if a real phone is also slow.
    HUMAN TEST (Mike, 3 different people, 5 minutes each, say nothing, note where they stop or say huh): 1 'Open godsatlas.com:
    what do you think this is?' 2 'Find if there is a fire or earthquake near you.' 3 'Find something you would want to look at and show me.' 4 'What confused you?' 5 'Would you send this to a friend, why or why not?' Pick: one non-technical on their own phone, one iPhone, one older.
9. WAITING 2027-01-31 on: go-live (Mike). S40: before noindex comes off: index allowlist, sitemap, robots and canonicals on the launch build (site/tests/seo-launch.test.mjs); re-read the Esri terms before any ads.

### Owner (only Mike can do these)
11. OWNER decide: an AI key for the globe's chat (costs money per use, needs a cap); without it the chat shows an error. OWNER decide: SeeSat-L satellites stay off unless you say post.
    Military feed: left out of our build (Mike: yes, 12-20), reported as engine issue 2589; once it works, remove leaveOutMilitary from ops/deploy/gev-static.vite.config.mjs and bring the page back.
14. OWNER sign in: UptimeRobot, Search Console. Claude does the rest.
15. OWNER security: split the Cloudflare token in two (Pages only; DNS and tunnel only); server host key from the Hetzner console; a deploy user instead of root.
16. OWNER look-and-tick on your phone and desktop; test mail to the contact address; then say "go live". Old commits still show Mike's email; cleaning them rewrites the public history and cannot be undone: OWNER decide.
17. OWNER licences before ads: OpenSky and Open-Meteo are free only without ads (data/owner-approvals.json). Mike 12-20: traffic first, ads only after hundreds of thousands of visits.
    Replies are in data/permission-requests.json: Datalastic, AISHub, VesselFinder none free; OpenSky 11-24 commercial licence $99 a month, the 12-14 non-commercial request still unanswered. Ask for prices only when traffic justifies it.

23. OWNER decide: which bug-hunt fixes first. S40: qa-bug-hunter whole-repo run 12-21 (HEAD 9a7eb583, 12 partitions, 6 repros re-run by Claude and failing as claimed): 0 Critical, 1 High, about 14 Medium. Report: qa-bug-hunt/bug-report-20261221-123252-whole-repo.md (git-ignored; findings/Pn.md hold the records).
    12-21 BIKE SHARE WORKS LIVE (Mike: get it to work): visitor walk on live.godsatlas.com, real Chrome, desktop and phone, New York: 2,521 stations loaded, station card Laight St & Hudson St 72 bikes 8 docks 87 cap (qa-bug-hunt/evidence/bike-click-desktop.png, bike-manhattan-*.png); live GET /api/gbfs Lyft 200, Bicing 403; deploy run 50842133152 gap check 0 unexplained.
    BIKE SHARE PAGE LIVE 12-21: godsatlas.com/layers/bike-share/ (27th layer; site deploy run 50850945964, verifiers PASS for 33909e50 and 6c0266d2; first verifier caught a leftover /layers/bike-share/* redirect, deleted, test added). Visitor walk desktop and phone:
    tap the globe, stations over New York load (/api/gbfs 200 x3), pictures qa-bug-hunt/evidence/bike-page-*.png. In-globe Data attribution opened on desktop and its text names NLOD (script text check, not read line by line); the phone credit panel click timed out, so phone credits are unchecked.
    SURPRISE 12-21: that deploy's visitor journey went red: shipwrecks banner 'Wikidata unavailable; showing EMODnet only' (/api/shipwrecks sources wikidata:false at 16:15 UTC). Engine upstream outage, not ours; check again next deploy. Earlier 12-21 red: adsbdb type 429 burst, now an explained refusal (rules in live-gaps-rules.mjs).
    High: licence rows saying "no licence" pass the gate as allowed (bicing, irish-rail, acartia). Also:
    source-permissions.json out of step with its generator, rollback drill can go green on a failed rollback, engine-folder write guard misses `cd` plus redirect, two tests turn red by clock (2027-05-21, 2027-10-02), dead spec-links check, 23 actions.json refs to deleted files.
    FIXED 12-21 (verifier PASS each, CI green after push): P3-1 search folding, P4-1 rollback drill, P4-3 pin tests, P4-6 action pins, P5-2 key check, P6-1 dead rule, P6-3 and P6-5 guards, P7-1 spec check, P10-3 and P10-4 hygiene, P1-01 and P1-02 and P12-1 notes, P11 F1 F2 F5 F6 docs.
    STILL OPEN, ours: P5-3 GEV text after rebrand, P8-3 and P8-5 and P8-7 test gaps, P7-2 and P8-6 clock tests (they turn red by design 2027-05 and 2027-10), P11-F3 and F4 doc refs, P4-4 P4-5 P4-7 suspected. HELD for Mike: P9 licence rows and ledger, P10-1 email in history.

## Facts to keep
- Upstream's hardened image (PR #1424) is still an open pull request (read 12-20), not in our engine. Look again when an update brings it.
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- LAYER PAGES 12-21 night (owner: earthquake page only zooms, fire page shows nothing): FIXED for fire only, read live. The embedded ?embed=1 frame is deleted (commits d6d8babf, 77a9c6d3; production run 50877763766 success).
    A layer page is now text plus one button to the full map; live fire page: 0 iframes, button to /map/?layer=local-firms, full map on DESKTOP shows 101,029 detections, histogram, nearest-fires list; on phone only the globe with fire dots was looked at, panel closed (qa-bug-hunt/evidence/fire-btn-*.png, git-ignored; the 101,674 earlier was live data moving).
    NOT done: pressing the button on the other 26 layers, and a page-vs-local-engine comparison (the layer walk never compared; owner was told otherwise: wrong). /map/ stays: it forwards to the full engine and search and cards link to it.
- NEW ENGINE LAYERS 12-21 (owner: no trust after an update): the map shows a new engine layer by itself after the next server-deploy; our pages are a hand list. Engine registers 39 layers, we have 27 pages, 12 have none (list in tests/registry/layer-links-engine.test.mjs NO_PAGE_YET, no decision recorded for any).
    New test goes red and names any engine layer with no page; never blocks an update. A new data route missing from the proxy shows as a refusal in live-gaps (deploy turns red). Still open: decide per layer page or none; footer text on layer pages still says 'tap to load a globe' (stale); pin job fix f4a96bb6 unproven until the next scheduled gev-update run.
- CHATGPT 12-21 night (packets in docs/chatgpt-prompts/): GO-AFTER, no indexing today; it cannot run a browser or a device (said NO twice); keep engine + proxy + 27 pages as navigation. Next review prompt: release-audit-prompt.md; friend test sheet: human-test-how.md. Real GPU:
    this laptop's Chrome uses the Intel UHD (renderer string read); five layers loaded with 0 page errors; not a phone or discrete-GPU sign-off.
- RELEASE IDENTITY 12-21: site built from 6c0266d2 (production run 50850945964); map built from 57d27374 (server-deploy run 50842133152; later commits, e.g. the rebrand phrases 05b8c1e2, are on main but not deployed to the map yet); engine pin c2f42cc0; rollback drill run 50868289800 OK.
- Surprise 12-21: the scheduled gev-update had not run by 18:12 UTC (newest run 12-20 15:16; earlier days started 15:01 to 15:48). Look again next hour; its pin job runs only on a schedule event.
- Visitor-journey check runs after each deploy (ops/deploy/journey.mjs); layer walk and feature sweep (ops/reports/) after map changes and before go-live (CLAUDE.md rule 11, hard rule R15; SPEC S43).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
