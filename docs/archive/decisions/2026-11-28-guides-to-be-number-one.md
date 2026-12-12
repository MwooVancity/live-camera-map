# Guides to be #1 among GEV clones (2026-11-28)

Packet: docs/chatgpt-prompts/2026-11-28-guides-to-be-number-one.md. ChatGPT temporary chat 6b0b5bf0 read to its final verdict. Gemini: blocked ("Limit reached, resets 5:01 PM"; Deep Research not reachable), so ChatGPT only. No follow-up round: the GAP CHECK items need measurements (load trace, health-check audit, search volume), not facts already in the repo.

## Owner premise check
- photocraft.im guides (crop, remove-background, troubleshooting, shortcuts): VERIFIED(curl 2026-11-28) zero screenshots; only img tags are the logo. Long text pages.
- photocraft.ca guides: VERIFIED(curl) 0-2 images each (troubleshooting 0, remove-background 2 example photos); 24 sitemap URLs.
- "photocraft.im is #1 because of guides": UNKNOWN. No traffic or ranking data for any Photocraft site. Guess only.
- So "tons of screenshots" is not what Photocraft does. The lesson kept: a well-organised library of practical guides. Not kept: screenshot count as a goal.

## Ranked build list (ChatGPT ranking, Claude agrees; merges with docs/archive/decisions/2026-11-28-guides-plan.md, which stays the master list)
0. (Before guides) Cut time to usable globe on /map/ (~20 s vs godseyeview.space ~8 s). Beats Argos by: no wait, no sign-in. Measure: HTML shown, globe visible, globe interactive, cameras clickable.
1. Find traffic cameras near you or along your route. Beats Argos by: free, no cap, road search in driving order with last-checked status. Screenshots (3): search box with "Seattle"/"I-5", results list, camera card with link-out.
2. Why is a traffic camera black, frozen or showing an old picture? Beats Argos by: our own health-check states and nearest working alternative. Screenshots (2): status words on a camera, the alternative-camera block.
3. How to check road conditions before driving with traffic cameras. Beats Argos by: cameras + road weather + official agency report on one road page, with what a camera cannot prove. Screenshots (3): road page, status, worked example.
4. Check snow on a mountain pass (fold into existing chain-control guide where Caltrans; new only if 3+ pass cameras per pass). Beats Argos by: pass cameras listed in driving order with health. Screenshots (3).
5. How to use the God's Eye View map on our site (open, move, layers, cameras). Beats Argos by: free 3D globe with cameras, no account (GodsViewAI puts cameras behind Plus). Screenshots (4): first view, navigation, layer panel, camera click. Only after item 0.
Later, only with evidence: read status/"last checked" (exists, add 2 screenshots), border cameras (check real coverage first), map layers explained (only working layers), phone use (real phone screenshots), share a view (test share links first).

## Screenshot rule (both agree)
Screenshots as evidence, not decoration: only our own UI, never a camera picture unless its source is `allowed`; cropped, captioned, real alt text, compressed, phone-readable, retaken when the UI changes. No Google rule says more screenshots rank better: VERIFIED(ChatGPT cites Google Image SEO + helpful-content docs; neither states a screenshot ranking boost).

## Do NOT build
Ten screenshots per guide (no evidence it helps); generic "how to use GEV" beginner clones; one guide per map layer; per-city tutorials (mass pages); guides for flights, ships, radar (no server); "road is safe" claims; "better than every clone" comparison without dated tests; share-view guide before share links are tested; per-country articles.

## Disagreements
- ChatGPT vs owner: do not become "the tutorial site for a GitHub repo"; become the best free traffic-camera product, GEV is one tool. Claude agrees.
- ChatGPT vs Claude: ChatGPT puts the speed fix (C) BEFORE new guides; Claude had B first. Claude now agrees: a guide that sends people into a 20 s load undercuts itself.
- Gemini: no answer (usage limit). Disagreements unknown.

## Claims checked
- Core Web Vitals good thresholds LCP 2.5 s, INP 200 ms, CLS 0.1: VERIFIED(web.dev/articles/defining-core-web-vitals-thresholds, updated 2025-05-07).
- "GodsViewAI is not entirely paywalled, has a free map tier": VERIFIED but not a correction: our packet said cameras are paywalled; teardown says Free $0 = 2D map, 30 min per visit, ads; cameras Plus. ChatGPT misread our line as "whole site paywalled".
- Search demand for every topic: UNKNOWN (ChatGPT marks all 10 unverified; no Keyword Planner).
- Health-check accuracy: UNKNOWN (needs a manual sample audit across 31 sources).
- No wrong factual claims found beyond the misread above.

## Full guide library (round 2, 2026-11-28)
Owner: "ok. ask it for the library of helpful guides too". Same standalone packet (round-1 facts + addendum, see packet file) sent to ChatGPT (new temporary chat 6b0b6079; round-1 chat was closed) and Gemini (plain chat bebc19a4; limit had reset; Deep Research not offered in its tools menu). Both replies read to the last line (ChatGPT in two reads: page text cut at 50k, the rest read after trimming the part already read).
ChatGPT listed 103 candidates (A 10, B 10, C 10, D 11, E 5, F 18, G 25, H 8, I 6), "candidates, not a recommendation to publish every entry". Gemini listed 17 (a 3, b 2, c 2, d 2, e 0, f 3, g 4, h 2, i 1). Claude's merged library: 26 guides; the existing 9 excluded.

### Merged library (Claude), by group
- A Finding (4): cameras near you (manual search, no GPS claim); along a highway/route in driving order; find a working camera + nearest alternative; cameras on the 3D globe.
- B Reading/broken (4): black screen; frozen/old picture (only what our checker detects); still picture vs video by agency (only agencies checked); dark at night/fog/incident shutoff (shutoff per agency UNVERIFIED).
- C Trip/road (4): pre-drive check (cameras + closures + weather, Caltrans first); several cameras along a corridor; is the road really closed (camera vs official report); overnight lane closures + nearest camera.
- D Weather/passes (3): mountain-pass snow and ice (DriveBC, WSDOT, ODOT, Caltrans, Vegvesen, Iceland); California winter storm (extend the existing chain guide, not a copy); wildfire/smoke/wind layers with cameras.
- E Borders (0 now): no border wait-time source. One limitations guide only after counting cameras near crossings.
- F Map how-to (4): use the 3D globe (loading, controls, what works without a server; after the speed fix); layers on/off and what each is (working layers only); earthquakes/EONET/GDACS + nearby cameras; official cameras vs KartaView street photos.
- G Agency/region (4 hubs, not 25 pages): US state DOTs (Georgia, Iowa, WSDOT, ODOT, TxDOT); Canada outside BC; UK + Europe (TfL, Vegvesen, Digitraffic, Iceland, Madrid, Tallinn); East Asia traffic vs river cameras (Taiwan THB/WRA, Hong Kong, MLIT).
- H Safety/legal (2): check before driving, never behind the wheel (official rules per place); can I reuse/embed camera pictures (link-out, credit, sources.json).
- I Privacy (1, maybe 2): can traffic cameras read your plate or face (per-agency statements only); what our site stores (needs analytics/log audit first).

### Top 10 build order (Claude, after the /map/ speed fix)
1. Find a working camera along your route. Beats Argos by: free, no cap, health badge and fallback on every result.
2. Find traffic cameras near you (city pages, manual search).
3. Why is a camera black or frozen? (status words, last checked, alternative).
4. Pre-drive highway check: cameras + closures + road weather.
5. Mountain-pass snow and ice with cameras (BC, WA, OR, CA, Norway, Iceland).
6. Use the God's Eye View 3D globe: what works without a server.
7. Find cameras on the 3D globe.
8. Is the road really closed? Camera vs official report.
9. Traffic vs river cameras in East Asia.
10. Can traffic cameras identify you?

### Do not build
31 per-agency or 15 per-country pages (thin; group small sources); per-city or per-road guide copies (pages exist); camera-count articles; "best cameras/sites" rankings; "watch every camera live"; refresh rate for every agency (no data); border wait times (no data); flights/ships/radar guides (no server); voice assistant, history footage, API, download/record/embed guides; "road is safe / ice-free / open" promises; plate/face identification how-tos; spy clickbait; red-light/speed camera guides (wrong cameras); one giant every-layer article; "what is a traffic camera"; trivia, news, "10 ways".

### Disagreements
- Count: ChatGPT 103, Gemini 17, Claude 26. ChatGPT splits one task into many URLs (near you / by city / on a road / by country): the duplication our rules ban.
- Map guide: Gemini ranks it #1 to stop bounces; ChatGPT ranks it 10 and wants the speed fix first. Claude: speed fix first, then the guide at #6.
- Agency guides: ChatGPT 25 single pages built slowly; Gemini 4 regional hubs. Claude takes the hubs.
- Borders: ChatGPT 5 conditional; Gemini none. Claude: none now.
- Gemini says lift noindex on the 9 guides + top 5 and read Search Console. Owner-only call; not done.

### Claims checked
- godseyeview.space has a how-to guide "22 Layers, Keyboard Controls & Voice": VERIFIED(curl; 0 images, ~1,680 words; 4 guides under /guides/). Generic GEV controls are already written by a clone; ours must cover our build.
- Gemini "godseyeview.space is a hosted bilawalsidhu fork": UNVERIFIED, contradicts our teardown (app brands itself "SENTINEL EYE", Next.js UI). Treated as wrong.
- Gemini "90% of Argos cameras are static", "200k+ cameras, paid globe": UNVERIFIED (Claude may not browse Argos). Not used.
- ChatGPT "Argos already has country pages explaining still images, frozen, night, coverage": UNKNOWN (cannot open Argos).
- Gemini "agencies cut feeds during major crashes": UNKNOWN per agency; state only with a quoted agency page.
- Gemini "exit/milepost camera search": UNKNOWN; roads.mjs uses mileposts for ordering, no milepost search box confirmed.
- No border wait-time source among the 31: VERIFIED(status-counts source list).
- Existing 9 guides (site/src/lib/pages.mjs GUIDES): VERIFIED; the top 10 repeats none (the black/frozen guide links to camera-link-is-dead and how-to-read-last-checked-status, not a copy).
- Transport Canada, Alberta 511, FHWA privacy citations (ChatGPT): NOT MATERIAL now; check when writing H/I guides.
