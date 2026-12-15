# How should godsatlas.com stay automatically updated to the upstream engine repo? (12-15)

## Owner's exact words
"Yeah, updated now. How do we have a website that automatically updates per that GitHub repo? Debate with ChatGPT because I don't trust you."

## Facts (checked 12-15)
- Engine: github.com/bilawalsidhu/gods-eye-view (MIT, very active: 2,646 commits between 2026-11-28 and 2026-12-15). We never edit its files; we pin one commit in ops/upstream-base.txt and build/deploy that.
- Existing auto-updater (.github/workflows/gev-update.yml), daily: picks newest upstream commit at least 3 days old; runs (1) licence gate: holds if any DATA_SOURCES.md licence cell changed, code licence changed, new bundled data, restricted file moved, install script added; (2) builds as the deploy does; (3) tests (immutability, licensing, exclusion, static map); (4) headless browser smoke. All pass -> moves the pin; production (every 3 h) deploys it. Any failure -> keep old pin, only a warning; run turns red only if the pin is over 21 days old.
- Result: pin stuck at 2026-11-28 for 17 days; every run green. Last refusal (run 49481935246): terms=failure, build=failure.
  - terms: 8 licence cells changed. Diffs read: AISStream adds "Closed to new keys; ends 31 Dec 2026 UTC" (we use AISStream for ships); NASA GIBS adds query detail; Toyama tram reformatted quote; MBTA, RTD x2, Adelaide, Montpellier: wording changes not yet read in full.
  - build: our build-time patch (ops/deploy/gev-static.vite.config.mjs PHOTO_PATCHES: string-replace inside engine src/ui/views/panels/EntityCard.vue to show a photo hero on cards) failed: "engine EntityCard.vue changed shape".
- Upstream added GEV_TRUSTED_PROXY_IPS (changelog 1013) which would fix 3 of our layers (news, air quality, Street level) that are blocked behind our nginx+Cloudflare; we need that update.
- Constraints: solo non-coder owner; free CI only (GitHub Actions); launch 2026-12-19; never auto-accept new licence terms; never edit engine files; one Hetzner server, Cloudflare in front.

## Options
A. Keep current design, but: alert loudly after 3 days stuck (not 21); auto-accept licence cells whose change is wording-only (machine diff) and hold real term changes for a human; replace the EntityCard string patch with no patch (use the engine card as is).
B. Track upstream main directly (no age delay, no gate), roll back if smoke fails.
C. Manual updates only, weekly, by Claude with owner sign-off.
D. Something else.
My pick: A, plus doing one manual pin move now (after reading each licence diff) so launch gets the proxy fix.

## Question
Which design keeps the site current with the least risk of a broken or unlicensed site, for one non-coder? Debate my pick: what is wrong with A? Is "wording-only" detection safe, or must every licence change be read by a human/AI? Is a 3-day age delay right for a repo moving ~150 commits/day? Should we drop all build-time patches of engine files?

## Answer format
1. Verdict. 2. What is wrong with my pick. 3. Ranked risks. 4. Exact guard list.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## ChatGPT answer 12-15 (temporary chat, read to the end)
Verdict: keep the auto-updater (modified A + staged promotion). Disagreed with me on: auto-accepting "wording-only" licence changes (REJECTED: any licence change = human approval; AI may summarise only). Agreed: drop EntityCard string patch (no replacement patch); alert at 3 days stuck, critical 7, escalate 14 (not 21); manual pin move now for the proxy fix after reviewing the 8 diffs; layer-specific tests (news, air, Street level return real data, not just 200); rollback drill; plain-words status report for owner.
Claims checked: TeleGeography CC BY-NC-SA bundled data: NOT MATERIAL, already excluded (tests/exclusion: telegeography deny line + session 3B regression test). Rollback drill: we have .github/workflows/rollback-drill.yml (not re-run this session). "3-day age is not proven safe": agreed, UNKNOWN until measured.
