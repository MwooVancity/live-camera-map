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
1. WAITING 2026-12-20 on: GitHub's daily engine run (about 15:00 to 16:00 UTC; a hand-started one moves nothing). S25 S26: time its server deploy, read every job. Timed after the cut: server 2 min 55 s and 2 min 0 s (runs 50605343232, 50605977001), pages 1 min 38 s (50605649013; was 29 min).
2. WAITING 2026-12-21 on: GitHub visitor check run 50624568831, shards 1 and 3 still running (shards 2 and 4 done: 26 page views and 26 layer views, 0 errors; 502 only on the InciWeb fire list). S41: live and checked 12-20, e7b87a50 ("SHIPPED AND CHECKED"): new look on home, list, 26 layer pages, 404; phone search; map-named globe links. Globe button 2.6 s phone, 2.5 s desktop.
   Left: read shards 1 and 3 when done; look at the run's pictures. The camera page still waits 11.7 to 21.6 s: the engine looks up ground heights first, its own design.
3. WAITING 2027-01-31 on: the owner switching bike share on (Mike). S18: BA Ecobici bike share: terms read 12-20. The operator's feed states no licence, the city's own copies are CC BY 2.5 AR. Needs a row only if bike share is ever switched on: our server refuses the whole route.
8. WAITING 2026-12-21 on: the visitor check run 50624568831 and the e7b87a50 deploy (zip and shots of the final code; then /code-review medium, then ChatGPT). S40: final ChatGPT review: code zip, shots beside the engine, why nobody said "use the engine itself". Open rows: docs/chatgpt-prompts/actions.json (P11 real-phone speed and no-WebGL; W6, W7, G6, G7).
9. WAITING 2027-01-31 on: go-live (Mike). S40: before noindex comes off: index allowlist, sitemap, robots and canonicals on the launch build; re-read the Esri terms before any ads.
   Checked on the build 12-20: titles, descriptions, H1s and canonicals unique. /map/ only forwards to the globe, so it is out of the index and the sitemap (site/tests/seo-launch.test.mjs).
   Risk (S9): the 26 layer pages are about 60 to 115 words on one template; Google may treat them as thin. Ask the final review which ones to index; index only those, never pad.
10. WAITING 2026-12-13 on: Datalastic, AISHub and VesselFinder replies (whole-world ships). UCDP token asked 12-15.

### Owner (only Mike can do these)
11. OWNER decide: an AI key for the globe's chat (costs money per use, needs a cap). Without it the chat shows an error to visitors.
19. WAITING 2026-12-21 on: the fresh checker and deploy of e7b87a50 (running). S5: one pass over about, privacy, globe, sources and the header: tap sizes (breadcrumb 17 px, body links 20 px) and /sources/ at 320 px (licence column cuts words). Test: add those pages to tests/browser/narrow-screens.test.mjs.
13. OWNER decide: hide the engine's "Map Stories" card? It covers half the globe on a phone, first visit only. Mike 12-20: "Why are you hiding it? That's not the root issue." So it stays; not asked again.
    Google 3D buildings: Mike 12-20: yes, "use the 1000 free". Google's pages read 12-20: 1,000 globe opens a month free per billing account, then $6 per 1,000; a lowered daily quota is the hard stop, a budget is not.
    OWNER: Google billing account + Map Tiles API key (a secret: only Mike creates it). Then Claude wires it like Mapillary (ARG in ops/deploy/map.Dockerfile, compose, server-deploy.yml secret), tests the fallback when Google refuses, sets quota 30 a day.
    OWNER decide: SeeSat-L satellites stay off unless you say post; Mapillary terms.
    Military feed: left out of our build (Mike: yes, 12-20) and reported at github.com/bilawalsidhu/gods-eye-view/issues/2589. WAITING 2026-12-20 on: their answer. Once it works, take leaveOutMilitary out of ops/deploy/gev-static.vite.config.mjs and bring the page back.
14. OWNER sign in: UptimeRobot, Search Console. Claude does the rest.
15. OWNER security: split the Cloudflare token in two (Pages only, DNS and tunnel only); server host key from the Hetzner console; a deploy user instead of root.
16. OWNER look-and-tick on your phone and desktop; test mail to the contact address; then say "go live".
    Email: new commits use GitHub's private address since 12-20 (Mike: yes). OWNER decide: the old ones (nearly every commit, one commit message, old versions of data/accounts.json) still show it; cleaning them rewrites the whole public history and cannot be undone.
17. OWNER licences before ads: OpenSky and Open-Meteo are free only without ads (data/owner-approvals.json).

### After launch
18. WAITING 2027-01-31 on: go-live. Then: which pages get visits (Search Console); cut or improve the layer pages nobody opens.

## Facts to keep
- Upstream's hardened image (PR #1424) is still an open pull request (read 12-20), not in our engine. Look again when an update brings it.
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
