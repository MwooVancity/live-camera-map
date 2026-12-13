# ChatGPT prompt packet: scrutinize every God's Atlas layer as a visitor (2026-12-13)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If anything is ambiguous, say what you would ask the owner.

## 1. OWNER SAID (verbatim)
> "screenshot it top to bottom. I want ChatGPT to scrutinize" the pages as a visitor. (2026-12-13)
> "make sure you really take as many screenshots of the engine as possible. I want you to use it, interact with it like a real user for every layer." (2026-12-13)
> "when we draw shit that drawn by us, that's the last worst case scenario, because the engine is so much better than anything we can do... We need to test it, screenshot it. That's a hard rule, man. We have so many fuck ups." (2026-12-13)
> "They're going to scrutinize our page and make sure our website even works." (about data agencies we will email, 2026-12-13)

## 2. GOAL AND WHO IT SERVES
godsatlas.com is a free public 3D globe of live world data (earthquakes, fires, warnings, cameras, nuclear plants, ...) built on the open-source God's Eye View engine. Each layer has its own page plus a view on the engine's globe. Visitors: the general public on phones and desktops. Also data agencies (IAEA, GBIF, ...) who will open the page about their data before agreeing to its use. Launch target 2026-12-19.

## 3. FACTS (with sources)
- The globe is the engine's own renderer; for data the engine has no layer for, we supply a Data Library entry (label, card fields, colours, legend, credit) and the engine draws it. Rule R16: ours is the last resort.
- Card rule in the engine: the short card shows the first two non-empty fields; the full card lists every property except internal ones (gev/src/library/formats.js:104, gev/src/data/entityContext.js:367).
- Screenshots come from a scripted Chromium run in GitHub Actions on the live site, 1536x864 desktop and 390x844 phone, WebGL via SwiftShader (software), so frame rate and some glow effects differ from a real GPU.

## 4. RULES (verbatim from the project)
- "Do what the engine does... Ours only where it has none, or measured better."
- "A layer we supply is the last resort (R16): design it, test it, screenshot it (phone + desktop, looked at)."
- "Decide product questions by what helps the visitor."

## 5. WHAT I DID
Each attached image is ONE layer: top row desktop, bottom row phone; tiles left to right are the visitor's steps: open, card (click a point), panel (Data Layers panel), zoom (scroll in), hover, zoomcard (click up close), drag (turn the globe), search (type the layer name), and for layer pages: the full page top to bottom and the globe it links to.

## 5b. HOW AND WHY I AM SENDING SCREENSHOTS (please judge this method too)
- Why: your browser may not be able to draw our 3D globe (it needs WebGL and a mouse). Try /map/ yourself first; whatever you cannot run, judge from the screenshots and say so (marked "screenshot").
- How: a script (GitHub Actions, headless Chromium) opens each layer on the live site and does a fixed visitor journey, one screenshot per step; images are grouped one layer per sheet so you see a layer's whole story at once.
- Owner's wish: "Ideally, I would like ChatGPT to crawl our entire website and interact with the engine too, every page as well." (2026-12-13). Please open the plain pages yourself if you can browse: https://godsatlas.com/ (home), https://godsatlas.com/layers/ (every layer), https://godsatlas.com/sitemap.xml (all pages), https://godsatlas.com/map/ (globe page). Report which pages you could open and what you found on them.
- Owner 2026-12-13: "tell ChatGPT to actually look at our website too... Screenshots are not enough because you're gonna miss things." REQUIRED: open the live site yourself BEFORE judging the screenshots. Visit the home page, /layers/, and at least 10 layer pages from the sitemap (pick a mix you choose). List every URL you actually opened. For each claim, mark whether it comes from the live page or from a screenshot. If you cannot browse, say so on the first line. Proof you opened each page: quote its exact H1 heading and the exact first sentence under it. A page with no quote counts as not opened.
- Engine check: our globe runs the open-source God's Eye View engine, https://github.com/bilawalsidhu/gods-eye-view (we never edit it). Open its README and docs. For each layer you look at, say whether our page/globe uses the engine the way its docs intend (cards, legends, credits, layer controls), or whether we drew/overrode something the engine already does. Name the engine file or doc section you read.
- Owner 2026-12-13: "I want it to be tested against every variable that a user is going to notice and need... not gentle." Be a brutal visitor: REJECT anything you would not want. Test each of these and give a grade (rules below) with the URL: first 5 seconds (do I know what this is and what to click?); load time on a phone; the globe actually shows data (not blank/spinner); data is current (check the time shown); click a dot and the card makes sense to a non-expert; legend colours match the dots; credit/source visible; search finds a real place; zoom/drag/back button behave; text readable on a phone (size, contrast, nothing cut off or overlapping); popups/banners in the way; dead links or empty pages; wording that is jargon, wrong, or padded; would I come back or share it, and why not.
- NO CHEATING rules (owner 12-13 "so it doesn't cheat"). Every answer is checked by script against the live site and the engine repo; one made-up item voids the whole review.
  1. Every grade is PASS, FAIL, or NOT TESTED. NOT TESTED is fine and expected for anything you cannot actually run (e.g. the 3D globe if your browser cannot draw it). A guessed PASS is worse than NOT TESTED.
  2. Every PASS or FAIL carries evidence you saw: an exact quote, a number shown on the page, or the screenshot file name. No evidence = NOT TESTED.
  3. Every engine claim names the repo file path and quotes the exact line(s). No quote = drop the claim.
  4. Proof of reading: state how many URLs https://godsatlas.com/sitemap.xml lists, and the exact page title of https://godsatlas.com/layers/.
  5. No generic advice ("improve SEO", "add more content"). Each finding names one page, what is wrong, and the exact change.
  6. Say plainly what you could not do and why. Do not fill gaps with what a site like this "usually" has.
- Beat-the-clones check (goal: rank #1 on Google, inside Google's rules; no tricks, no padding, no forced links). The same open-source engine can be run by anyone, so a copy of the engine is not a reason to rank.
  1. Search Google yourself for 5 queries a visitor would type for our top layers (e.g. "live traffic cameras map", "live ship tracker map", "nuclear power plants map"). For each: list the top 3 results (URL), and say what they give that our page does not, and what our page gives that they do not (information gain). Mark any query you could not search as NOT TESTED.
  2. Find other sites running God's Eye View or clones of it (e.g. godsview.ai). For each, what is on our page that is not on theirs? If nothing, say so; that page should not exist.
  3. Per layer page: does the title + first paragraph answer the searcher's question in one look? Quote both. Is there anything a searcher needs that is missing (what it shows, how fresh, who supplies it, how to use it)?
  4. Technical: note that pages are noindex ON PURPOSE until launch (do not report that as a bug). Check title/description length, one H1, canonical URL, structured data present and valid, images with alt text, page weight and phone speed (PageSpeed Insights if you can run it), sitemap matches the real pages.
  5. Trust: who runs the site, how to contact, where the data comes from, when it was checked. Would Google's helpful-content review see a real, useful site or a thin wrapper?
- Go-live check: list anything a first-time visitor, an agency checking its data credit, or Google's helpful-content review would object to that is NOT about one layer (home page, /about, /privacy, /sources, contact, speed on a phone, broken links, empty pages).
- Questions on the method: (1) Is anything missing from these pictures for you to understand fully how the site and the globe work (a step, a view, a page type, a zoom level, a time of day, a slow connection)? (2) What extra screenshots or recordings should I take, and of what exactly? (3) Is a fixed scripted journey a fair test of a real visitor, and where would it miss real problems?

## 5c. MORE THINGS A USER NOTICES (also grade these)
- Today's date for "is the data current": the date I send this message (UTC). A time older than the layer's normal update cycle = FAIL.
- Accessibility: keyboard only (Tab through the page, can you reach the globe link and the menu?), visible focus, alt text, colour-blind safe legend.
- Bad conditions: slow 3G phone, cheap phone, a layer whose feed is down (does the page say so honestly or show an empty globe with no reason?).
- Honesty and privacy: does any camera or point show something a reasonable person would find invasive? Is every "live" claim really live? Any claim on the page not backed by its source?
- Way out: from every page, can a visitor get to the globe, back to all layers, and to the source in one click?

## 6. MY QUESTION
For each layer image: as a brutal first-time visitor, what is broken, confusing, ugly, misleading, or missing? Judge: does the data appear where expected, can you tell what a dot means, does the card say something useful, does the legend match the colours, is anything covered by pop-ups, is any text wrong or raw (field names, codes), does phone work.

## 7. ANSWER FORMAT
Grades everywhere: PASS, FAIL, or NOT TESTED (one scale only). Order: launch blockers first, then the rest. If the answer would be too long for one reply, stop after the blockers and the first 15 layers, write CONTINUE, and I will send "continue".
A table: layer | grade | source (live page / screenshot) | the 1-3 worst problems, each tied to the step tile it shows in | the fix you suggest. Then a short list of problems that repeat across many layers (fix once, everywhere). Do not praise.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER (2026-12-13)
ChatGPT GAP CHECK (its top 3): the 5 other sheets never arrived; no live-site access; no per-layer source freshness export. Its likeliest wrong assumption: a scripted journey proves a real visitor can use it.

Sent: packet .md + 6 contact sheets (earthquakes, ga-nuclear, ga-ships, ga-sun, ga-milair, radio). ChatGPT received only the packet + earthquakes.jpg (Free plan limit), then "out of attachments until tomorrow 8:56 AM".

## Its claims, checked
- "Cannot open godsatlas.com (browser inaccessible; sandbox could not resolve domain)": VERIFIED that it did not open it. Site itself is fine: robots.txt "Allow: /", ChatGPT-User user agent gets 200 from our side. Cause on their side UNKNOWN (sandbox has no internet; browser tool blocked, possibly Cloudflare bot rules). After go-live: check Cloudflare AI-crawler settings so AI search can read us.
- "Earthquakes should use the engine's native layer, not a Data Library one": WRONG for us. Our earthquakes is the engine's own layer (id `earthquakes`, no ga- prefix). NOT MATERIAL.
- "Map Stories card covers the globe on first open": VERIFIED in screenshots, but it is the engine's own first-run welcome (gev/src/firstRunExperience.js:197). Our layer pages embed with embed=1 and our full-screen link adds welcome=0, so visitors from our pages do not see it; the browser run opened live.godsatlas.com bare. NOT a site bug; the test should add welcome=0.
- "Zoomcard/hover shots show no selected card": VERIFIED. Our script zooms at screen centre when no point is on screen (27 of 106 runs) and hover is not over a point. Test-script gap, not proof the card fails.
- "No data timestamp/legend/USGS credit visible in the sheet": UNKNOWN from sheet (too small); engine draws these. Needs full-size shots.
- Method gaps (full-size shots, real selected-card state, feed-down state, real GPU, slow 3G, accessibility): VERIFIED as gaps of the screenshot method.
- Competitors named: QuakeWhere, earthquake-today map, OpenCam (258,668 cameras claimed), OpenCCTV (90,631 claimed), godsview.ai: UNVERIFIED (their own claims).

## Verdict
ChatGPT Free cannot do this review: no site access, 1 image per day. Live-site checks must come from our own browser run; ChatGPT only for second opinions on a few full-size shots.
