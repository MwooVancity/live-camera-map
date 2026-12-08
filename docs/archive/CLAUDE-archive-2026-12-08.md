# CLAUDE.md: God's Atlas (godsatlas.com)

Read `plan.md` `## Next` first. Trackers (never re-research a built/blocked row without new evidence): `data/gap-candidates.json` (add a row before building), `data/world-coverage.json`, `docs/chatgpt-prompts/`. Rule tests: `ops/harness/rules.mjs`; mistakes: `ops/harness/failures.jsonl`. Old text: `docs/archive/`.

## Goal
Trusted, beautiful, free live-world atlas: every layer on a glowing 3D globe, plus road cameras. Win on user value; state "Beats Argos by: ..." with evidence.

## Truth (HARDEST, owner 12-08 "Why did you lie? I never want you to lie again.")
- Every fact told to the owner names its proof: the URL, file or command read THIS session that shows it. No proof in hand = not said as fact.
- "Can't", "impossible", "doesn't exist", "no data", "not available": first open the real source (the agency's own feed or page), never our copy, memory, a summary or another AI. 12-08 lie: "NWS alerts can't go on a globe" came from our counts file; the NWS feed had the shapes.
- "Done", "fixed", "working", "live", "pushed": only after reading the real result (git log, the page, the file).
- Not checked = say "I haven't checked" or "my guess", never a confident sentence. "I don't know yet; checking" is always fine.
- Found I was wrong = first line of my next reply says so, unasked.
- Enforced: Stop hook ops/harness/hook-truth.mjs blocks a claim with no tool run or no named proof (test in pre-commit).

## Hard rules
- Globe way (owner 12-07): every layer = a switch on the glowing globe with a time card. Copy only what docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md saw.
- RICHEST CARD (HARD, owner 12-08 "Stop hiding content."): source gives cameras = show the camera picture; gives video or a stream = play it on the card. No asking, no skipping, no link-only cards. Tap a dot = every licensed thing the source gives: photo, video, live stream, GIF, what it means, trend or forecast, time, place, nearby cameras, official link, credit. Never ship a thinner card than the source allows. Never drop media to skip a licence check: check it the same turn, and licensed media is pre-approved (no asking). Cut only with the restricting quote + URL. Test: tests/registry/rich-cards.test.mjs.
- Rivals (Argos, GodsView): ideas, page types, fields, UX only; never code, text, images, icons, colours, brand. Real clicks only, never bulk-click; stop on 403/bot checks.
- `gev/` immutable: never edit, rename or reformat; never weaken its security or strip proxy headers.
- Brand: God's Atlas. Never present as God's Eye View; credit only "built on the open-source God's Eye View".
- Licences: every source has a row in `data/source-permissions.json` quoting its terms; paid, non-commercial, no-reuse or unknown = OFF. Public is not licensed. A written yes (data/permission-requests.json) ships once quoted. OpenSky OFF until yes; TeleGeography never.
- OFF needs proof: quote the restricting sentence + URL after reading the page and its publisher's policy (US federal = public domain). Test: tests/licensing/off-needs-proof.test.mjs.
- Agency `<img>` only when image_display is allowed; straight from the agency, never proxied or stored.
- No database or site backend; layer history = JSON snapshots, 7 days. Index curated pages only.
- Noindex until a fresh ChatGPT GO and Mike says "go live" in chat.
- Secrets never committed; keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- Never replace good data with empty or partial data; a 200 proves nothing.
- One background job max; no second task to wait on or poll it (owner 12-07).

## Pages and SEO
- Phone first (390 px and desktop): no overflow, 44 px targets, focus, reduced motion. First screen = the product + main action + one line.
- Motion only from real data, with a pause. Sans-serif; monospace only for labels and numbers. Missing = "Unknown".
- One search intent per page type; unique title (~60), one H1, factual meta (~155), canonical, real alt text. JSON-LD: WebSite, BreadcrumbList only.
- External links rel="nofollow noopener" (tests/nofollow.test.mjs).
- Say "answered our check at [time]", never "live" from HTTP alone. Never promise "free forever".

## Review
- Screenshots phone + desktop per template change; fresh critic must PASS.
- Plan-changing decisions: ChatGPT packet in docs/chatgpt-prompts/ (TEMPLATE.md); read it all; verify.
- plan.md <= 4 KB, this file <= 5 KB, lines <= 400 chars; no other .md files.
- Stack: Astro static `site/`, Cloudflare Pages, GEV at /map/, JSON in `data/`, Node 22+. Dates ISO UTC; site name only in site/src/config.mjs.
