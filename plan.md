# Plan: God's Atlas (godsatlas.com)

Host the engine. Check: side-by-side with the local engine (`node ops/reports/side-by-side.mjs`). Rules: CLAUDE.md. History: git.

## Next
1. OWNER before 2026-12-24: turn on GitHub two-factor (github.com/settings/security) or the account is restricted.
2. OWNER say yes or no: a privacy link on the map.
3. OWNER paste the "Gods Atlas" Mapillary token into GitHub secret MAPILLARY_CLIENT_TOKEN, or leave street photos on KartaView.
4. OWNER real phone test, then say "go live" (ChatGPT 12-21: GO if the phone test passes, docs/chatgpt-prompts/2026-12-22-go-live-2.md; noindex until then).

## Facts to keep
- Before any ads: switch off the non-commercial sources (data/owner-approvals.json, data/source-permissions.json); Open Waters is ad-free only.
- Guards behind the rules: ops/harness/hard-rules.json.
- 12-22 practice update (run 50940488778): builds and starts. Upstream is 461 commits ahead; it adds src/data/local_data/egm96 with no licence row, so the licence and test alarms turn red when it lands. Add the row (quote its README) then.
- 12-21 picture check of a1ac280a (run 50939410985, all 78; then local retakes of 13 layers). Unexplained: desktop rocket rings; Hong Kong cameras 1012 vs 411.
- 12-21 click-through test deleted (untrusted). Retakes: no defect found on our side; directions and recent imagery never exercised. ChatGPT packet: docs/chatgpt-prompts/2026-12-21-side-by-side-method.md.
- 12-21 Open Waters: said yes to the link, told them the Ships page is gone, asked them to check our usage. Waiting for reply.
- 12-21 owner: side-by-side is judged once per engine version (the workflow still takes pictures after each deploy). Judge again only after an engine update or a fix to a named layer.
- ChatGPT's NO-GO points: licensing (Caltrans pins without a licence sentence stay by owner decision 11-24); privacy page says its outside-host list is not complete (full per-layer visit not run: harness rate guard); its camera/layer count mismatch is false (live Sources says 14 networks, home redirects). noindex read on live 12-21.
- 12-21 every-layer run (qa-bug-hunt/every-layer.txt). ENGINE FAULTS, no workaround (rule 6): rocket Replay label widens the phone page (engine CSS, .mission-replay-overlay-callout); "Ask the map" chat cannot connect without a key (hiding its rows broke keyboard use). Air quality was not broken: a tapped station is listed in its layer card.
- 12-22 one fresh phone visit, not yet compared with the local engine: flights said "Updated 4 h ago", military 502, a LOAD FAILED badge, satellites degraded, Tools/Authoring panels draw over the layer list.
- 12-22 owner got stuck on his phone in the map's search box (keyboard hides Layers). Engine UX, no workaround. Side-by-side never compared every button: only one picture per layer.
- 12-22 owner: godsatlas.com "/" lists every layer (site/src/lib/home.mjs). A link needs lat, lon and the full view settings or the engine ignores it. gev-update starts site.yml; the daily production run ships new layers.
