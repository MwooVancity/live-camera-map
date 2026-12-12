# Is the LIVE godseyeview.ca good enough to let Google in tonight? Nitpick everything.

## 0. HOW TO WORK
You are a hostile reviewer with no stake in this project: SEO lead, UX designer, accessibility auditor, privacy lawyer, a driver on a phone. Nothing is too small: a wrong word, a stale number, a dead link, a confusing label, a contrast failure, a misleading claim. Do not be polite. Open every attachment before answering: live-pages.zip (every page as served by https://godseyeview.ca right now, with _fetch-log.txt), screenshots.zip (phone 390x844 and desktop 1366 of the live site, taken just now), and the earlier reviews (prior-final-check.md, prior-round3.md). Also open the live site yourself if you can. "Could not verify" beats a guess. Cite the file name or URL for every finding.

## 1. OWNER SAID (verbatim)
> "Is there anything else that we can convince ChatGPT to say do go on our website? Like, does it want the server right now? ... I kind of want to do index right now just to get some traffic in, but I don't want to do it unless it's going to trigger penalties, because triggering a Google penalty will take years to come back from. Is our website right now decent enough to do index?"
> "Ask ChatGPT if it's good enough that we can do go live. I mean, it needs to scrutinize and nitpick absolutely everything currently on the live page."
> On Google Analytics without a consent pop-up, after Claude explained the Canadian/Quebec privacy-law risk your previous review raised: "Stop adding the pop-up cookie shit." Then chose option "3": full Google Analytics, no pop-up, owner accepts the risk.

## 2. STATE (2026-12-03)
- Today the site is hidden: robots.txt Disallow and noindex on every page. Go live = robots Allow + noindex removed from the 154 pages that pass our quality gate + sitemap to Search Console (Bing already has it).
- Previous fresh review (prior-final-check.md): conditions 1, 3, 4, 5 MET; 2 (contact email test) WAIVED BY OWNER; one blocker: GA4 without visitor choice. The owner now explicitly accepts that risk (quote above). Privacy page states it plainly: "Every page loads Google Analytics when it opens; we do not ask first", names both cookies, links Google's opt-out add-on.
- Found and fixed by Claude tonight: the live Los Angeles page said "51 of 51 checked links answered" while 35 served Caltrans's "Temporarily Unavailable" picture (opened and seen). The placeholder is recognised by size and its size moves with the date stamped on it; the band is now 16,740-17,000 bytes (tonight's real pictures 8,119-8,717 and 17,394-31,309). Live now: "18 of 51 checked links answered ... 33 did not or sent a no-picture image". Check whether any other source could have the same flaw.
- No server needed per prior reviews; no planes/ships (need a paid server); link-out only (no camera pictures).

## 3. QUESTIONS
(a) Google penalty risk if we index these pages today: real or not? What specifically on these pages could trigger a manual action or a helpful-content demotion?
(b) Nitpick list of everything on the live pages, worst first: table with page, finding, evidence, severity (BLOCKER = must fix before Google sees it / FIX-WEEK-1 / NICE), smallest fix.
(c) Does the owner's explicit acceptance of the GA4 risk let you treat that item as WAIVED BY OWNER, like the email test? Say yes or no and why.
(d) Anything a server would fix that blocks launch? Yes/no.
(e) Final line exactly: VERDICT: GO or VERDICT: NO-GO.

## 4. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

# REPLY (fresh ChatGPT, read whole, 33,817 chars, 2026-12-03): VERDICT: NO-GO, four checks, no new development
- Penalty: "I would not predict a manual action from this site as currently constructed." Weak-page risk: 5 BC towns with 4 cameras, empty /guides/, New Braunfels unchecked (it is already noindex).
- GA4 without consent: accepted as WAIVED BY OWNER. Server: not needed.
- Blockers: (1) Caltrans licence wording conflicts between /sources/ (unverified, links by owner decision) and /data/ (rows downloadable under allowed_per_owner); (2) 10 networks, 11,091 cameras, "unverified" licence status; (3) placeholder detection not proven for other image sources; (4) exact 154-URL manifest not supplied (the zip was the hidden site).
- Also: malformed licence quotes on /sources/ (Quebec ", license_title", Louisiana "}; attribution", NSW), ODOT and MLIT text mixed, Iceland "picture files changed" should say header times, about page names no operator.
- VERIFY next: blocker 2 is covered by data/owner-approvals.json (owner 2026-11-24, link-only for unknown rows), which this zip did not include; whether those rows also go into the downloads is the real question (blocker 1).
