# Packet 2026-12-10: go-live review (GO / NO-GO) for God's Atlas

## 0. FIRST
Restate in 3 lines what you think I am asking and the outcome I want. If the question is ambiguous or conflicts with a constraint below, say so.

## 1. OWNER SAID (verbatim)
> 2026-12-10: "I don't want anything missed in Plan MD. Build all the shit. I want to wake up in 8 hours with the final decision from you and ChatGPT that you have done everything that you can and there's nothing left to do except go live. No fucking around."
> 2026-12-10: "I'm worried we have so many things still missing and important in this situation that you know of but haven't brought up or assessed yet"
> 2026-12-10: "We're not spending any more money."

## 2. GOAL
godsatlas.com: free live-world atlas. Every data layer is a switch on a glowing 3D globe with time-stamped cards, plus about 25,800 official road cameras. Static Astro site on Cloudflare Pages (free plan), data importers on GitHub Actions every 3 h (public repo, free minutes), a small Hetzner server (1 vCPU, 1.9 GB RAM, already paid) runs the open-source map engine and a monthly OpenStreetMap filter. Solo non-coder owner. Goal: maximum helpful, licensed, truthful pages that earn money later inside Google's rules. Today the site is live but noindex,nofollow; going live = remove noindex, submit sitemap, Search Console.

## 3. SITUATION (facts, each checked this session)
- Live (curl, 2026-12-10): pages answer 200 with noindex; cameras live e.g. Arizona 678, Utah 2,091, Ohio 1,126, Alaska 658; layers NO2, sea ice, GBIF, ports, snow depth, nuclear plants live.
- Built today, deploy pending: mountains (87,573 peaks, Wikidata CC0), viewpoints (90,281, OpenStreetMap via our own planet filter), parks (87,535, Wikidata). Each with its own page. Layer pages: 64 defined, about 46 built from data.
- Tests: 677 repo tests + 13 privacy/nofollow + 16 health pass, 0 fail (local). Recent GitHub runs green.
- Licences: 384 source rows, 362 enabled; each row quotes its terms; paid, non-commercial or unknown = OFF (test enforced). ODbL layers (7) now offered as data downloads at /data/odbl/ under ODbL. A ChatGPT licence audit on 12-08 marked 69 sources "unverified"; not all re-checked since.
- Camera pictures load straight from the agency (hotlinked) only where the source's licence row allows picture display with a quote and an owner approval; otherwise link only. Lazy loading enforced by test.
- Scale: visitors read static files on Cloudflare; API calls do not grow with visitors (test-enforced allowlist: only Wikipedia and data.police.uk are called from a visitor's browser). Biggest file 18.9 MB (limit 25 MiB per file, 20,000 files; we have 432).
- Incident 2026-12-09: the agent got the owner's home IP permanently banned from the public Overpass server by bulk queries. Now: hook blocks public Overpass and looped downloads without a stated limit; importers stop on the first 429/403.
- Deploy takes about 40 min; speed fix pushed (expected about 30), not yet measured.
- Analytics: Google Analytics on every page, named on the privacy page. No ads, no revenue mechanism yet. No Search Console yet.
- Owner-only open items: account sign-ups for UK bus data (BODS), Network Rail, Swiss transport, ECMWF, Estonia, TDX, 511NY keys, Fuel UK, UCDP token, Sweden; email FAA for WeatherCams permission; agency replies pending; the go-live word.
- Tracker of further ideas: 92 rows still "candidate" (not built). 8 have an allowed licence (FAA WeatherCams needs FAA permission; plate-reader camera map is privacy-sensitive; Ontario 511, EV chargers US/Canada, Germany fuel, NSW/Victoria transit, Ember, EIA, cell towers need keys; population hexagons, Natural Earth base, demographics, ECMWF temperature fields need none). The other 84 have unknown licences (more US/Canada 511 camera feeds, tourist webcams, volcano webcams, sea data, transit feeds, etc.).

## 4. CONSTRAINTS (verbatim from our rules)
- "Licences: every source has a row in data/source-permissions.json quoting its terms; paid, non-commercial, no-reuse or unknown = OFF."
- "Noindex until a fresh ChatGPT GO and Mike says 'go live' in chat."
- "Never promise 'free forever'." "Say 'answered our check at [time]', never 'live' from HTTP alone."
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review."
- Owner: no new spending.

## 5. MY QUESTION
Is there anything that must be done BEFORE removing noindex, as opposed to things that can be built after launch? My view: the 92 candidate rows are growth work, not launch blockers; launch blockers would be legal/licence risk, broken pages, misleading claims, Google-penalty risk, or cost blow-ups. My recommendation: GO after (a) the next deploy shows the new layers and the speed fix, (b) the 69 "unverified" licences are re-checked or switched OFF, (c) Search Console is set up on day 1. Attack this.

## 6. WHAT I WANT BACK
1) A table: item | blocker before launch? (yes/no) | why | how to check | who (agent or owner).
2) Verdict: GO, GO-WITH-CONDITIONS (list them), or NO-GO.
3) Anything in my facts that looks wrong or risky for Google, licences or money. Say "could not verify" instead of guessing.

## 7. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## REPLY (ChatGPT temporary chat 2026-12-10, read in full) and checks
Verdict: NO-GO today; the 92 candidates are growth work, not blockers. Blockers it named: deploy and check the new layers and speed fix; every enabled source's commercial licence; camera picture permissions; ODbL downloads; an indexable-URL allowlist instead of removing noindex everywhere; sitemap/robots/canonical check; production smoke and phone test; Google Analytics consent behaviour; working contact/removal route; branding.
Checks:
- Branding "homepage says God's Eye View": WRONG (old Dec 6 snapshot). Live title read 2026-12-10: "Free Traffic Cameras, Radar and Live Flights | God's Atlas"; GEV only as "not affiliated with its makers".
- "69 unverified licences": my packet was wrong. They were 106 unbuilt tracker rows on 12-08, not enabled sources. Enabled sources need a quoted licence row (tests/licensing/*). NOT A BLOCKER.
- Indexable allowlist: PARTLY EXISTS. Camera/city pages under 3 cameras are noindex and out of the sitemap (isIndexable, tested). Layer pages are built only with 10+ rows. NOINDEX_ALL is a single switch in Base.astro.
- Camera picture permissions: VERIFIED by tests/licensing rule 2 (image allowed needs quote, url and owner approval).
- Google Analytics without consent: OPEN, owner decision (privacy page says it runs on every page with no pop-up; EU visitors normally need consent before analytics cookies).
- Deploy and speed fix: run 48474142067 started 04:43 UTC.
