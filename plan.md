# Plan: God's Atlas (godsatlas.com)

Goal (owner 12-20): "Host the engine. That's literally all the point of this project." Rules: CLAUDE.md. Faults: below.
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
1. OWNER real phone test: 3 people, 5 minutes each on godsatlas.com, say nothing, note where they stop.
2. OWNER licences before ads: "no licence" rows pass the gate as allowed (bicing, irish-rail, acartia); also Carris, NOAA, OpenSky and Open-Meteo (free only without ads). Replies: data/permission-requests.json.
3. OWNER sign in: Search Console, UptimeRobot. Claude does the rest.
4. OWNER decide: remove Claude's guard hooks (hook-truth, hook-prompt, ci-state, selftest, commit-msg, ops/budget). Claude never removes them without a yes.
5. OWNER decide: security (split Cloudflare token, deploy user, server host key); old commits show Mike's email (rewriting history cannot be undone).
6. OWNER say "go live". Before that: index allowlist, sitemap, robots, canonicals on the launch build (site/tests/site.test.mjs); re-read Esri terms before ads.
7. OWNER say if Claude may fill in Houston TranStar's contact form with your name and email (houstontranstar.org/contact).
8. WAITING 2027-01-31 on: Spanish PBSC and BA Ecobici bike feeds (no licence published; closed). Military layer: engine issue 2589.
9. OWNER send a test mail to the contact address.
10. OWNER decide: an AI key for the globe's chat (costs money per use, needs a cap; without it the chat shows an error). SeeSat-L satellites stay off unless you say post.

## Facts to keep
- Guards behind the rules: ops/harness/hard-rules.json.
- 12-21 (owner: show every layer like the local engine): submarine cables, GhostMaps, iNaturalist, GBIF, Bhote Koshi and military opened while the site has no ads or income; switch off before any. Closed: FL511 (paid API), NYC (follow-up sent 12-21), Houston (web form only), no-licence feeds, SeeSat-L.
- godsatlas.com is only the front door (privacy, sources, about); "/" and old addresses 302 to live.godsatlas.com.
- A new data route the proxy refuses turns the map deploy red. Never block an engine update.
- Pin fix f4a96bb6 (rebase before push) is unproven until a scheduled gev-update moves the pin.
- Actions use 356 min in 24 h against a 120 budget (public repo, no bill); side-by-side took 31 min desktop only; phone pairs roughly double it.
- Unfixed test gaps and clock tests (turn red 2027-05 and 2027-10 by design): git history of this file, bug hunt 12-21.
- Accounts: data/accounts.json and `gh secret list` before any sign-up. A 403 or 429 is never retried. Esri map stills are not used as pictures.

## Live faults (engine or upstream; no workaround without Mike's yes)
- Chat and voice: "Could not connect", no AI key on the server.
- Austin cameras empty: the engine's data address answers 410 Gone (12-20).
- Military aircraft 502 and GPS interference: adsb.lol never answers the engine (issue 2589).
- Whales show "iNaturalist HTTP 403" / "DEGRADED"; Acartia states no data licence.
- KartaView credit lacks "Grab and", which its terms require; reporting upstream needs Mike's yes.
- Engine banners a visitor sees (SIMULATED traffic unreachable, SGP4 DEGRADED, Needs WORLDNEWSAPI_KEY): hiding needs Mike's yes.
- Opening a card or searching a place switches other layers on or off; Undo is partial.
- Engine loading screen waits for every layer in a link; cameras are slow (11 to 22 s, 12-20).
- OpenSky's daily limit for our server is unread; a flights run under 100 rows turns red.
- Open-Meteo and OpenSky are free only without ads.

## Map rollback
- ops/deploy/server-setup.sh keeps the previous image. Simplest: revert the commit (or old hash in ops/upstream-base.txt), run server-deploy.
- Site rollback: Cloudflare Pages dashboard, or the rollback-drill workflow.
- OWNER before go-live: the map has no link to godsatlas.com/privacy/ or /sources/. Adding one changes how the engine looks: say yes or no.
- Side-by-side artifacts are side-by-side-0 to -3.
