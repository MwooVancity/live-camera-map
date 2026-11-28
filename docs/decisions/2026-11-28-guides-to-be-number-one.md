# Guides to be #1 among GEV clones (2026-11-28)

Packet: docs/chatgpt-prompts/2026-11-28-guides-to-be-number-one.md. ChatGPT temporary chat 6b0b5bf0 read to its final verdict. Gemini: blocked ("Limit reached, resets 5:01 PM"; Deep Research not reachable), so ChatGPT only. No follow-up round: the GAP CHECK items need measurements (load trace, health-check audit, search volume), not facts already in the repo.

## Owner premise check
- photocraft.im guides (crop, remove-background, troubleshooting, shortcuts): VERIFIED(curl 2026-11-28) zero screenshots; only img tags are the logo. Long text pages.
- photocraft.ca guides: VERIFIED(curl) 0-2 images each (troubleshooting 0, remove-background 2 example photos); 24 sitemap URLs.
- "photocraft.im is #1 because of guides": UNKNOWN. No traffic or ranking data for any Photocraft site. Guess only.
- So "tons of screenshots" is not what Photocraft does. The lesson kept: a well-organised library of practical guides. Not kept: screenshot count as a goal.

## Ranked build list (ChatGPT ranking, Claude agrees; merges with docs/decisions/2026-11-28-guides-plan.md, which stays the master list)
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
