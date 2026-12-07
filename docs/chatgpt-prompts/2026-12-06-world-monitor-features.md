# World Monitor-style features on God's Atlas: how, for SEO and user help

Status: DRAFT. Send after the gap hunt is merged (plan.md 2h). Debate: Claude's position is in section 7; ChatGPT attacks it; Claude replies; final decision goes at the end of this file and in plan.md section 9.

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-06)
> "I mean, we could also incorporate a world monitor into our website too. Right? It's not a competitor. It seems like more features for us."
> "Make sure we have an actual plan for we'll monitor features. Don't just add shit in. Make that in a plan MD to actually plan how we're going to do that. By having ChatGPT and you debate what's the best way for SEO and user helpfulness."

## 2. GOAL AND WHO IT SERVES
godsatlas.com: a trusted, beautiful, free atlas of official live road cameras plus 20+ live world layers on a 3D globe. Win on user value, not volume or keyword tricks. The site earns only if Google sends visitors and they find it more useful than Argos Atlas (argosatlas.com: free with an account and a view limit; claims 222,324 cameras in 81 countries).

## 3. SITUATION (facts with sources)
- World Monitor: github.com/koala73/worldmonitor, 91,558 stars, licence AGPL-3.0, pushed 2026-12-06 (gh api, 2026-12-06). Description: "Open-source real-time global intelligence dashboard, REST API, and MCP server — live geopolitics, conflicts, shipping chokepoints, markets, and country risk."
- Its layers and original sources (fresh-Claude part 6 report, docs/chatgpt-prompts/2026-12-06-gap-v3-part6-claude.md line 15): news feeds, Telegram OSINT, live TV + webcam grid, UCDP conflict, GDELT protests, CDC/ECDC/WHO health, GDACS, NASA EONET, FIRMS, UNHCR/IOM/IDMC displacement, WPP population, travel advisories, OREF sirens. ACLED only when self-hosted.
- Our site: Astro static pages (Cloudflare Pages) + the globe at /map/ (built on the open-source God's Eye View, MIT) + a Hetzner server (live since 2026-12-06) for layers that need a key. No database. Home page has a 20-card layer grid; each layer has its own page (/layers/<slug>/).
- Licences already read: ACLED and Global Fishing Watch non-commercial (OFF); WHO outbreak news non-commercial (title + link + country pin at most); GDELT commercial allowed; GDACS probably CC BY 4.0 (to confirm); UCDP needs an emailed token, terms unknown.

## 4. CONSTRAINTS (verbatim from CLAUDE.md)
- "Licences: every source has a row in data/source-permissions.json quoting its terms; paid/non-commercial/no-reuse/permission-needed/unknown commercial use = OFF. Public is not licensed."
- "One search intent per page type: home = free cameras + all layers; country/region/city = local cameras; road/pass = that road; layer pages = that layer; /map/ = exploration. No near-duplicates."
- "Before building a page or block, one line 'Beats Argos by: ...' with a provable user advantage; else do not build it."
- "No database, site backend or mass page generation. Index curated pages only."
- "Motion only from real pictures/data, limited ..., with a pause." "First screen shows the product."
- AGPL code is never copied (owner-approved plan.md 2d).

## 5. WHAT I ALREADY DID
- Gap hunt v3 (6 parts) found ~100 candidate layers; World Monitor is the closest model for the news/conflict/health/displacement group.
- Decided: take features, not code; read the same original sources directly.

## 6. EXACT EVIDENCE
World Monitor docs read in full 2026-12-06 (docs/features.mdx 749 lines, docs/data-sources.mdx 658 lines; README 255 lines). Its features we lack, with the upstream it names:
- Travel: airport delays/ground stops (FAA ASWS); travel advisories + health notices (US State Dept, Australia, UK FCDO, CDC, ECDC, WHO); Canada 511 road events + emergency alerts; aircraft emergencies squawk 7500/7600/7700 (adsb.lol, ODbL).
- Earth: severe-weather alerts beyond US (ECCC, WMO SWIC); W. Pacific cyclones (HKO, JMA); reservoir levels (NASA ICESat-2, 50-70 day lag); climate anomalies (Open-Meteo ERA5: free tier non-commercial); NO2 (Sentinel-5P); day/night line (computed).
- World: conflicts (UCDP), protests/hotspots (GDELT), sanctions, displacement (UNHCR/IDMC/IOM), outbreaks (WHO/CDC), demographics (UN WPP CC BY 3.0 IGO, World Bank CC BY 4.0), radiation, nuclear facilities (IAEA), pipelines, critical minerals (USGS public domain, BGS attribution), ports/chokepoints (IMF PortWatch), internet outages (Cloudflare Radar: non-commercial per our part-5 check), GPS jamming (gpsjam.org on ADS-B Exchange data).
- Interface: shareable URL state, 1h-7d time filter, clustering, layer info cards, freshness/gaps tracker, NEW badges.
- Already blocked/excluded by our rules: undersea cables (TeleGeography), OREF sirens (needs residential proxy past a firewall), ACLED, airplanes.live/adsb.fi (non-commercial), SIPRI, finance/crypto/AI briefs (cost, not data).
Claude's first ranking for everyday users: airport delays, travel advisories, Canada 511 events, world weather warnings, day/night line, shareable links, time filter, freshness panel, Canada emergency alerts, cyclones W. Pacific, reservoir levels, GDACS/EONET split layers, squawk-7700 (careful wording), ships near ports (server live). Sensitive: conflict, sirens, military, jamming, nuclear. Owner wants "literally everything": the debate must say which sensitive ones can ship safely and how, not drop them silently.

## 7. MY QUESTION, OPTIONS AND MY RECOMMENDATION
How should World Monitor-style "world situation" features live on God's Atlas so they help users and earn search traffic without thin or duplicate pages?
- A. Globe layers only (no new pages). Cheap; no SEO gain.
- B. One hub page "/world-now/" (what is happening on Earth right now: disasters, quakes, conflict, outbreaks, advisories) + each feed as a globe layer + one layer page per feed with a unique table and history. 
- C. Country "situation" pages (/countries/<x>/now/) combining cameras + alerts + advisories. Big SEO surface, high thin-page risk.
- D. Full dashboard clone. Most work, overlaps World Monitor, AGPL temptation.
Claude recommends B now, C later only for countries with 3+ live feeds and real daily change, gated by Search Console demand. Attack this.
Also: which 5 features first by user value; what each page must show that World Monitor and Argos do not (Beats Argos by); how to keep sensitive feeds (conflict, sirens) accurate and non-sensational; freshness labels; what NOT to build.

## 8. WHAT I WANT BACK
Table: feature | page or layer | search intent served | Beats Argos/World Monitor by | licence status | build order. Then verdict on A-D with reasons, then risks. "Could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## DECISION (ChatGPT 2026-12-06, chat chatgpt.com/c/6b1602de-ee3c-83e8-a8b7-e0e5f5bee1b4, read in full; claims UNVERIFIED until checked)
- Modified B: A (globe layers) first; /world-now/ hub later, start noindex; NO page per feed ("one feed deserves one page" is the assumption most likely wrong; pages follow search intent). C (country "now" pages) deferred; D rejected.
- Differentiator = integration: warning area -> nearby official cameras -> camera link-check status -> source freshness. No-account beats Argos but not World Monitor; freshness labels alone are not unique.
- Build first: shareable URL state, source-health cards, clustering, freshness contract (published / valid / retrieved / last success; states current, aging, stale, unavailable, no active records, partial coverage).
- Licences (ChatGPT, verify): ECCC warnings commercial OK with attribution, content unaltered (Aug 2026 end-use licence); GDELT datasets commercial OK with attribution; Sentinel data open. OFF: HKO (written auth), WHO, Open-Meteo free API, IMF PortWatch (permission; NOTE we have it enabled from GEV library: re-check), UCDP (token), ECDC TESSy extracts, FAA ASWS and Alberta 511 republication unverified.
- Sensitive: squawk 7500/7600 no live public pins; 7700 only as "observed code"; GDELT protests = "reported mentions"; GPS jamming, nuclear, radiation OFF pending rights; OREF never.
- Argos already advertises GPS interference + squawk codes (no advantage copying them).
- Owner question: may we keep persistent JSON snapshots (files/object storage, no database) for history and a 1h-7d filter?
