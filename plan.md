# Plan: God's Atlas (godsatlas.com)

Goal: host the engine; side-by-side with the local engine is the check. Rules: CLAUDE.md. History: git. Only Mike says "go live".

## Side-by-side result (run 50929750846, 12-22, 39 layers, four hosted keys; a fresh model read all 78, no human yet)
- Desktop: 21 match, 10 differ, 8 unclear. Phone: 23 match, 7 differ, 9 unclear.
- Ours: satellites lack the SeeSat-L dots (also seen in recent imagery, rocket launches); cameras 6,284 vs 7,350 (licence blocks); street photos use KartaView (our Mapillary key returns no photos).
- Not ours: AIS and air quality (engine side shows less), military LOAD FAILED (adsb.lol). Unclear layers are empty on both sides.
- Run again: `node ops/reports/side-by-side.mjs [id,id]` or .github/workflows/side-by-side.yml (after each map deploy; artifacts side-by-side-0 to -3).
- Local engine: `npm --prefix gev run dev -- --port 5173 --host 127.0.0.1` with .env keys. Never edit gev/.

## Next
1. OWNER say yes or no: may Claude add a privacy/sources link on the map (none today; it changes the engine look)?
2. OWNER say if SeeSat-L satellite files may be posted for permission; until then satellites differ.
3. OWNER real phone test by a few people on godsatlas.com.
4. OWNER sign in: Search Console, UptimeRobot.
5. OWNER decide: remove Claude's guard hooks (.claude/settings.json), at the laptop.
6. OWNER say "go live" (noindex until then). Before that: sitemap, robots, canonicals on the launch build.
7. OWNER say if Claude may fill in Houston TranStar's contact form with your name and email.
8. OWNER decide: security (split Cloudflare token, deploy user, server host key); old commits show Mike's email.
9. OWNER send a test mail to the contact address.
10. WAITING 2027-01-31 on: Spanish PBSC and BA Ecobici bike feeds (no licence published); engine issue 2589 (military).
11. OWNER decide: an AI key for the globe's chat (costs money; needs a cap).

## Facts to keep
- Opened 12-21 while there are no ads or income: submarine cables, GhostMaps, iNaturalist, GBIF, Bhote Koshi, military. Switch off before any (data/owner-approvals.json). Before ads also: OpenSky, Open-Meteo, Carris, NOAA, the "no licence" rows (bicing, irish-rail, acartia), and re-read the Esri terms.
- Still blocked: FL511 (paid), NYC DOT (follow-up sent 12-21), Houston, no-licence feeds, SeeSat-L.
- godsatlas.com only forwards to the map and keeps privacy, sources, about.
- Never block an engine update. Pin fix f4a96bb6 unproven until a scheduled update moves the pin. Guards: ops/harness/hard-rules.json.
- Rollback: revert the commit (or old hash in ops/upstream-base.txt) and run server-deploy; site: Cloudflare Pages dashboard.

## Live faults (engine or upstream; no workaround without Mike's yes)
- Chat/voice "Could not connect" (no AI key). Austin cameras 410. Military and GPS interference 502 (adsb.lol, issue 2589).
- Whales: "iNaturalist HTTP 403" seen before 12-21. KartaView credit lacks "Grab and". Banners: SIMULATED traffic, SGP4 DEGRADED, WORLDNEWSAPI_KEY.
- Cameras slow to load (11 to 22 s). OpenSky daily limit unread.
- 12-21 deploy 50928475799 (fd4d20b7): journey red on osm-places "source unavailable": /api/osm/features now reaches the engine and answers OVERPASS_NOT_CONFIGURED (no place server set). Kept unavailable: the engine says use only an Overpass you run or pay for; marked expected in journey-rules.mjs.
- 12-22 Mapillary key check (run 50933846260): HTTP 200, no error, 0 photos in Amsterdam, London, Vancouver small boxes. Key accepted, search empty; cause unknown. Try a new Mapillary app key (owner), else ask their forum.
- 12-22: registered Mapillary app "Gods Atlas" (read only). OWNER copies its client token into GitHub secret MAPILLARY_CLIENT_TOKEN. Claude: when `gh secret list` shows that secret updated after 2026-12-22, rerun the three-city check, switch street photos back if photos return.
- OWNER URGENT: GitHub requires two-factor authentication on the account before 2026-12-24, or account actions (deploys, secrets) get restricted. Enable at github.com/settings/security (seen 12-22 in a banner).
