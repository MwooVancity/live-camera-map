# Fresh eyes: should godseyeview.ca go live now?

## 0. FIRST, before you answer
You have never seen this project. Open the attached zip (godseyeview-project.zip) and read it before answering: plan.md (open work), CLAUDE.md (rules), site/src (the code for every page), site/PAGES.md, decisions/ (earlier AI reviews and what we decided), built-pages/ (the real HTML of 21 key pages, robots.txt, sitemap.xml). Restate in 3 lines what you think I am really asking. Debate: do not agree to be polite. Say "could not verify" instead of guessing.

## 1. OWNER SAID (verbatim, typos kept)
> "I'm scared. Ask ChatGPT if we should go live. I hate the thought of going live right now. I don't know why. There's so many things missing, I think. Just ask it. Tell it to look at it with fresh eyes and fresh brain. And give it as many zip files and folders as it needs to get a better idea of a project."

## 2. WHAT "GO LIVE" MEANS HERE
Today every page says noindex and robots.txt says Disallow, so Google sees nothing. Go live = one switch: robots allows crawling, pages that pass our quality gate lose noindex (156 URLs in the sitemap), Search Console gets the sitemap. It is reversible: flipping back re-adds noindex; Google drops pages over days to weeks. No ads, no tracking, no accounts, no money spent.

## 3. FACTS (measured by us 2026-12-01/02)
- Free directory of official traffic camera links: 23,375 traffic plus 1,184 river cameras, 15 countries, 31 public sources; link-out only (no pictures; agencies have not given picture permission). Plus a 3D globe at /map/ built from the open-source God's Eye View project (MIT; we are independent; the name is that project's mark; owner accepts the risk).
- City page: first camera about 606 px down on a 1366x695 window; status line "22 of 51 checked links answered"; dead links last.
- Index gate: a city page is indexed only with 3+ distinct camera links and enough working ones. 6 Texas/Delaware cities held back (every camera opens one agency homepage).
- Not done (from plan.md): guides 0 of 5 passed review; no iPhone test and no 5-person test; full-screen map opens on a jargon panel; Texas/Delaware per-camera links unavailable; no Search Console data yet.
- Rivals: godsviewai.com (about 38,000 template pages, sign-in wall, $10.99/month); godseyeview.space; official agency sites (Caltrans QuickMap, 511GA, WSDOT).

## 4. CONSTRAINTS (verbatim)
- "Noindex stays until a fresh ChatGPT says GO and Mike says go live in chat."
- "Link-out only." "No database, backend server for the site, or mass page generation."
- "Three tests for every change: maximum helpfulness, information gain over what ranks, passes Google's helpful-content review."

## 5. MY QUESTION
(a) GO or NO-GO to let Google in now? One line verdict first.
(b) What, if anything, could actually hurt if we go live today (a Google penalty, a legal problem, a safety problem, a first impression we cannot undo)? Separate real harms from "not perfect yet".
(c) Of the open items in plan.md, which MUST be done before launch and which can wait? Is the owner's fear about "so many things missing" right?
(d) Anything in the zip that is wrong, broken, misleading or risky that we did not list?
(e) If GO: the first 7 days, step by step. If NO-GO: the exact short list that turns it into GO.

## 6. WHAT I WANT BACK
Verdict line first. Max 900 words. Cite the file in the zip for every claim about our site.

## 7. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# ROUND 2 (same chat, 2026-12-02): corrected, complete zip
Owner: "Don't miss anything giving it to ChatGPT, man."
Round 1 said NO-GO, mostly from my bad zip: I built pages locally without the link-check file and without the map settings, and left out data/, ops/, tests and workflows. Live site checked by curl: /status/ shows 17,978 reachable, 210 stale, 1,008 unavailable, 5,363 unknown; /map/ has the globe iframe; robots Disallow and noindex everywhere. Count 24,559 in my packet was stale; site says 24,562 everywhere.
Accepted from round 1: unknown link health no longer qualifies a city (no file or never checked = noindex; test added). Rollback = keep crawling allowed, re-add noindex (not Disallow).
