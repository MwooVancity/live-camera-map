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

- Seen 12-20 08:53 UTC on godseyeview.ai: the engine's authors host the globe themselves at app.godseyeview.ai (early access; "a free tier to start, with paid plans"), Google Play pre-registration, iPhone app coming. Whether it needs an account: not checked. Ask the final review (item 8) whether our site still has a reason to launch.

## Next (top to bottom; the Stop hook reads this heading)
1. S25 S26: server-deploy.yml FIRST, then production.yml (the old map image still reads /engine-data/ from the pages). Then time one hand-started and one daily deploy after the host-only cut (was 29 min; the build fell from 76 s to 1 s on the laptop); read every job result.
2. S41: live check after the deploy: home, layers, 3 layer pages, sources, /map/, the globe, phone + desktop screenshots beside godseyeview.ai, then the visitor check (tests/browser/layer-pages.browser.mjs).
3. S18: 28 unused licence rows removed 12-20 (393 to 365); the 29 others not in the engine carry an approval, an email or a test and stay as records. Left: BA Ecobici (ops/engine-needs.md) gets a row once its terms are read at the source; our server refuses the whole bike-share route, so nobody sees it.
4. S28: the built map serves /models/README.md, which still says the old brand (nobody links to it; checker 12-20). Remove .md files in ops/deploy/rebrand-dist.mjs and prove it with its test.
7. S28: our own logo mark (interim ring is live); phone + desktop shots, fresh critic PASS.
8. S40: final ChatGPT review: zip of the code without secrets, screenshots beside the engine, and the question why nobody said "use the engine itself". Open rows: docs/chatgpt-prompts/actions.json (P11 phone performance and the no-WebGL fallback on a real phone; W6, W7, G6, G7).
9. S40: at go-live, before noindex comes off: index allowlist, sitemap, robots and canonicals on the launch build; re-read the Esri terms before any ads.
   Checked on the build 12-20: 36 pages, titles, descriptions, H1s and canonicals unique, sitemap 35. /map/ only forwards to the globe: keep it out of the index at launch.
   Risk (S9): the 27 layer pages are 71 to 115 words on one template; Google may treat them as thin. Ask the final review which ones to index; index only those, never pad.
10. WAITING 2026-12-13 on: Datalastic, AISHub and VesselFinder replies (whole-world ships). UCDP token asked 12-15.

### Owner (only Mike can do these)
11. OWNER decide: an AI key for the globe's chat (costs money per use, needs a cap). Without it the chat shows an error to visitors.
12. OWNER approve or refuse: OpenStreetMap + NASA Black Marble stills on our pages (data/owner-approvals.json).
13. OWNER decide: SeeSat-L satellites stay off unless you say post; Mapillary terms.
14. OWNER sign in: UptimeRobot, Search Console. Claude does the rest.
15. OWNER security: split the Cloudflare token in two (Pages only, DNS and tunnel only); server host key from the Hetzner console; a deploy user instead of root.
16. OWNER look-and-tick on your phone and desktop; test mail to the contact address; then say "go live".
17. OWNER licences before ads: OpenSky and Open-Meteo are free only without ads (data/owner-approvals.json).

### After launch
18. WAITING 2027-01-31 on: go-live. Then: which pages get visits (Search Console); cut or improve the layer pages nobody opens.

## Facts to keep
- Upstream's hardened image (PR #1424) is still an open pull request (read 12-20), not in our engine. Look again when an update brings it.
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
