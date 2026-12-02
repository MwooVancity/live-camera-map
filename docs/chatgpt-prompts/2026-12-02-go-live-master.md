# MASTER GO-LIVE REVIEW: godseyeview.ca (round 2 of the fresh-eyes review)

## 0. HOW TO WORK (read first)
You are a hostile senior reviewer: SEO lead, UX designer, accessibility auditor, product owner of a competing site, and a lawyer, all at once. Nothing is too small: a wrong word, a 1 px misalignment, a dead link, a stale number, a confusing label, a missing alt text. Do not be polite; do not agree to agree. The owner and Claude (the AI that built this) both must say GO; you are the check on Claude.
- Open every attachment before answering: 1-code-data-ops-tests.zip, 2-launch-build-html.zip, and every screenshot (phone and desktop, taken today from the live site).
- Open the live site yourself where you can: https://godseyeview.ca (pages say noindex today; that is expected) and the map https://worldtrafficcameras-map.pages.dev . Open the upstream project https://github.com/bilawalsidhu/gods-eye-view (we pin commit adced13, 2026-11-28; ops/upstream-base.txt) and compare.
- Open the rivals yourself: https://godsviewai.com (a city page, e.g. /live-cameras/los-angeles), https://godseyeview.space, https://quickmap.dot.ca.gov, https://511ga.org/cctv, https://wsdot.com/travel/real-time/map . Do not open argosatlas.com (its robots.txt blocks AI agents); say what you know and mark it unverified.
- "Could not verify" beats a guess. Cite a file path, URL or screenshot name for every claim.
- Restate in 3 lines what you think the owner really wants.

## 1. OWNER SAID (verbatim, typos kept)
> "I'm scared. Ask ChatGPT if we should go live. I hate the thought of going live right now. I don't know why. There's so many things missing, I think. Just ask it. Tell it to look at it with fresh eyes and fresh brain. And give it as many zip files and folders as it needs to get a better idea of a project."
> "Don't miss anything giving it to ChatGPT, man."
> "Yeah, that's it. Keep going. I need ChatGPT and you to both agree to go live. Master prompted. With no edger, with nothing missed. Edge cases first. Go ahead and debate. I need everything nitpicked down to every last byte. Visually, user first, helpfulness first, gaps against our competitors, silo structure, website design, screenshotted and actually real user interface, you using the shit, GitHub repo versus our site. I need you to be extremely Nazi. So does ChatGPT. Nothing is too small. Literally nothing missed. Improve this prompt."

## 2. WHAT THE SITE IS
Free directory of official traffic camera links (24,562 cameras incl. 1,184 river cameras, 15 countries, 31 public agency sources) plus a 3D globe at /map/ built from the open-source God's Eye View project (MIT; we are independent, not the official project; owner kept the name and accepts the trademark risk). Link-out only: no camera pictures shown (no agency has given us picture permission). Readers: drivers checking a road, city or mountain pass before leaving. Money later from display ads. Solo non-coder owner, no budget, no server, static site (Astro) on Cloudflare Pages, data refreshed by GitHub Actions.

## 3. WHAT "GO LIVE" MEANS
One repository variable (LAUNCH=live): robots.txt goes Disallow to Allow; the 154 pages that pass the quality gate lose noindex; sitemap submitted to Search Console. Rollback (your round-1 correction, accepted): keep crawling allowed, re-add noindex; never Disallow first.

## 4. ROUND 1 AND WHAT CHANGED
Round 1 (same chat) said NO-GO, mostly because my first zip was wrong: pages built without the link-check file and map settings ("not checked", "map not deployed", "/status/ never ran") and without data/, ops/, tests, workflows. Live checks today (curl): /status/ shows 17,978 reachable, 210 stale, 1,008 unavailable, 5,363 unknown; /map/ embeds the globe; live robots Disallow, every page noindex. Count is 24,562 everywhere (my 24,559 was stale).
Fixed from your list: city gate: no link-check file or never-checked city = noindex (site/src/lib/pages.mjs cityQuality; site/tests/gate.test.mjs); sitemap 156 to 154.
Known not done (plan.md): guides 0 of 5 passed review; no real-iPhone test; no 5-person test; full-screen map opens on a jargon panel (that panel is the upstream engine, which we may not edit: CLAUDE.md "gev/ is immutable"); Texas/Delaware per-camera links unavailable (those 6 cities noindex); no Search Console data yet; no planes or ships on the globe (needs a paid server; owner: no spending).

## 5. CONSTRAINTS (verbatim, do not recommend breaking them; if one is wrong, argue it once)
- "Link-out only. No image embed, proxy or cache unless sources.json permission is allowed."
- "No database, backend server for the site, or mass page generation."
- "gev/ is immutable."
- "Nothing exists to satisfy a count, census or ranking trick (no padding, no forced internal links)."
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review."
- "Noindex stays until a fresh ChatGPT says GO and Mike says go live in chat."
- No paid services.

## 6. REVIEW EVERY ONE OF THESE (one table row each: finding, evidence, severity BLOCKER / FIX-WEEK-1 / NICE, smallest fix)
1. Edge cases FIRST: what breaks at launch (feed outage, health check fails, Cloudflare limits, a source changes its URLs, a takedown request, a sudden traffic spike, a camera link opens a dead page, stale closures shown as current, someone uses it while driving).
2. User first, using it as a real driver: on phone and desktop, find "is I-80 open at Donner", "Seattle traffic cameras", "cameras near me". Count taps, read every label, say where you got lost.
3. Helpfulness and information gain vs each rival: table, rows = what a driver needs, columns = us / godsviewai / godseyeview.space / Caltrans QuickMap / 511GA / WSDOT. Mark where we lose.
4. Silo structure and internal links: world > country > region > city, roads, passes, layers, guides; orphan pages; breadcrumbs; links that exist only for SEO; duplicate or near-duplicate pages (sample at least 10 city pages and diff their text).
5. Technical SEO in the launch build: titles, descriptions, canonicals, hreflang (if any), structured data validity, sitemap vs noindex agreement, robots, 404 page, redirects, trailing slashes, page weight, Core Web Vitals risk on phones.
6. Design and looks from the screenshots: contrast (WCAG AA), tap target size, font size on phone, spacing, alignment, what looks broken or cheap, first screen of every page type.
7. Trust: about page, sources and licences (data/source-permissions.json), dates on every number, "independent, not official" wording, privacy page, contact route.
8. Upstream GitHub project vs our site: what the upstream does that we lost, what we add, anything that looks copied without credit, licence notice.
9. Legal and safety: trademark, agency terms per source, driving warning, accessibility.
10. Anything else. Nothing is too small.

## 7. WHAT I WANT BACK
1. Verdict line first: GO / GO WITH THESE BLOCKERS FIXED / NO-GO.
2. Edge-cases table.
3. Findings table (section 6), worst first. No word limit; be complete.
4. BLOCKER list only, numbered, each with a test I can run to prove it fixed.
5. Where you disagree with round 1 or with me, say so.

## 8. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## 9. ATTACHMENTS AND WHICH VERSION IS WHICH
- This file (the prompt).
- 1-code-data-ops-tests.zip: every tracked file in plan.md, CLAUDE.md, .env.example, package.json, data/ (registry, sources, source-permissions.json, owner-approvals.json, and the real live data/health/health.json), ops/, tests/, site/src, site/tests, .github/workflows (production.yml = how the deployed build is made), .githooks, docs/chatgpt-prompts, ops/upstream-base.txt. Not included: the pinned upstream engine folder (read it on GitHub).
- 2-launch-build-html.zip: the full 180-page site built exactly as production would at launch (LAUNCH=live, PUBLIC_NOINDEX=0, real health file, map URL set). Includes today's not-yet-deployed changes (city gate, conditions folded above the camera list).
- 3-screenshots.zip plus the images in this message: the LIVE site today (older deploy, commit 85f4418). Desktop 1366 wide, phone 390x844 emulated (Chrome DevTools, not a real phone). So the live Los Angeles page differs from the launch build: compare both.

## 10. WHAT CLAUDE ALREADY FOUND (attack these too; add what I missed)
1. Desktop: the floating search box at the bottom covers page text (desktop-2-la, desktop-3-donner, desktop-4-i80: it hides "Source and times" and the radar label).
2. Map: after 8 s still "Restoring shared view" (desktop-5b); after 14 s the globe shows but the faded "GOD'S EYE VIEW / Restoring shared view" splash text is still drawn over it (desktop-5). The splash comes from the upstream engine (immutable).
3. Phone map: globe cut off at the bottom, empty star field above (phone-4-map).
4. Phone Los Angeles (live): no camera link on the first screen; road chips and closures first (phone-2-la). The launch build folds conditions; check whether that fixes it.
5. Home: "23,375 traffic cameras" stat beside "24,562 cameras" elsewhere (traffic vs traffic+river); confusing?
6. Home phone: the stats row sits on top of the globe image (phone-1-home).

# ROUND 2 REPLY (read whole, 32,804 chars, 2026-12-02): GO WITH SPECIFIC BLOCKERS FIXED
Blockers: (1) roll the Cloudflare token pasted in chat earlier; (2) contact@ forwarding tested; (3) Mike reads and decides Iowa DOT and Hong Kong (DATA.GOV.HK) indemnity clauses, or those sources go off; (4) registry and health IDs match (67 missing, 64 extra in the zip).
Week 1: driving warning on /map/; desktop dock covers text; map splash text stays; phone map cropped; PAGES.md says 71; /map/ meta description too long; privacy lastmod 11-24 vs checked 11-27; HSTS at the Cloudflare zone; KML size guard.
- VERIFIED: blockers 1-3 are owner-only lines in plan.md; the data/go-live.json gate (ops/harness/deploy-noindex.mjs needs owner words, a packet whose last VERDICT line is GO); godsviewai LA page is public (my "sign-in wall" was wrong); 67/64 ID mismatch between the git registry and the live health file.
- WRONG (blocker 4): live is self-consistent (home, /status/, /sources/ all 24,559; status sums 24,559). production.yml refreshes the registry, then runs the health check on it. The mismatch came from my zip mixing the git registry (11-29) with the live health file. My own "24,562 everywhere" was wrong for live too.
MISSING: real-iPhone test; GitHub Actions logs; trademark search (CIPO/USPTO); Search Console access.
