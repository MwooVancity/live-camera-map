# Website design (2026-11-28)

Owner: "K debate with chatgpt in website design too look at github repo for screenshot ideas". Later: "Copying code images or logos is fine. ... we can copy anything and everything, unless it explicitly says so."
Packet: docs/chatgpt-prompts/2026-11-28-website-design.md. ChatGPT temporary chat 6b0b73c0 (round 1, read whole); temporary chat 6b0b745d (round 2 with round-1 summary, read whole; round 3 answer: "nothing new."). Pages were described in words; I reported attachments as disabled without trying them (they work). The chats were temporary but signed in to the owner account, not guest, and ChatGPT may have used account memory. Desktop only (1536x639); phone view UNVERIFIED.

## Owner decision needed (brand) - top
godseyeview.ai/brand/ (read 2026-11-28): "The license does not grant rights to the God's Eye View name or the eye logo. If you build on the code, please give your product its own name and logo, and don't present it as God's Eye View or as an official version of it. You may say truthfully that your project is based on, or compatible with, God's Eye View."
Correction of our own earlier note (plan.md section 9, four-way row): it quoted only "based on, or compatible with" and was read as permission for the name. It is not. Today's rename to "God's Eye View" / godseyeview.ca conflicts with the stated wish. Options: (1) own name + tagline "based on God's Eye View" (recommended, no ask needed of anyone); (2) keep the name after written OK from info@halfpixel.ai (owner sends; Claude sends no emails). Not legal advice. All design work below is name-neutral and goes ahead.

## Copy rule after the owner update
- MAY copy: GEV code and CSS (MIT; keep the MIT notice with copied files). Useful: tokens and component styles in gev/src/ui/styles/*.css (action-button.css, panel borders, focus/hover states, mono tokens `--font-mono`/`--font-sans`).
- MAY NOT (they explicitly say so, the owner's own exception): GEV README media (gev/README.md:698 "they aren't licensed for standalone reuse"; docs/media/README.md) and the name/eye logo (brand page above). Argos and other unlicensed sites: ideas only.

## Ranked build list (in order)
1. Correctness: hide road-weather readings until converted and labelled (live HTML prints "air temperature 154*, visibility 480208*", no unit: VERIFIED curl); reconcile home counts (23,190 + 1,184 = 24,374 vs 24,382 records: VERIFIED); status words "link reachable", never "working". Beats Argos by: no contradictory counts (their London 845/776/2,143).
2. /guides/ hub page (now 404; header GUIDES points at one guide: VERIFIED in Chrome), grouped by task. Beats Argos by: task-first library, no templated prose.
3. Footer: one line + link to the existing /sources/ (200) instead of the 31-credit wall; 404 page gets search + top links. Beats Argos by: every source, licence and permission on one page.
4. Home: search box first and largest, then compact mono readouts (links / sources / countries / last check), quick city + highway entries, countries sorted, river cameras split. Beats Argos by: answer in one search, no sign-in.
5. Road pages: compact rows (one status chip, not the full sentence x802), direction + status filters as an enhancement over the crawlable list, groups by region, weather/alerts/fires as separate panels. Beats Argos by: cameras in estimated driving order with per-camera last-checked status.
6. City pages: static pre-rendered SVG of camera dots above the fold (no MapLibre/tiles on load), tap opens the interactive map; group links by road. Beats Argos by: coverage seen at a glance without a sign-in map.
7. /map/ full viewport: no page chrome, thin overlay bar (back to directory, search), attribution visible, failure fallback link to directory; measure shell / globe / first camera click times. Beats Argos by: free 3D globe with no account.
8. Brand wordmark/logo: only after the owner's brand decision.

## Take from GEV's look
Pure-dark panels with thin cyan borders; monospace only for data (counts, coordinates, timestamps, camera ids); translucent panels only over the map; full-screen globe; mobile pattern from GEV v0.3.0 (one bottom sheet at a time, attribution visible: VERIFIED gev/CHANGELOG.md:309). Our current tokens (Base.astro: #0a0a0f, #00d4ff, Inter + JetBrains Mono) are already close.

## Do NOT
Mono for body text; reticle/aperture splash; glow everywhere; tiny uppercase labels for everything; camera-wall layout (needs camera pictures); GEV logo or README media; a "best working cameras now" list (checker cannot see frozen pictures); interactive map on first load of directory pages; 30 thin guides for URL count.

## Checks (zero users, run before ship)
Counts reconcile; known city/road searches land right; filters return correct subsets; no unitless weather; no horizontal overflow at 360/390/430 px (real phone screenshots); mobile LCP before/after the SVG map; every header/footer link 200; MIT and source notices reachable.

## Disagreements
- ChatGPT round 1 made trademark a blocker for all design; Claude disagreed (only logo/wordmark waits). ChatGPT agreed in round 2.
- ChatGPT asked for five-person user tests and Search Console data; none exist (noindex, no users). Replaced with the zero-user checks above (ChatGPT agreed).
- ChatGPT asked for mockups before code; owner is a non-coder, so screenshots of a real preview build instead (agreed).
- Claude's "best working cameras now" list: dropped (ChatGPT right).

## Claims checked
- Brand page wording: VERIFIED (Chrome, godseyeview.ai/brand/).
- GEV README media not reusable: VERIFIED (gev/README.md:698).
- GEV v0.3.0 mobile bottom sheets: VERIFIED (gev/CHANGELOG.md:309).
- Count gap 8 records: VERIFIED (cameras.json 24,382).
- Weather values unitless: VERIFIED (curl /roads/i-5/).
- ChatGPT "create /sources/": wrong premise, page exists (HTTP 200).
- Core Web Vitals thresholds: VERIFIED earlier (web.dev); page experience is not a ranking shortcut: NOT MATERIAL.
- Inter and JetBrains Mono under SIL OFL: UNVERIFIED in repo (no licence file next to site/public/fonts); add the OFL notice when touching fonts.

## Corrections (later the same day)
- Owner keeps the name; the brand section above is closed.
- Weather "154*" is deliberate (the star note says the agency states no unit), so build item 1 "hide readings" is withdrawn.
- Superseded by docs/archive/decisions/2026-11-28-beautiful-design-seo-helpfulness.md where they differ.
