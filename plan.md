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
22. WAITING 2026-12-22 on: next deploy (street photos, trains text, /sources/), then a critic rechecks; Mike for R7 real-GPU and R9 real phones. S43: evidence checks from ChatGPT's literal-engine review 12-21 (docs/chatgpt-prompts/2026-12-21-real-user-check.md, rows R4 to R7 in actions.json). R4 (machine evidence per layer, gate on layer id and picture hash) is done.
    Then R6 (served build equals the pinned engine commit), R5 (critic with its own browser, no access to Claude's notes), R7 (headful real-GPU pictures, tilesSettled). Done 12-21: engine QA matrix (its layer QA needs a dev seam the hosted build lacks), rule 12 in CLAUDE.md, basemap row in DESIGN.md 2b. Phone: item 8.
    R5 DONE 12-21: five fresh critics (own real Chrome, job text and URL only, desktop size) used all 26 layers; full notes in docs/archive/plan-2026-12-21-item22-r5-notes.
    Result: engine-same by design (no fix): ski pistes and sea marks (picture tiles, no card), lightning (faint grid), Dublin and Sydney trains, hurricanes empty when no storm. Our faults, fixed in the repo and live after the next deploy: street photos (token), trains text, /sources/ layout.
    Round 5 (last 7 layers): all worked except dams (card has no height; dams job text fixed). Engine banners seen: 'SIMULATED traffic service unreachable' after auto-enabled layers; 'Local' on data-center cards.
    The engine's own site is behind sign-in, so engine-vs-ours used a local engine run (scratch copy). Hosted copy differs from the engine on purpose: see ops/deploy/gev-static.vite.config.mjs and gev-exclusion.env.
    Mike 12-21 AFK: 'workflow, do it all'; thin pages are NOT a worry (pages ranked by the layer, not by words: do not pad); allowed a Google sign-in to godseyeview.ai in his Chrome for the engine comparison only (no passwords, codes, CAPTCHAs or terms; stop if asked; sign out after; never write his email in the repo).
    Done list: deploy b1ba011e live; fresh critic rechecks street photos, trains text, /sources/ at 320 px; signed-in engine vs ours on 8 layers (fires, ships, flights, earthquakes, whales, buses, webcams, satellites); ours fixed and verified, engine's only in EDGE-CASES.md; then Mike's own: real phone, Search Console, KartaView licence read, fresh ChatGPT review, 'go live'.
    Engine site sign-in tried 12-21 (Mike's yes, Google account already in Chrome, Sign in tab, basic scope only): signed in, but the account is not invited; the page offers only the waitlist. Did NOT join the waitlist (not allowed), signed out, tab closed.
    So engine-vs-ours on the hosted engine stays impossible without an invite code; the local engine run is the engine reference. Mike may remove the app in his Google account's third-party access list.
    Google 3D via free Cesium ion, read 12-21 (cesium.com pricing page, ToS, third-party terms, attribution guide): free tier = Personal and non-commercial use, 1,000 root tiles a month;
    commercial $149/month individual, and the plan note says contact them to integrate ion into solutions used outside your organisation; guide says you may not combine Google data with a non-Google map and must show the Cesium and Google logos. Not read: Google's own tile policies. Verdict:
    not free for a public site; no signup done.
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
