# Final review before launch: God's Atlas (godsatlas.com)

## The owner's words
- "We just need to literally host the engine." (2026-12-20)
- "We are literally just the engine. With some extra benefits." (2026-12-20)
- "anything that doesn't look like the engine is most likely wrong." (2026-12-16)
- "we are not going live until we are sure we have nothing left to do." (2026-12-18)

## What it is
The open-source engine bilawalsidhu/gods-eye-view (MIT), hosted unedited at live.godsatlas.com under our own name, plus a static site at godsatlas.com: home, a layer list, 26 short layer pages, sources, about, privacy, one comparison page. No ads, no accounts. Hidden from Google until the owner says go live.

## What happened
For weeks we built our own copies: 2,700 camera rows, 59 extra layers, list pages, importers, 80 MB of copied data. On 2026-12-20 all of it was deleted.
Several earlier reviews, including yours, improved those copies. None said: use the engine itself.

## Evidence attached
code.zip (210 files of our own code at the commit in review, scanned for secrets; left out: run logs, old prompts and archives, pictures, the package lock, and data/source-permissions.json, 538 KB, one licence row per data source; the engine itself is public at github.com/bilawalsidhu/gods-eye-view, our pin is in ops/upstream-base.txt), screenshots of our pages and globe beside godseyeview.ai (phone and desktop).
Measured 2026-12-20 on the live site:
- Deploy: map server 2 min 55 s and 2 min 0 s, pages 1 min 38 s (was 29 min).
- Loading screen gone, median of 3, cold cache, one laptop with a graphics card: engine's own start 3.1 s; one-layer link 6.2 s; our old link with every camera on 11.2 s. The globe button now uses the engine's own start with its welcome card off (?welcome=0); flights, satellites and storms come on by themselves. Timed again live after the last deploy (2026-12-20, 800ee27f): 2.5 to 2.9 s desktop, 2.6 s at phone size (median of 3 each).
- Camera page: 11.7 s at desktop size, 21.6 s at phone size (one look each, not a real phone).
- Visitor check on GitHub, 2026-12-20, after the redesign (run 50624568831, software-drawn browser): 52 page views and 52 layer views, 0 real errors (slow drawing flagged two pages at 60 s; one globe link hit Chrome's error page once and opened 3 of 3 times when re-tried, 1.7 to 2.8 s). The first run's pictures (50613001712) were taken before the globe finished drawing, so we looked at all 26 globes in a normal browser: all draw; the hurricane map was empty because no storm had an advisory.
- Found by looking or by fresh checkers, not by our tests, 2026-12-20: phone search showed an empty list; our globe links made the engine show "Needs GOOGLE_MAPS_API_KEY"; the home picture showed OpenSky planes we may not show in a still; cards broke words on a 320 px screen; the globe button covered the last search result on a phone layer page. All fixed in the attached code, each with a browser test (tests/browser/narrow-screens.test.mjs). A bug review of the day's code found 7 smaller points, 6 fixed.

## Known weak points
- The layer pages have about 70 to 115 words each on one template.
- The engine's authors host the same globe at app.godseyeview.ai: early access, "a free tier to start, with paid plans". Visited 2026-12-20: it stops a visitor at a sign-in screen ("We're letting people in a few at a time. Sign in if you're invited, or join the waitlist."). Ours opens with no account. That lead ends the day they open up.
- Money: ships (Open Waters), flights (OpenSky) and Open-Meteo data are free to us only while the site has no ads.
- Prices looked for 2026-12-20. Open-Meteo: a subscription includes a commercial licence (open-meteo.com/en/pricing, read that day: EUR 29 a month for 1M calls, EUR 99 for 5M; the engine has only the free address in its code, so a paid key needs an engine change first). OpenSky: no public commercial price, by email only. Ships: no confirmed price for public website display.
- Military aircraft and GPS interference do not work: adsb.lol never answers the engine's client names. We removed the page and did not send another name to get round it. The engine starts that layer by itself, which showed every visitor a red "LOAD FAILED"; our build now leaves that one source out (leaveOutMilitary in ops/deploy/gev-static.vite.config.mjs, the engine reads null as "not configured"), reported as issue 2589. Is there a cleaner way? Name file and line.
- Austin cameras are empty: the engine asks an address the city has retired (410).
- The AI chat and voice assistant show an error without a paid AI key.
- The engine shows a "Map Stories" card on a first visit, over half the globe on a phone. It is the engine's own; the owner chose to leave it as shipped.
- No Google 3D map: it needs a billing card and key; the owner will not add one, so the globe stays on the free Esri map and shows the engine's brief "Loading Google 3D Tiles..." line.
- Found only today by looking: our build deleted two approved satellite files the engine asks for. What else could our build or proxy still take away from the engine? Name file and line.
- Not tested on a real phone.

## Questions
1. Why did no review say "use the engine itself"? What in our prompts hid it, and what should every future prompt ask first?
2. Does anything left in code.zip still duplicate the engine? Name file and line.
3. Where do our pages or globe not match the engine? Judge match and function only; propose no colour, font or part that is not in the engine unless you can show it is measurably better.
4. Which of the 26 layer pages deserve to be in Google at launch, and which not? Options: all; only the ones that show something a searcher cannot get faster elsewhere (our pick); none, home only. Give a reason per page.
5. What would make a visitor pick our free globe over the authors' own free tier? If nothing would, say so.
6. How can this site earn money, given the no-ads data terms above? Compare: pay for or swap those three sources and run ads; switch them off and run ads; no ads and another income. Cite the source for every price, or say unknown.
7. GO or NO-GO for launch. If NO-GO, list only what blocks it.

## Answer format
Verdict first. Then a table: item, evidence (file:line, screenshot name or URL), severity, fix. No general advice.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (ChatGPT, temporary chat, 2026-12-20; condensed by Claude; packet text only, the code zip would not attach, so file-level points are UNKNOWN)
Verdict: NO-GO for Google indexing; hosting the engine unedited approved; private (noindexed) production OK.
1. Build may still remove files the engine expects (two satellite files were found only by eye). UNKNOWN. Checked 12-20 with ops/deploy/live-gaps.mjs: 17 refused requests, all explained.
2. Why no review said "use the engine itself": reviews were asked how to build more, never what the engine already does. Ask first: what does the engine already do, which file, is our change needed to host it (already CLAUDE.md rules 1 and 10).
3. Test on a real phone (Android and iPhone) before indexing.
4. Do not index all 26 layer pages; index only those a searcher cannot get faster elsewhere. It could not rank them without the page list.
5. Camera page 21.6 s at phone size: find out if engine, source or our hosting. UNKNOWN.
6. Visitors choose us for no sign-in and direct layer links; the authors' free tier may remove that lead.
7. Money: no ads at first; written OpenSky and ship-data answers before any ad, sponsor or affiliate.
8. AI chat error without a key: disable or label (engine decision, not changed).
9. Home picture must not show OpenSky planes (fixed 12-20).
GAP CHECK (its list of what was missing, ranked): the engine-vs-deployed file comparison; the 26 page URLs; written provider licences; a real phone; a camera-page network waterfall; the AI key setup; the authors' future free-tier terms.
