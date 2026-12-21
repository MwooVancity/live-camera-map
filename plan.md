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
    Replies copied into data/permission-requests.json 12-21: Datalastic paid only; AISHub community members only; VesselFinder paid APIs only; OpenSky 11-24 commercial licence $99 a month (terms in its row), 12-14 non-commercial request still unanswered. Ask for prices only when traffic justifies it.

### After launch
18. WAITING 2027-01-31 on: go-live. Then: which pages get visits (Search Console); cut or improve the layer pages nobody opens.

20. WAITING 2026-12-21 on: Mike (real-phone test item 8, Map Stories answer item 19) and the go-live pass. S43: visitor-journey check runs after each deploy (ops/deploy/journey.mjs); layer walk (ops/reports/layer-walk.mjs) and feature sweep (ops/reports/feature-sweep.mjs) run by Claude after map changes and before go-live (CLAUDE.md rule 11, hard rule R15).
    12-20 results (full text: docs/archive/plan-2026-12-20-item20-notes.md): walk of 26 layers and sweep done, 0 page errors; hand jobs worked: fires (filter + nearest fire), ships, rocket launches, whales, buses; not achieved: street photos (Mapillary returns no photo, EDGE-CASES.md); sea marks and ski pistes draw but open no card.
    Fresh critic: only the Map Stories card was ours to change (hidden: commit a1b1e329, deploy run 50692089609; fresh phone visitor on the live map shows no card, popup display none, Stories button still there, picture phone/after-card-hide.png).
    Left for the go-live pass: satellites card click, hurricanes empty-state, a real piste click, all of it again on a real phone.
21. WAITING 2027-01-31 on: Search Console traffic (item 18) before spending on one domain. S10: Mike wanted one domain (12-20).
    Tried 12-20 (cf-probe run 50694240799, cf-origin-test run 50694505145): the zone is on the Cloudflare Free plan and refuses the Origin Rule host override ('not entitled to use the HostHeader override'). The spare host test.godsatlas.com and the token permission added for it are removed again (DNS, Pages domain, token back to Pages, Tunnel, DNS, Single Redirect).
    Left, both with a cost: a Cloudflare Worker route (Workers paid from about $5 a month, a map visit is 160+ requests) or serving the static site from the Hetzner server (no money, but the whole site then depends on that one server). Lazy path chosen: keep two hostnames, which costs nothing. Old text: docs/archive/plan-2026-12-20-item20-notes.md.
22. WAITING 2026-12-22 on: Mike: R7 (real-GPU pictures, tilesSettled), R9 (real Android and iPhone), item 8 phone test, items 14 and 16. S43: literal-engine review rows R4 to R7 in docs/chatgpt-prompts/actions.json.
    Done 12-21, verified live: five fresh critics used all 26 layers (notes: docs/archive/plan-2026-12-21-item22-r5-notes.md). Our faults fixed: street photos start on KartaView, trains text, /sources/ layout. Engine-same by design, no fix: ski pistes and sea marks (picture tiles), lightning (faint grid), no trains in Dublin or Sydney, hurricanes empty.
    The hosted copy differs from the engine only on purpose: ops/deploy/gev-static.vite.config.mjs, gev-exclusion.env, rebrand-dist.mjs. gev/ is the clean clone at pin c2f42cc0. godseyeview.ai's globe needs an invite (Mike's account is not invited; waitlist not joined), so the local engine run is the reference.
    Google 3D: free Cesium ion is non-commercial only (1,000 root tiles a month; $149 a month commercial; cannot combine with a non-Google map); no signup. The engine's base maps: Google 3D, Bing x2 (both need ion), Esri (ours), OSM.
    Mike 12-21: thin pages are not a worry (do not pad). Fresh ChatGPT review 12-21: GO-AFTER (docs/chatgpt-prompts/2026-12-21-go-live-review.md). Before go-live, Mike's own: real phone, real GPU, Search Console sign-in, then 'go live'. KartaView images: Mike approved 12-21 (terms read, CC BY-SA 4.0;
    engine credit text omits Grab, see EDGE-CASES). Older detail: docs/archive/plan-2026-12-21-item22-notes-2.md.

## Facts to keep
- Upstream's hardened image (PR #1424) is still an open pull request (read 12-20), not in our engine. Look again when an update brings it.
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
