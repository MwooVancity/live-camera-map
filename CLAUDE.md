# CLAUDE.md: God's Atlas (godsatlas.com)

Read `plan.md` `## Next` first; finish it or record owner + next action. Old versions: `docs/archive/`. Test-checkable rules: `ops/harness/rules.mjs`; corrections: `ops/harness/failures.jsonl` + test.
Read first; never re-research a built/blocked row without new evidence: `data/gap-candidates.json` (THE layer/source tracker; add a row before building), `data/world-coverage.json`, `docs/chatgpt-prompts/` (decisions).

## Goal
A trusted, beautiful, free live-world atlas: every layer on a glowing 3D globe, plus road cameras. Win on user value, not volume or tricks; state "Beats Argos by: ..." with evidence.

## Hard rules
- GodsView Plus way (HARDEST, owner 12-07): every layer = a switch on a live glowing 3D globe with a time card (source, checked N min ago, play if forecast); tap a dot = card (picture if licensed, what, where, when, source, nearby cameras); tap empty map = useful. Copy only what docs/chatgpt-prompts/2026-12-07-godsviewai-audit.md SAW; unseen = UNVERIFIED, look first.
- Rival audits: record motion (frames/GIF); real clicks only, never bulk-click their page (12-07 it opened a checkout). Ideas only, never their code/icons/colours/text; licences win; pages keep a text summary.
- `gev/` immutable: never edit/patch/rename/reformat; Never weaken GEV security or strip proxy headers. A hidden button is not a disabled feature.
- Brand: God's Atlas (owner 2026-12-06). MIT covers GEV code, not its name or logo: never present as God's Eye View; credit it only as "built on the open-source God's Eye View".
- Licences: every source has a row in `data/source-permissions.json` quoting its terms; paid/non-commercial/no-reuse/permission-needed/unknown commercial use = OFF. Public is not licensed. Permission emails: data/permission-requests.json; a written yes ships once its row quotes it. OpenSky OFF until written yes; TeleGeography never ships.
- OFF needs proof: before switching a source OFF, quote the sentence that restricts it + URL in statusReason, after reading the page AND its publisher's data policy (US federal = public domain). No licence on a page is not proof: search the parent policy, else email. Test: tests/licensing/off-needs-proof.test.mjs.
- Agency `<img>` only when `sources.json` image_display is allowed (owner-approvals.json pictureDisplay); straight from the agency, never proxy/cache/store; obey rate limits.
- Argos: copy ideas, page types, fields, UX; never prose, code, images, logos, brand. Real-browser looks at argosatlas.com OK (owner 12-07; its robots.txt allows browsers); stop on 403/bot checks.
- Layer history: JSON snapshots only (no database), 7 days, auto-deleted on write. No site backend or mass page generation. Index curated pages only; regions need 3+ cameras and unique value.
- Noindex until a fresh ChatGPT GO and Mike says "go live" in chat; never on silence.
- Secrets never committed; `.env` ignored, `.env.example` current; keys via `gh secret set NAME --repo MwooVancity/live-camera-map`.
- Never replace a good health.json with empty/partial data; a 200 proves nothing (check type/body).

## Page standard (not lazy)
- Phone first: check 390 px and desktop; no overflow; 44 px targets; keyboard focus; reduced motion respected.
- First screen shows the product (real pictures or real-data map), the main action, one short line. No text walls or stock filler.
- Motion only from real pictures/data, limited, with a pause.
- Design before data: name the visitor's question and the 3-second answer first, never the source's row shape; detail under "See all".
- Sans-serif; monospace only for labels, IDs, times, numbers. Missing = "Unknown".

## SEO standard
- One search intent per page type: home = free cameras + all layers; country/region/city = local cameras; road/pass = that road; layer pages = that layer; /map/ = exploration. No near-duplicates.
- Each indexable page: unique title (~60 chars), one H1, factual meta (~155), canonical, real image alt; plain crawlable links; parent > child > nearby links, natural anchors.
- JSON-LD only what is visible: WebSite on home, BreadcrumbList. No FAQPage.
- External links rel="nofollow noopener" (owner 12-07; tests/nofollow.test.mjs).

## Facts and wording
- Every figure from a source, file or command.
- Say "answered our check at [time]", never "working" or "live" from HTTP alone; image time differs from check time.
- Never promise "free forever"; "No paid plan is currently offered" while true.

## Review loop
- Phone + desktop screenshots per template change; fresh critic ("REJECT if you would not want this") must PASS; tests prove rules, not quality.
- Plan-changing decisions: ChatGPT packet `docs/chatgpt-prompts/YYYY-MM-DD-slug.md` from TEMPLATE.md; read it all; verify; log it in plan.md section 9.
- One plan: tasks in plan.md; no new .md except packets and docs/archive/. plan.md <= 4 KB, this file <= 5 KB, lines <= 400 chars.
- Stack: Astro static `site/`, Cloudflare Pages, GEV at /map/, JSON in `data/`, Node 22+. Deploy: `gh workflow run production.yml --ref main`. Dates ISO UTC; site name only in site/src/config.mjs.
