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
2. S41: visitor check run 50613001712 (12-20, commit 17f9b2e1): 52 page views and 52 layer views, 0 errors. Its pictures were taken too early (white globes), so all 26 page globes were looked at again in a normal browser: all draw; hurricanes has no storm to show.
   Left: run it once more after the links fix is live, and look at its pictures (it now waits until the globe is drawn).
   Globe button live 12-20: 2.5 s desktop, 2.6 s phone size (was 11.2 s). The camera page waits 11.7 to 21.6 s: the engine looks up ground heights first, its own design.
3. S18: BA Ecobici bike share: terms read 12-20. The operator's feed states no licence, the city's own copies are CC BY 2.5 AR. Needs a row only if bike share is ever switched on: our server refuses the whole route. WAITING 2026-12-20 on: the owner switching bike share on.
7. S28: new logo mark (a desk globe, 12-20; the ring read as an eye). Left: look at it live on the pages and on the globe, phone + desktop.
8. S40: final ChatGPT review: zip of the code without secrets, screenshots beside the engine, and the question why nobody said "use the engine itself". Open rows: docs/chatgpt-prompts/actions.json (P11 phone performance and the no-WebGL fallback on a real phone; W6, W7, G6, G7).
9. S40: at go-live, before noindex comes off: index allowlist, sitemap, robots and canonicals on the launch build; re-read the Esri terms before any ads.
   Checked on the build 12-20: titles, descriptions, H1s and canonicals unique. /map/ only forwards to the globe, so it is out of the index and the sitemap (site/tests/seo-launch.test.mjs).
   Risk (S9): the 26 layer pages are about 60 to 115 words on one template; Google may treat them as thin. Ask the final review which ones to index; index only those, never pad.
10. WAITING 2026-12-13 on: Datalastic, AISHub and VesselFinder replies (whole-world ships). UCDP token asked 12-15.

### Owner (only Mike can do these)
11. OWNER decide: an AI key for the globe's chat (costs money per use, needs a cap). Without it the chat shows an error to visitors.
12. S5: new home page 12-20 (globe fills the first screen). The old picture and its OpenStreetMap approval question are gone: NASA pictures are allowed. Left: look at it live, phone + desktop.
19. S5: one pass over about, privacy, globe, sources and the header: tap sizes (breadcrumb 17 px, body links 20 px) and /sources/ at 320 px (licence column cuts words). Test: add those pages to tests/browser/narrow-screens.test.mjs.
13. OWNER decide: hide the engine's "Map Stories" card? It covers half the globe on a phone, first visit only. Engine default, so it stays until you say yes.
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
