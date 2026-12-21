# Packet: can we go live right now, and attack it (12-21 evening). Sent to ChatGPT in a guest, temporary chat.

## The owner's words (exact)
"Ask ChatGPT if we can go live right now, but I need another AI to thoroughly walk through every layer and try and pick faults with you on whether or not everything is good. Tell ChatGPT to test it like an engine." Earlier (12-18): "we are not going live until we are sure we have nothing left to do. That our site is literally like an engine" and "only I can say the site is now due index or live index."

## Goal
godsatlas.com hosts the open-source God's Eye View engine (github.com/bilawalsidhu/gods-eye-view, MIT) unchanged except for licence and rename steps, plus one short static page per layer. The site is hidden from search (noindex,nofollow). Decide: can the owner say "go live" (remove noindex) now? And try to refute my claims below.

## Facts (each read by me today, 12-21, with where)
1. 28 pages are public but hidden: home plus 27 layer pages at https://godsatlas.com/layers/<slug>/ (slugs: earthquakes active-fires wildfire-outlines wind rain-radar satellite-clouds lightning hurricanes flights ships trains buses-and-trams bike-share traffic-cameras satellites rocket-launches whales shipwrecks sea-marks ski-pistes news radio restricted-airspace military-bases data-centers dams street-photos). Each page has a poster, a "Show the live globe here" button (the engine loads only on a tap), what it shows, what it does not, and the source.
2. The map is the engine's own build served at https://live.godsatlas.com (our proxy allows only listed routes; default deny). Pinned engine commit c2f42cc0b9ae962f40697d13f87994a324975b75. Left out on purpose: three Nepal flood modules (non-commercial licence), Military Flights, 16 camera packs and 6 library sources (licences), Mapillary token (returned no images), news keys.
3. CI on main commit 05b8c1e2: tests, immutability, site all success (GitHub Actions, read 18:20 UTC). Map deploy run 50842133152: live gap check 38 of 41 layers on, 19 refused, 0 unexplained; visitor journey check RED on one line: shipwrecks banner "Wikidata unavailable; showing EMODnet only" (upstream outage, 16:15 UTC). Site deploy run 50850945964 success. Rollback drill run 50868289800: rolled back and forward, both confirmed.
4. Bike share was switched on 12-21: live GET /api/gbfs for the Lyft feed returned 200 with 748,956 bytes of Citi Bike stations; Bicing returned 403 (closed on purpose, no licence published). Visitor walk in real Chrome (software GL), desktop 1280 and phone 390 wide: 2,521 stations loaded, station card "Laight St & Hudson St, 72 bikes, 8 docks, 87 capacity".
5. A whole-repo bug hunt (12 parts, qa-bug-hunter) found 0 Critical, 1 High, about 15 Medium, many Low. I fixed about 20 of them (each checked by a fresh verifier agent). Still open and ours: small test gaps; two tests that turn red by design on 2027-05-21 and 2027-10-02 (licence review expiry, security.txt expiry).
6. The High finding, not fixed: some licence rows in data/source-permissions.json have a quote that says the feed publishes no licence (Bicing, other Spanish PBSC systems, Irish Rail "as is", NOAA nowCOAST "disclaimer", Acartia) yet the gate counts them as allowed. Bicing and the Spanish PBSC bikes are blocked at our proxy. Irish Rail trains and Carris buses work on the live map. Owner decision pending.
7. NOT done: no real Android phone, no iPhone, no real GPU (all my looks used software rendering); no three real people; Search Console and uptime monitor not signed in; the owner's own look on phone and desktop. The last ChatGPT review (12-21 morning) said GO-AFTER: hosting approved; indexing waits for real phone, real GPU, Search Console and the KartaView licence read (KartaView read since).
8. Engine behaviours I record but do not change (they match the local engine run): sea marks and ski pistes are picture tiles with no card, lightning is a faint 8 km grid, other layers auto-switch on with an incomplete Undo, some layers show engine error lines (news "Needs WORLDNEWSAPI_KEY", whales "DEGRADED iNaturalist HTTP 403", Military Flights "data source not configured"), place search can turn fire detections off, no wind altitude slider.

## Rules that bind this decision (verbatim from CLAUDE.md)
- "HARD RULE: host the engine as-is. No copy of its data, no importer, no layer, list, API or service worker of our own."
- "Noindex until a fresh ChatGPT GO and Mike says 'go live'."
- "HARD RULE (owner 12-20, USER FIRST): 'ready', 'done' or 'live' means a person did the visitor's JOB on the live site and it worked and looked right. A page that loads is not a layer that works."
- "HARD RULE (owner 12-21, ChatGPT literal-engine review): the engine's own code, docs and QA (gev/TESTING.md) are the authority for engine behaviour... Visitor evidence comes from the browser, not from Claude... A missing, unsupported or incomplete check is never a pass... final sign-off is a real GPU and, for phones, a real Android and iPhone."

## What I need you to do
BE A HUMAN VISITOR. Use a real browser if you have one (browsing, agent or computer-use mode): open the pages, tap "Show the live globe here", wait for the 3D globe, and use each layer the way a first-time visitor would, on a phone-sized window and on a desktop-sized window. Do not assume you cannot run a 3D globe: try. If you truly cannot operate a browser here, say so in your very first line, then do everything you can by reading pages and the engine's docs, and say exactly which steps you could not do.
A. VERDICT: GO NOW, GO-AFTER (list exactly what must happen first), or NO-GO. One line, then the reasons ranked.
B. TRY TO REFUTE ME. Attack each numbered fact above and my claim "the site is not fragile". Name the weakest claim.
C. TEST IT LIKE THE ENGINE. Open github.com/bilawalsidhu/gods-eye-view (README, docs, TESTING.md, DATA_SOURCES.md, KNOWN-ISSUES.md). For each of the 27 layers: (1) open our page https://godsatlas.com/layers/<slug>/ and check every claim on it against the engine's own docs (coverage, units, update times, sources); (2) use the layer on the live globe and say what you did and what you saw, with what the engine's own QA expects for that layer; (3) report faults: blank map, error lines, a control that does nothing, a wrong claim, a page that says something the globe does not do. One line per layer; list layers you could not check and why.
D. Licence and Google-quality risks of going live now (indexing thin pages, copying the engine, ads later, attribution). Cite the source for each.
E. The three cheapest things that would most reduce risk.

## Answer format
Start with "VERDICT:". Then sections A to E. Mark every statement VERIFIED(source URL) or UNVERIFIED. No filler.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (ChatGPT, temporary chat in the owner's Chrome, 12-21 evening; labels by Claude)
Packet: docs/chatgpt-prompts/2026-12-21-go-now-adversarial.md. ChatGPT said first: it cannot operate a real interactive browser, so it did no globe test, no GPU, no Android, no iPhone.

VERDICT (its words): GO-AFTER. NO-GO FOR INDEXING TODAY. Hosting can stay public; do not remove noindex,nofollow yet.

## Its GAP CHECK (ranked)
1 real Android, iPhone, GPU visitor acceptance. 2 licence decisions for ambiguous sources. 3 exact deployed commit and the 27 pages. 4 visitor results for all 27 layers. 5 security and proxy review. 6 uptime evidence. 7 Search Console. 8 three independent humans. 9 provenance of bundled assets. Most likely wrong assumption: "unchanged engine plus restrictive proxy means production-ready".

## Its reasons and the labels I give them (checked by Claude, 12-21)
- Licensing unresolved (Bicing, Spanish PBSC, Irish Rail positions, NOAA nowCOAST, Acartia, OpenSky non-commercial): VERIFIED(evidence), matches the High finding in plan.md item 23. Its advice: a missing licence is not permission; disable Irish Rail positions until permission; commercial OpenSky terms before ads.
- No real-hardware acceptance: VERIFIED(evidence), matches CLAUDE.md rule 12.
- "The public layers index describes 78 layers across 15 topic pages; flights page refers to five airports": REFUTED(evidence). Live https://godsatlas.com/layers/ lists 27 layer pages, the strings "78 layers" and "airports" are absent, and all 27 pages return 200 (curl 12-21 ~19:00 UTC). It read a cached copy of the old own-layers site (deleted 12-20).
- "21 of 27 layer pages could not be retrieved": its fetch limit, NOT MATERIAL.
- TESTING.md is not a 27-layer acceptance checklist: plausible, UNVERIFIED by me; consistent with CLAUDE.md rule 12 (engine QA needs a dev seam the hosted build lacks).
- Thin pages and Google scaled-content risk: noted; owner said 12-20 do not pad ("each layer gets ranked by the layer"); NOT MATERIAL unless the owner changes his mind.
- Add visible safety disclaimers on flights, ships, airspace, hazards: UNVERIFIED which pages already carry one; worth a check.
- Cheapest three fixes: (1) licence gate: no published licence must not count as allowed; owner approval per exception; (2) one hardware acceptance session; (3) one 27-layer release checklist. Same as plan.md.

## Follow-up (same chat): the owner said the first prompt was weak and ChatGPT never questioned the "look like the engine" frame
Corrections sent first: live /layers/ lists 27 pages, no "78 layers" or "five airports"; all 27 pages return 200.
- QUESTION 1 (is the architecture right?): ChatGPT recommends KEEPING engine + restricted proxy + 27 static pages, not engine-only and not a rebuild. Condition: the 27 pages stay documentation and navigation, never a second implementation; every page must have a real engine layer, an accurate description and a working deep link. Test it proposed: delete every custom piece except the pages and the proxy; the engine must still work alone. Label: UNVERIFIED (its judgement); it matches the owner's 12-20 choice. Its maintenance cost: UNVERIFIED.
- QUESTION 2: it wrote its own audit prompt, saved verbatim in docs/chatgpt-prompts/2026-12-21-release-audit-prompt.md. Its strongest ideas: establish release identity first (production SHA, engine SHA, proxy revision), a visitor task per layer, never count missing evidence as a pass, separate engine defects from hosting defects, three unassisted people, a real Android, iPhone and GPU.
- QUESTION 3: it accepted my correction. It could open 6 layer pages and confirmed their text; it did not touch the globe, so the globe, all 27 layers and all hardware are NOT PERFORMED. It saw the text "Your browser cannot draw the 3D globe (WebGL is off or missing)" in the non-interactive page text and could not tell whether a WebGL browser still shows it: UNVERIFIED, worth checking on a real phone. It could not establish the production commit: release identity read by Claude after: site built from 6c0266d2 (deploy run 50850945964), map from 57d27374 (run 50842133152), engine pin c2f42cc0 (ops/upstream-base.txt).
- QUESTION 4: its biggest mistake was treating a stale cached copy of the site as current evidence, and not separating its fetch limits from site defects; it also accepted my frame. Final advice: keep the architecture, stop adding features, finish the evidence: licence gate, production identity, hardware acceptance, 27 visitor journeys, a fresh independent review. It is comfortable with continued public hosting, not with removing noindex yet.
- Its gap list item 10: the pinned revision's own TESTING.md and KNOWN-ISSUES.md were not read (it read the current upstream branch). UNVERIFIED, and fair.
