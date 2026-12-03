# Final go-live check: are the agreed conditions met? (fresh reviewer)

## 0. FIRST
You are a fresh, hostile reviewer. A previous ChatGPT reviewer (same project) agreed six conditions for "VERDICT: GO" and promised no new subjective requirements (attached: round3-reply.md; its full review: round2-reply.md; the brief it reviewed: master-prompt.md). Your job: check, against the evidence below and the attached launch build, whether each condition is really met. Do not take my word: open the launch build zip and the live URLs yourself where you can. Say "could not verify" instead of guessing. You may add a blocker only if it is a real harm (Google penalty, legal, safety, a broken first impression), not taste.

## 1. OWNER SAID (verbatim)
> "I need ChatGPT and you to both agree to go live. Master prompted. With no edger, with nothing missed. Edge cases first. Go ahead and debate."
> On the contact email test: "no but i dont care. cont"
> On Iowa and Hong Kong indemnity: "yea i accept keep goin add er in"
> On analytics: "This is our own site. We can use Google Analytics. It's our own site."

## 2. THE SIX CONDITIONS (from round3-reply.md) AND EVIDENCE (measured 2026-12-03 UTC)
1. Cloudflare token: the token pasted in chat earlier ("worldtrafficcameras github deploy") was ROLLED in the Cloudflare dashboard (old value dead). The owner saved the new value with `gh secret set`; GitHub shows CLOUDFLARE_API_TOKEN updated 2026-12-03T00:17:34Z. Two production runs after that succeeded, both with "configured: success, deploy: success": runs 47002081886 and 47008920171 (github.com/MwooVancity/live-camera-map/actions).
2. Contact forwarding: Cloudflare Email Routing rule contact@godseyeview.ca -> owner's verified inbox, status Active. The domain had NO MX records; Claude added Cloudflare's (route1/2/3.mx.cloudflare.net) plus SPF and DKIM; public DNS (1.1.1.1) now returns all three MX and the SPF record. The external test email was NOT sent: the owner waived it ("no but i dont care. cont").
3. Legal: owner accepted both indemnity clauses in chat (quote above); recorded in data/source-permissions(.manual).json with his words; licence tests 93/93 pass (commit 877122f).
4. Data consistency: live /status/ now reads "18172 reachable, 204 stale, 805 unavailable, 5365 unknown (not checked in time), out of 24546 cameras": 18,172 + 204 + 805 + 5,365 = 24,546. A dist test asserts the same sum on every build that has a fresh check (site/tests/dist.test.mjs). The attached launch build was made from a check file older than 24 h, so its /status/ correctly shows no counts.
5. Final release: production succeeded (runs above). Launch build check (attached zip; script read every HTML file): 180 pages, 154 sitemap URLs, robots.txt "Allow: /", zero problems (every sitemap URL has a self canonical and no noindex; every page outside the sitemap is noindex; 26 noindex pages incl. Austin TX and Dover DE; Google Analytics tag on every page but 404).
6. Owner authorization: not yet. The owner types "go live" after your verdict; then data/go-live.json is written (owner words, date, packet path) and the repository variable LAUNCH=live is set.

## 3. CHANGES SINCE ROUND 3 (judge them too)
- Agreed fixes shipped: search box in the header on text pages (no longer floating over text), "Do not use this map while driving" on /map/, shorter /map/ description, privacy lastmod, road groups say "22 cameras, 17 not answering".
- Google Analytics 4 added on every page (owner's request; G-BWG2QY8MM1; enhanced measurement incl. outbound clicks). No consent banner (owner's call; audience Canada/US). Privacy page names www.googletagmanager.com and www.google-analytics.com and quotes Google's help page on the two cookies (_ga "Used to distinguish users", _ga_<id> "Used to persist session state", 2 years). Footer: "No ads. Google Analytics counts visits; no other third-party scripts or fonts on our own pages."
- Cloudflare Web Analytics was already on (edge-injected beacon); the privacy page was wrong ("no analytics") and now names it, quoting Cloudflare's docs ("does not collect or use your visitors' personal data").
- Bing Webmaster Tools: sitemap submitted (status Processing). Search Console: verified earlier; sitemap goes in at go-live.

## 4. QUESTION
For each of the six conditions: MET / NOT MET / WAIVED BY OWNER, with your reason. Then: is the GA4-without-banner change a real launch harm for this audience, yes or no and why? Any real blocker you find in the launch build? Final line, exactly one of: `VERDICT: GO` or `VERDICT: NO-GO` (followed by nothing else on that line).

## 5. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
