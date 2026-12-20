# Plan: God's Atlas (godsatlas.com)

Goal (owner 12-20): "Host the engine. That's literally all the point of this project." "We are literally just the engine. With some extra benefits."
The extra benefits = one page per layer that Google and a phone can read, our extra layers, our name. Everything else is cut.
Rules: CLAUDE.md. What it must be: SPEC.md. How it is built: ARCHITECTURE.md. Look: DESIGN.md. Faults and edge cases: EDGE-CASES.md.

## Go-live rule (owner 12-18, his words)
"we are not going live until we are sure we have nothing left to do. That our site is literally like an engine" and "only I can say the site is now due index or live index."
Claude never flips noindex or LAUNCH. Order: 1 the list below; 2 bug review clean; 3 ChatGPT says GO; 4 Mike says go live.

## Where it stands (12-20)
- Cut 12-20: camera, road, corridor, pass, near-me, status, saved, CSV, briefing and guide pages; all camera importers; our list of engine features; 224 unused docs. Old addresses forward to the globe, Sources or About. Full copy before the cut: git 19017068.
- Our camera list (data/camera-registry/cameras.json) is a saved copy from 12-14 and no longer refreshes. It only adds extra cameras to the engine's own camera layer (ops/deploy/ga-cameras.mjs). Dead cameras will pile up in it.
- Every engine feature is on live.godsatlas.com. The engine updates itself daily (gev-update.yml); what an update needs from us is in ops/engine-needs.md.

## Next (top to bottom; the Stop hook reads this heading)
1. S25 S26: after the cut, time one hand-started and one daily deploy (was 29 min, budget 25); read every job result; run health.yml once.
2. S41: live check after the deploy: home, layers, 3 layer pages, sources, /map/, the globe with cameras, phone + desktop screenshots beside godseyeview.ai, then the visitor check (tests/browser/layer-pages.browser.mjs).
3. S10: decide the camera copy with numbers: does the engine's own camera layer show enough without our list? If yes, delete cameras.json and ga-cameras.mjs (rule 1). The "cameras near" counts on layer pages went 12-20.
4. S21: /api/terrain/heights has no per-visitor limit (upstream issue #2147 is about its 429s). Count the requests of one real visit first, then add it to the nginx quota key.
5. S10: the engine ships a hardened image (upstream PR #1424). Test it in place of our own map image; delete ours if it starts and keeps our name.
6. S14: data/engine-deviations.json is never re-checked against new engine versions. Re-measure every row once; switch each layer the engine now serves itself.
7. S28: our own logo mark (interim ring is live); phone + desktop shots, fresh critic PASS.
8. S40: final ChatGPT review: zip of the code without secrets, screenshots beside the engine, and the question why nobody said "use the engine itself". Open rows: docs/chatgpt-prompts/actions.json (P11 phone performance and the no-WebGL fallback on a real phone; W6, W7, G6, G7).
9. S40: at go-live, before noindex comes off: index allowlist, sitemap, robots and canonicals on the launch build; re-read the Esri terms before any ads.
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
18. WAITING 2027-01-31 on: go-live. Then: which pages get visits (Search Console); cut the layer pages nobody opens.

## Facts to keep
- Hard rules and their guards: ops/harness/hard-rules.json. Agency answers: data/permission-requests.json. Owner accounts: data/accounts.json (read it, `gh secret list` and Gmail before any sign-up).
- "The engine" = godseyeview.ai or a local run, never live.godsatlas.com (our renamed copy).
- Esri map stills may not be used as pictures on pages. A 403 or 429 is never retried.
- Older plans: git history of this file.
