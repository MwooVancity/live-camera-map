# 2026-12-14 Every layer, looked at: go-live review from screenshots

## Owner's exact words
"What about all the screenshots you said you were going to show ChatGPT with images of you using literally every layer? Yeah, look at the second picture of the nuclear page. It's way off the map. What the fuck? I thought we fixed all these issues. Systematic issues."
"What is the best way to double check if our website is ready to go live?"

## Goal
God's Atlas (godsatlas.com, launch 2026-12-19) puts the open-source God's Eye View 3D globe engine on the web, free, with one page per layer. Launch bar (owner): each layer works as the engine draws it on phone and desktop, every source licensed, owner looks and ticks. You are the brutal viewer: REJECT anything you would not want a visitor to see.

## Facts (with sources)
- 28 attached images, 84 layers, 3 per image. Each row: desktop open (whole globe) | desktop card (zoomed, a point clicked) | phone open | phone card. Dark red box = no screenshot for that view (no clickable point found).
- Shots: our automated browser run 2026-12-13 (GitHub Actions runs 49160834289 + 49165564106, headless Chromium, software graphics). Phone = 390x844.
- Layers starting "ga-" are our data drawn by the engine's Data Library; others are the engine's own layers.
- Known and already logged (do not just repeat, but say if they should block launch):
  1. Long stems shooting into space at whole-globe view on point layers (engine's own data-centre layer does it too; engine code). Owner spotted it on nuclear.
  2. "Map Stories" first-visit box covers part of the globe (engine feature, once per visitor; our test sets it seen in later runs).
  3. Zoom-in "-all" layers draw dots with no card.
- Basemap in zoomed shots may look blurry: headless browser, tiles may not have finished loading. Unknown if visitors see this.

## What I did
Built these grids from the saved shots (scripts in my scratchpad), looked at review-01 and review-10 myself. My earlier review of tiny contact sheets passed the stems problem: I missed it.

## My question
For each image, list every visible problem a visitor would notice, per layer id. Then: which problems are SYSTEMATIC (same cause across many layers) vs one layer? Which block launch? Options per systematic problem: A accept as engine look, B fix in our data/settings (no engine edits allowed), C hide the layer until fixed. Recommend one each.

## Answer format
1. Table: layer id | problem | systematic id or "single" | blocks launch yes/no.
2. Systematic list: id | cause guess | A/B/C recommendation | why.
3. Verdict: GO / NO-GO for 2026-12-19 and the 5 things to fix first.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ANSWER
Sent to Gemini 2026-12-14 (ChatGPT free upload limit hit: "wait 14 hours"), 28 images in 3 messages, chat gemini.google.com/app/9b359505143ade8e. Read in full.

Gemini verdict: NO-GO until real-browser check. Its systematic list: SYS-01 Map Stories box (A accept), SYS-02 stems (A accept), SYS-03 blurry/blank basemap (B), SYS-04 drawers open in test (B), SYS-05 half-white globe (C), SYS-06 stuck loading (B), SYS-07 missing card shots (B). Gap check top item: headless software rendering vs real GPU; most-likely-wrong assumption: that blur/blank/red boxes are real breakage.

Claude check of each claim (screenshots browser-report/final + 2026-12-13/all, live site in Chrome 12-14):
- SYS-05 half-white globe on ga-nukeout, ga-safecast: WRONG (looked: normal globes, stems only).
- SINGLE-02 collapsed globe ga-volcanoes: WRONG (normal globe, its points off view).
- SINGLE-01 neon green ga-buoycams phone: KNOWN (EDGE-CASES, test tapped a control).
- SYS-06 stuck loading military-installations: TEST TIMING (live godsatlas.com/map/?layer=military-installations loads in 10 s, labels shown).
- SYS-03 blurry tiles: TEST ARTIFACT (live nuclear card and military map tiles sharp in Chrome 12-14).
- SYS-07 radar/lightning no card: NOT MATERIAL (picture layers, no points to click).
- SYS-02 stems: VERIFIED real, engine look (also on engine own local-datacenters). Owner decision (EDGE-CASES).
- SYS-01 Map Stories box: VERIFIED real for first-time visitors, engine feature. Owner decision.
Most layer ids were unreadable to Gemini at grid size; next review should send one layer per image.

# ROUND 2 (one layer per image) 2026-12-14
Owner: "What are all the issues with all the layers? Are you sure everything is good and confirmed good?" Owner accepted the stems as engine look ("If that's how the engine does it, I guess it's fine").
Sent: browser-report/review1/NN-<layer>.jpg, 84 images, 10 per message. Each image: top-left desktop whole globe, bottom-left desktop zoomed with a point clicked, right column phone open and phone zoomed. Dark red = no shot.
Per batch prompt: "Batch K. For EACH image, by its LAYER name: verdict OK / PROBLEM, and each problem a visitor would notice (be brutal). Ignore: long stems at whole-globe view (accepted engine look), the 'Map Stories' first-visit box (engine feature), slightly soft map tiles (test browser). Say UNREADABLE if you cannot read something. One line per layer: LAYER | OK or PROBLEM | problems."
