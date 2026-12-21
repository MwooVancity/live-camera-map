# Plan: God's Atlas (godsatlas.com)

Goal (owner 12-20): "Host the engine. That's literally all the point of this project." "We are literally just the engine. With some extra benefits."
12-20 evening: "We could delete everything... We just need to literally host the engine." "Do what you think is best." Chosen: the engine plus one short page per layer.
Rules: CLAUDE.md. What it must be: SPEC.md. How it is built: ARCHITECTURE.md. Look: DESIGN.md. Faults and edge cases: EDGE-CASES.md.

## Go-live rule (owner 12-18, his words)
"we are not going live until we are sure we have nothing left to do. That our site is literally like an engine" and "only I can say the site is now due index or live index."
Claude never flips noindex or LAUNCH. Order: 1 the list below; 2 bug review clean; 3 ChatGPT says GO; 4 Mike says go live.

## Where it stands (12-21)
- Hosting only: the engine plus one short page per layer. Everything of our own was cut 12-20 (git 19017068 cameras, 142fdf39 layers and lists). The engine updates itself daily (gev-update.yml; what an update needs from us: ops/engine-needs.md).
- godseyeview.ai now needs an invite for its globe; ours needs none. Owner 12-20: "Of course we need to launch this site." Settled, do not ask again.
- 12-21: map deploy run 50730517242 and site deploy run 50731535088 green; five fresh critics used all 26 layers (docs/archive/plan-2026-12-21-item22-r5-notes.md); our faults fixed (street photos start on KartaView, trains text, /sources/ layout);
fresh ChatGPT review GO-AFTER (docs/chatgpt-prompts/2026-12-21-go-live-review.md). Thin layer pages: Mike says not a worry, do not pad.

## Next (top to bottom; the Stop hook reads this heading)
3. WAITING 2027-01-31 on: Mike deciding BA Ecobici, Bicing and the other Spanish PBSC feeds (no licence published; closed). S18: bike share is ON since 12-21 for the approved GBFS operators (route /api/gbfs, proxy rule in nginx.allowlist.conf, real-nginx test tests/security/real-nginx.test.mjs).
8. WAITING 2026-12-22 on: Mike: real Android and iPhone test, real-GPU pictures (R7, R9), items 14 and 16. S40: ChatGPT 12-21 GO-AFTER, rows L1 to L10 and R4 to R9 in docs/chatgpt-prompts/actions.json (older P11, W6, W7, G6, G7).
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
- CHATGPT 12-21 evening (docs/chatgpt-prompts/2026-12-21-go-now-adversarial.md, rows N1 to N7): GO-AFTER, no indexing today; hosting may stay public. It could not run the globe or a real device (said so first). It advised keeping engine + proxy + 27 pages.
    Its stale-cache claims (78 layers, five airports) are refuted. Its own audit prompt for the next review: docs/chatgpt-prompts/2026-12-21-release-audit-prompt.md.
- REAL GPU 12-21 night: this laptop's Chrome uses the Intel UHD GPU (WebGL renderer string read); five layer pages walked on it (bike-share, wind, flights, satellite-clouds, earthquakes): globe loads, 0 page errors, pictures look right (qa-bug-hunt/evidence/gpu-*.png, git-ignored).
    Integrated GPU, desktop size only, no person: not the owner's phone or discrete-GPU sign-off. ChatGPT again said NO to running a browser; its friend instruction sheet is in docs/chatgpt-prompts/2026-12-21-human-test-how.md (rows H1 to H4).
- RELEASE IDENTITY 12-21: site built from 6c0266d2 (production run 50850945964); map built from 57d27374 (server-deploy run 50842133152; later commits, e.g. the rebrand phrases 05b8c1e2, are on main but not deployed to the map yet); engine pin c2f42cc0; rollback drill run 50868289800 OK.
- Surprise 12-21: the scheduled gev-update had not run by 18:12 UTC (newest run 12-20 15:16; earlier days started 15:01 to 15:48). Look again next hour; its pin job runs only on a schedule event.
- Visitor-journey check runs after each deploy (ops/deploy/journey.mjs); layer walk and feature sweep (ops/reports/) after map changes and before go-live (CLAUDE.md rule 11, hard rule R15; SPEC S43). Cut items: docs/archive/plan-2026-12-21-trim-4.md.
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
