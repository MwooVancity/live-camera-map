# Plan: God's Atlas (godsatlas.com)

Goal: beat argosatlas.com, godsviewai.com, godseyeview.space on user value. Old plans: docs/archive/ (full: plan-2026-12-06-before-streamline.md).

## Next (top to bottom; the Stop hook reads this heading)
0. OWNER HOLD DEPLOY (12-06): production.yml DISABLED (its 3-hourly cron ships main). Re-enable only on owner word: gh workflow enable production.yml.
1. WAITING 12-06 (pre-commit tests running) commit + push design batch 1 (critic PASS round 2, 12-06). Commit needs a GEV: line naming a real interface file and text.
2. WAITING item 1 (same files): critic nits: wall titles show place+road not raw IDs (GDOT-1328...); caption on solid backing over globe; desktop H1 2 lines so a full wall row shows; city with <=6 cams: list only, no wall repeat; Pause pinned at wall edge.
3. WAITING 12-06 (agent building) importers, link-only like Georgia (owner OK 12-06 "Same as Georgia"): Idaho 511 + UDOT (one shared IBI-511 lib), OHGO. Keys in GH secrets IDAHO511_KEY UDOT_KEY OHGO_KEY; key never in any file/URL/log (test). Alaska OFF (copying prohibited); Golemio has no cameras.
4. WAITING keys: Manitoba, New Brunswick, Wisconsin, Arizona 511 (pending approval); NY (Google form sent 12-06, manual review); Taiwan TDX (email sent 12-06, 1-3 days); Sweden Trafikverket (owner login).
5. WAITING gap hunt v3 (packet master-gap-hunt-v3.md, 6 parts, world, every data type). Done: Claude parts 1-6, Gemini v2 USA+Canada. Running: ChatGPT v1. Gemini Deep Research resets 12-06 20:01: run v3 parts 1-6. Owner order per answer: Gemini, then ChatGPT, then fresh Claude.
6. WAITING gap hunt: integration (packet gap-hunt-integration-plan.md): merge all answers to data/gap-candidates.json; GEV first (README, DATA_SOURCES, src/layers: enable before build); licence gate; ChatGPT debate on structure (home grid by 6 categories, hubs, layer pages only with demand); build batches of 5; verify: test that every approved row is on site + shots + critic PASS.
6b. WAITING item 6 (owner 12-06 "looks like shit, boring"): redesign home + silos + internal links. Home shows EVERY layer as a card with a short real loop recorded from our globe (like Argos), grouped by category; hubs link down, pages link up/sideways. Gemini judges shots, fresh critic PASS.
7. WAITING gap hunt: World Monitor features (packet world-monitor-features.md): debate A/B/C/D first; features via original sources, AGPL code never copied; sensitive layers (conflict, sirens, military) decided in debate, not dropped silently.
8. OWNER go-live: re-enable deploy, crawl live pages, fresh ChatGPT GO, owner "go live", Search Console + Bing (owner), 301 godseyeview.ca -> godsatlas.com, retire old names after 7 green days (OLD_MAP_HOST='').
9. WAITING go-live: road/corridor then city page upgrades, brand pages (guide-gate), camera pictures where licensed, Singapore+NZ cameras, per-camera uptime pages, coverage page; Argos re-check 2027-01-06.
10. WAITING: Estonia feed timeout; licence expiry 2027-05-21.

## Facts to keep
- Server (Hetzner) live since 12-06: server-needing layers (ships, AIS key in secrets) are in scope.
- Gemini 12-06 (unverified): Argos's 222,324 mixes road cams with tourist/beach/port/ski webcams; US road universe ~46,100. Match Argos on road agencies, beat it on layers. Biggest new road sources: FL511 ~5,000, MN 1,932, Ontario ~1,700, CO 1,145, NE 1,056, FAA WeatherCams 994 sites.

## 1. OWNER ONLY
- Say "deploy" and later "go live" (after ChatGPT GO). Sweden Trafikverket login. iPhone map test; 5 people find a named camera in 20 s.
- Social accounts (post nothing before go-live). Keys: gh secret set NAME --repo MwooVancity/live-camera-map.
- About page: name the operator?

## 2. PARKED
- Satellite imagery debug; guides (0 of 5 pass); uses film; Spanish; border/ferry/hazard pages; ads; area search + military bases (paid Overpass); bikeshare fixed feed list (open-proxy risk); Ahrefs city volumes.

## 9. DEBATE LOG (older rows: archive)
(rows: docs/archive/plan-2026-12-06-before-streamline.md)
