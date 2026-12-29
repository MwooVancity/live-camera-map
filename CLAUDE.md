# CLAUDE.md: God's Atlas (godsatlas.com)

We host the God's Eye View engine (`gev/`, never edited), free. Start with `plan.md`. Since 12-27 the phase is MARKETING and it never ends: no new features,
layers or pages (plan.md item 7b is the one exception); only broken, legal or security fixes and engine updates.

1. THE LOCAL ENGINE IS THE TRUTH: where our map differs, we are wrong. It may differ only for safety, brand, no-key, or a licence that
   forbids it even with no ads or income, or the engine's own screen is broken (rule 6), or Mike asked for it, each listed in data/engine-differences.json. Every engine /api route is open in the proxy or listed there. Never edit a test to pass it.
2. TEST BY USING each layer on the live map, phone first then desktop: on from its row, go where it has data, tap a thing, press
   every button, tab, filter and slider, off. Not used = "could not test". "Test the layers" means exactly this, as a LOST first-time visitor: a screenshot at each step,
   taps only on what is visible, never knowing where buttons are (owner 12-22). Judge each step on helpfulness: did the visitor get something useful? "It loaded" is not a pass. All layers before go-live; new, changed or differing
   layers after an engine update.
   After an engine update also: tick the changed rows of `ops/reports/control-inventory.md` (add new controls to it), use the
   `lost-visitor-test` skill on what changed, and run Lighthouse on phone. No layer is ready without a looked-at phone and desktop picture beside the engine
   (`node ops/reports/side-by-side.mjs <id>`; engine: `npm --prefix gev run dev`, port 5173, `.env` keys in its environment,
   never written into `gev/`). Say when a test was not done.
3. LIVE since 12-23 (Mike: "go do live, index all the pages"): the map and Sources/About/Privacy are listed; spare hosts stay noindex. Never un-list without Mike.
4. Owner 12-24: a provider that issues us an API key has said yes, even if its general terms ask for written consent (paid stays off). Owner 12-23: an unclear licence stays ON; for licence reasons, off only if the provider says paid or forbids the use (non-commercial: on only while no ads).
   Every source has a row in data/source-permissions.json quoting its terms. Read the newest row before calling a licence closed or unknown.
   A row quoting the provider's own page is SETTLED: never re-read it unless the engine changes that source or the provider writes. Write every result back into the row, the same day. Before any ads or paid feature, switch non-commercial ones off (data/owner-approvals.json).
5. Never commit secrets. Never retry a 429/403. Never replace good data with empty or partial. Never show "God's Eye".
6. Engine fault: one line in plan.md, tell Mike, fix it on our side (owner 12-22: "fix everything that doesn't work"), never by editing gev/; each fix is listed in data/engine-differences.json
   and has a check, so an engine update shows when it stops working. Never block an engine update; red CI is fixed the same day.
7. plan.md is yours to run: add, delete, trim, edit, re-order so Next is in the order you judge smartest (deadlines, go-live blockers, the rest).
   Do it at session start and after every batch, without asking. Never drop an OWNER item or an open engine fault. Deleted text stays in git history.

8. Factory line (owner 12-22: "what would Elon Musk do"): question, delete, simplify, speed up, automate, in that order. Batch changes; finish and test the whole batch before one commit, one checker, one deploy (owner 12-23: stop redoing work).
   Catch faults on push (tests build the map), never first on the live site. Before adding a slow step, delete one. Say how long each step really took.

Delete any other rule or check unless it protects one of these.

Status page (owner 12-24; private, only Mike can open it): https://claude.ai/artifact/VTPVvWCQnbCsVTVxgqnppp, slug
e66f15f6-91d4-4210-b322-368a2780db99. Every open problem and each layer's state; update it after every deploy or fix.
No daily job (Mike dropped both 12-27): refresh it by hand when he asks, and test each engine update by hand (rule 2).

Posts (owner 12-29: news plan, story videos STOPPED): the day's news shown on our map, one picture + one link. Read research-private/posts/HOW.txt first (laptop only). Never start a story video unless Mike asks.
If he asks: Videos ("make the video", "next video", "video N"): skill gods-atlas-video. Its STORY.md is the brain and comes first; then research-private/VIDEO-RECIPE.txt builds it (both laptop only).
Owner 12-28: skills and GitHub repos drive the campaign, not our own rules. Format = skill map-facts (flowith-ai/viral-shorts-kit), research = ig-viral, first line = ig-reel hookscore.py, posting = marketing-skills:social.
Every idea starts from real view counts (godsatlas-promo/machine), is funny, and shows something odd on the map. Never retell, never invent proof. Built with github.com/Vincentwei1021/video-shotcraft: read its README and SKILL first.
hook-pretool.mjs blocks a render without them, STORY.md and a fresh agent's PASS on that exact VIDEO-PLAN.md, and blocks sending a video without a fresh agent's PASS on that exact file (<file>.review.txt; only a sub-agent can write it). Never pitch Mike an idea a fresh agent has not graded (owner 12-28).
Marketing guides: the marketing-skills plugin (github.com/coreyhaines31/marketingskills). Read .agents/product-marketing.md first (laptop only), then the ONE guide the task needs:
clips = :social and :video, Google = :seo-audit then :link-building, a claim on our page = :copywriting. Never all of them; skip their paid tools and partners.
Other social posts: "Next" in plan.md (goal, loop, gate, posting rules), with marketing-skills:launch and :social. Rules 1-5 above and plan.md win over skills.
