# Plan: God's Atlas (godsatlas.com)

Goal (owner 12-20): "Host the engine. That's literally all the point of this project." Rules: CLAUDE.md. Faults: EDGE-CASES.md.
Older plan text: git history of this file. Claude never flips noindex or LAUNCH; only Mike says "go live".

## How to check it (the only engineering check, owner 12-21)
- Side-by-side: ours on the left, the engine on the right, per layer, desktop and phone. `node ops/reports/side-by-side.mjs [layer-id,id]`; pictures in ops/reports/side-by-side/.
- Local engine: `npm --prefix gev run dev -- --port 5173 --host 127.0.0.1` with .env in its environment. Never edit gev/. This laptop lacks AISSTREAM, MAPILLARY and OPENAQ keys.
- CI: .github/workflows/side-by-side.yml (after each map deploy, all engine layers, the four hosted keys). `gh run download <id> -n side-by-side`. A person or fresh critic must look; a machine cannot judge.
- 12-21 keyed CI run 50889916542 (39 layers, desktop only; a fresh model read all 39; no human yet): 21 match, 6 differ, 12 unclear.
  5 differences are deliberate blocks, the 6th (satellites) probably (data/exclusion-map.json, live-gaps-rules.mjs): submarine cables, GhostMaps, Bhote Koshi (licences), military (Mike 12-20), wildlife (iNaturalist), satellites 1,299 vs 1,512 (likely SeeSat-L off, not proven). The engine side of military also failed (502).
  Unclear: air-quality (ours 56 stations, engine 4), AIS, shipwrecks and street photos (engine side failed to draw), GNSS (502 both), and layers empty on both sides.
- Not yet done: a phone run in CI, and a human look.

## Next (top to bottom; the Stop hook reads this heading)
1. OWNER real phone test: 3 people, 5 minutes each on godsatlas.com, say nothing, note where they stop (sheet: docs/chatgpt-prompts/2026-12-21-human-test-how.md).
2. OWNER licences before ads: "no licence" rows pass the gate as allowed (bicing, irish-rail, acartia); also Carris, NOAA, OpenSky and Open-Meteo (free only without ads). Replies: data/permission-requests.json.
3. OWNER sign in: Search Console, UptimeRobot. Claude does the rest.
4. OWNER decide: the 12 engine layers with no page (NO_PAGE_YET in tests/registry/layer-links-engine.test.mjs): page or none.
5. OWNER decide: remove Claude's guard hooks (hook-truth, hook-prompt, ci-state, selftest, commit-msg, ops/budget). Claude never removes them without a yes.
6. OWNER decide: security (split Cloudflare token, deploy user, server host key); old commits show Mike's email (rewriting history cannot be undone).
7. OWNER say "go live". Before that: index allowlist, sitemap, robots, canonicals on the launch build (site/tests/seo-launch.test.mjs); re-read Esri terms before ads.
8. OWNER say if Claude may fill in Houston TranStar's contact form with your name and email (houstontranstar.org/contact).
9. WAITING 2027-01-31 on: Spanish PBSC and BA Ecobici bike feeds (no licence published; closed). Military layer: engine issue 2589.
10. OWNER send a test mail to the contact address.
11. OWNER decide: an AI key for the globe's chat (costs money per use, needs a cap; without it the chat shows an error). SeeSat-L satellites stay off unless you say post.

## Facts to keep
- Guards behind the rules: ops/harness/hard-rules.json.
- 12-21 (owner: show every layer like the local engine): submarine cables, GhostMaps, iNaturalist, GBIF, Bhote Koshi and military opened while the site has no ads or income; switch off before any. Closed: FL511 (paid API), NYC (follow-up sent 12-21), Houston (web form only), no-licence feeds, SeeSat-L.
- Layer pages are text plus one button to the full map. /map/ forwards to the engine.
- A new engine layer turns layer-links-engine.test red and names it. A new data route the proxy refuses turns the map deploy red. Never block an engine update.
- Pin fix f4a96bb6 (rebase before push) is unproven until a scheduled gev-update moves the pin.
- Actions use 356 min in 24 h against a 120 budget (public repo, no bill); side-by-side took 31 min desktop only; phone pairs roughly double it.
- Unfixed test gaps and clock tests (turn red 2027-05 and 2027-10 by design): git history of this file, bug hunt 12-21.
- Accounts: data/accounts.json and `gh secret list` before any sign-up. A 403 or 429 is never retried. Esri map stills are not used as pictures.
