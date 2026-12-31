# CLAUDE.md: God's Atlas (godsatlas.com)

We host the God's Eye View engine (`gev/`, never edited), free. Start with `plan.md`. Since 12-27 the phase is MARKETING and it never ends: no new features,
layers or pages (plan.md item 7b is the one exception); only broken, legal or security fixes and engine updates.

1. THE LOCAL ENGINE IS THE TRUTH: where our map differs, we are wrong. It may differ only for safety, brand, no-key, or a licence that
   forbids it even with no ads or income, or the engine's own screen is broken (rule 6), or Mike asked for it, each listed in data/engine-differences.json. Never edit a test to pass it.
2. TEST BY USING each layer on the live map, as a LOST first-time visitor, phone first then desktop: on from its row, go where it has data, tap a thing, press
   every button, tab, filter and slider, off. Taps only on what is visible; a screenshot at each step, looked at. Not used = "could not test", said by name.
   THE QUESTION (Mike 12-30: "check for bugs where I would give you shit"): would he, impatient, on his phone, call this broken, ugly or wrong within ten seconds? Yes = a bug,
   ours or the repo's. "It loaded" is not a pass. Method and the traps that got past us: skill `lost-visitor-test`. A bug Mike finds himself becomes a trap there the same day.
   A fix is passed by a fresh person looking at before and after pictures, asking what got worse; never by whoever made it.
   Which layers: all before go-live; the new or changed ones after an engine update, beside the engine (`node ops/reports/side-by-side.mjs <id>`;
   engine: `npm --prefix gev run dev`, port 5173, `.env` keys in its environment, never written into `gev/`).
3. LIVE since 12-23 (Mike: "go do live, index all the pages"): the map and Sources/About/Privacy are listed. Never un-list without Mike.
4. Owner 12-24: a provider that issues us an API key has said yes, even if its general terms ask for written consent (paid stays off). Owner 12-23: an unclear licence stays ON; for licence reasons, off only if the provider says paid or forbids the use (non-commercial: on only while no ads).
   Every source has a row in data/source-permissions.json quoting its terms. Read the newest row before calling a licence closed or unknown.
   A row quoting the provider's own page is SETTLED: never re-read it unless the engine changes that source or the provider writes. Write every result back into the row, the same day. Before any ads or paid feature, switch non-commercial ones off (data/owner-approvals.json).
5. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial. Never show "God's Eye".
6. STAY CLOSE TO THE REPO (HARD, Mike 12-30: "I don't want to deviate too much from the GitHub repo"; replaces 12-22 "fix everything"). Our own additions caused many of our bugs. So:
   a. Every bug: say first "ours" or "repo", with the file and line or a picture of the untouched engine. Ours: delete or shrink OUR change first; never patch a patch twice, take it out.
   b. A fault of the repo stays as it is and is listed for Mike, unless a visitor is stuck or misled, or rule 2's question says yes. Only then we fix it on our side (never in gev/), in data/engine-differences.json, with a check.
   c. One in, one out: the count of our own changes (42 on 12-30) may only go down; a test holds the number from the first deletion on. A new idea of mine is not a reason; Mike asking is, and he is told what it moves away from. Pay with dead weight only: never take away something a visitor sees or uses to keep the number level; then the number goes up, with the reason, and Mike is told.
   d. After every engine update, look at each of our fixes beside the untouched engine: fixed upstream or matching nothing = deleted the same day.
   e. Found bugs: one written list, worst first; repairs made side by side, each in its own copy, merged one by one. Done = a picture of it right on the live site. None is skipped or dropped without a reason Mike can read. "Tested" names the layer and the picture.
   f. ONE bug loop (Mike 12-30), research-private/layer-audit/fix-loop.js, on Anthropic's own skills only: webapp-testing, design-critique, accessibility-review, ux-copy, debug (github.com/anthropics). No other bug hunt, audit plugin or tester; `lost-visitor-test` is only the list of what annoyed Mike.
   An engine update reaches visitors only after Claude has used it on the map (Mike 12-30; replaces "never block an engine update"). gev-update is switched off on GitHub until it only reports.
7. plan.md is yours to run: add, delete, trim, edit, re-order so Next is in the order you judge smartest (deadlines, go-live blockers, the rest).
   Do it at session start and after every batch, without asking. Never drop an OWNER item or an open engine fault. Deleted text stays in git history.

Delete any other rule or check unless it protects one of these.

Status page (private, only Mike): https://claude.ai/artifact/VTPVvWCQnbCsVTVxgqnppp. Refresh it by hand when he asks; no daily job.

Videos and posts: skill gods-atlas-video, STORY.md first; it holds every video rule. HARD (Mike 12-29: "Show the real layer"): a real layer of ours working, read-outs on, on screen by second 2.
News posts: research-private/posts/HOW.txt. Marketing: .agents/product-marketing.md, then the ONE marketing-skills guide the task needs. The rules above and plan.md win over any skill.
