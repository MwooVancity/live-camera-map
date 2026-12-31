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
   c. One in, one out: the count of our own changes (42 on 12-30) may only go down; a test holds the number from the first deletion on. A new idea of mine is not a reason; Mike asking is, and he is told what it moves away from.
   d. After every engine update, look at each of our fixes beside the untouched engine: fixed upstream or matching nothing = deleted the same day.
   e. Found bugs are worked one by one, worst first, in a written list. Done = a picture of it right on the live site. None is skipped or dropped without a reason Mike can read. "Tested" names the layer and the picture.
   f. ONE bug loop (Mike 12-30), research-private/layer-audit/fix-loop.js, on Anthropic's own skills only: webapp-testing, design-critique, accessibility-review, ux-copy, debug (github.com/anthropics). No other bug hunt, audit plugin or tester; `lost-visitor-test` is only the list of what annoyed Mike.
   An engine update reaches visitors only after Claude has used it on the map (Mike 12-30; replaces "never block an engine update"). gev-update is switched off on GitHub until it only reports.
7. plan.md is yours to run: add, delete, trim, edit, re-order so Next is in the order you judge smartest (deadlines, go-live blockers, the rest).
   Do it at session start and after every batch, without asking. Never drop an OWNER item or an open engine fault. Deleted text stays in git history.

8. Factory line (owner 12-22: "what would Elon Musk do"): question, delete, simplify, speed up, automate, in that order. Batch changes; finish and test the whole batch before one commit, one checker, one deploy (owner 12-23: stop redoing work).

Delete any other rule or check unless it protects one of these.

Status page (owner 12-24; private, only Mike can open it): https://claude.ai/artifact/VTPVvWCQnbCsVTVxgqnppp, slug
e66f15f6-91d4-4210-b322-368a2780db99. Every open problem and each layer's state; update it after every deploy or fix.
No daily job (Mike dropped both 12-27): refresh it by hand when he asks.

Videos and posts (owner 12-29, after refusing eight videos): skill gods-atlas-video, STORY.md first (the brain: five research jobs, laptop only), research-private/VIDEO-RECIPE.txt builds it.
HARD RULE (Mike 12-29: "Show the real layer. Make that a hard rule"): every video shows a real layer of ours working, as the site draws it with its read-outs, on screen by second 2.
Never switch layers off for a clean picture: a bare satellite photo is any map. hook-pretool.mjs blocks a render or a send without it.
Its six questions come before any work, one "no" kills the idea: who gets it and what do they type; does the story die without OUR LAYER; who could lose what; one open question, answered;
is the viewer inside it (real footage, real voices, POV, never an icon on a line); true and sourced. Order: idea in one line, rough first 5 s to Mike, then the rest. Real voices before computer voices.
A reviewer's PASS means no mistakes, never "it will work". Only watch time at 5 s and sends per view decide. News posts: research-private/posts/HOW.txt. Built with video-shotcraft (README and SKILL first).
hook-pretool.mjs blocks a render without them, STORY.md and a fresh agent's PASS on that exact VIDEO-PLAN.md, and blocks sending a video without a fresh agent's PASS on that exact file (<file>.review.txt; only a sub-agent can write it). Never pitch Mike an idea a fresh agent has not graded (owner 12-28).
Marketing guides: the marketing-skills plugin (github.com/coreyhaines31/marketingskills). Read .agents/product-marketing.md first (laptop only), then the ONE guide the task needs:
clips = :social and :video, Google = :seo-audit then :link-building, a claim on our page = :copywriting. Never all of them; skip their paid tools and partners.
Other social posts: "Next" in plan.md (goal, loop, gate, posting rules), with marketing-skills:launch and :social. Rules 1-5 above and plan.md win over skills.
