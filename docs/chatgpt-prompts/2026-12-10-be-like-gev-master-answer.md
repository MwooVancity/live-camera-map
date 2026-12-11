# ChatGPT answer 2026-12-10 (chat 6b1b581f), saved verbatim

ChatGPT said:
0. What you are really asking

You want God's Atlas to use the actual GEV engine as its visual and interactive standard, rather than continue building an inferior, separate globe that merely displays data points.

You want every one of your 78 data jobs and every relevant engine feature accounted for, with no unsupported claims about what is implemented.

You want a permanent, test-enforced engineering process that identifies missing features, prevents another Overpass-style failure, and tells you what remains unfinished without having to ask.

The intended outcome: a website that combines GEV-quality globe experiences, useful search-indexable pages, reliable and properly licensed live data, and automated proof that each layer genuinely works.

I have opened the master prompt first and inspected both supplied screenshots. They demonstrate the central problem: the site's layer page uses its own dot-based globe, whereas the engine embed uses the engine's own globe rendering and earthquake presentation. The two are not equivalent implementations.

Important findings from the implementation

There is a critical distinction between being registered in GEV, being displayed by GEV, and genuinely matching the presentation of a native GEV layer.

The archived implementation contains 53 generated Data Library entries. Their common exporter:

Converts records into GeoJSON Point features.

Discards the original geometries when making those features.

Uses a generic low, mid, high classification derived from point size.

Exposes only a name, three information fields and a link in the generated feature properties.

Does not transfer the original media, detailed time controls or source-specific sub-layer controls into those entries.

This is an important limitation because the engine's own Data Library code supports considerably richer geometry handling. Its view-bounded dataset renderer explicitly creates separate polygon-fill, line and point drawing sets. The current God's Atlas exporter does not take advantage of that capability.

My preliminary verdict: the build-time injection approach is sound as an integration strategy, but counting injected entries is not sufficient to establish GEV parity. It risks replacing the old dot-globe mistake with a more subtle version: dots rendered by the real engine, but without the presentation and functionality that make GEV useful.

I also found an important counting discrepancy. The supplied layerState.js contains 39 registered layer IDs, not 37. Some are application or scenario features rather than ordinary geographic datasets, so they must be classified rather than silently omitted.

1. A correction that changes the audit

The prompt asks for each of the 37 engine layers in src/data/layerState.js. The archived source actually declares 39 IDs in LAYER_STATE_REGISTRY. I will account for all 39 rather than silently dropping two. I also found that the prompt's LayerRows.vue path is outdated: the file in this archive is engine-gev/src/ui/layerPanel/LayerRows.vue.

There is another important distinction: the engine's Data Library is an opt-in catalogue, not a collection of layers that automatically appear switched on. Its documentation says entries become part of the panel only when a viewer adds them; a shared lib= link is designed to add and switch on the linked entry. The site's layerHash() does construct that share link. That is a valid route into the real engine, but it still needs an end-to-end browser test proving each entry loads and draws correctly.

2. The current “53 added + 6 remaining” count is not a sufficient coverage test

I compared all 78 PARTS jobs against the actual ENGINE mapping, generated Data Library entries, and the website's real LAYERS route list.

Code-level classification

Count

Jobs mapped to a native engine ID

19

Generated God's Atlas Data Library entries

53

Jobs in neither group

6

Total jobs

78

The six not represented by either mapping are aurora, drought, gbif, no2, seaice, and spacewx. ships is already in the 53 generated entries, despite the prompt's description of ships as part of the remaining debt.

More seriously, four of the 19 native mappings do not resolve to an ID in the website's LAYERS list: fires → fire-perimeters, news → news, bikes → bikeshare, and transitus → transit. The current ratchet checks only whether the ID appears somewhere in layerState.js; it does not check that the site's layerUrl() can actually open it. The layer-page template can therefore have no “Open on the 3D globe” link for a job that the ratchet counts as engine-drawn.

The real configured link coverage is therefore 68 of 78 jobs, not 72, before checking whether the data draws or whether the presentation is right. That is still not proof of 68 working layers: the generated links and manifests need browser-level verification.

3. The deeper problem: a matching engine ID is not proof of a matching layer

The route audit exposes a second weakness beyond the four missing routes. layer-looks.test.mjs checks that an ENGINE target is mentioned in layerState.js; it does not check that the target is registered in the website’s one-click LAYERS route, that the right data reaches it, or that the result renders.

For example, heat is mapped to local-firms, but the heat importer produces FIRMS source/count summaries, not a point-by-point set of fire detections. local-firms is the engine’s fire-detection layer. The names being connected does not prove the imported job is what the viewer sees. The same caution applies to the other native mappings: the engine may draw a layer, while the website’s own snapshot job is separate.

A more fundamental correction: the 39 IDs in layerState.js are explicitly described in the source as the canonical URL-serialization registry. They are not a reliable inventory of “the 37 built-in visual layers.” I can audit those 39 state IDs, but the real native-layer inventory must be derived from engine registration and rendering code as well.

4. The six outstanding jobs are not the six described in the prompt

The generated manifest contains ga-ships, so ships are counted among the 53 Data Library entries. The six jobs that actually have neither a native mapping nor a generated entry are:

aurora, drought, gbif, no2, seaice, and spacewx.

They are not all the same kind of problem. gbif, no2, and seaice are image/overlay-style sources; aurora produces a forecast summary; drought produces regional statistics; and spacewx produces index and solar-weather readings. Treating all six as “more points” would be the wrong fix. Ships being counted as an entry is also not the same as having a full native AIS vessel layer: the current generated ga-ships entry is a point dataset, not proof of native vessel tracking and trails.

5. Section 8.1 — Hard rules

The mistake was not a lack of instructions. It was that the instructions did not define a complete, machine-verifiable path from a data job to what a visitor actually sees.

The smallest useful rule set is below. I would make these blocking CI tests, not advice in CLAUDE.md.

For estimated build costs, S means roughly 0.5–1 coding day, M 2–4 days, and L 5–10+ days. These are planning estimates, not measured durations.

Hard rule

Test that enforces it

Past mistake it catches

Cost

1. Every data job must have an explicit, valid engine destination. Every PARTS key must resolve to a native engine layer or a valid Data Library entry, and its website link must resolve to that exact destination.

Extend layer-looks.test.mjs. Read PARTS, ENGINE, LAYERS, the Data Library manifest and token ledger. Assert that every one of the 78 jobs has exactly one declared destination, that the destination exists, and that the corresponding /map/ URL resolves. Fail on missing, duplicate, stale or invalid mappings.

Building 78 pages while some layers never reached the real engine; the four missing direct routes; the misleading six-layer debt count.

M

2. A layer is not done until the real engine visibly renders it. A registry entry or valid manifest is not visual proof.

New Playwright browser test. Open every native route and every lib= token in the actual engine frame. Assert the correct layer is active, data loaded, a non-empty drawing is present, and expected symbols/controls are visible. Capture desktop and phone screenshots. A blank or failed layer is FAIL, not PASS.

The old dot globe passing as a layer implementation; the GEV-first hook requiring only that the agent read an engine UI file; screenshot checks that accepted unavailable content.

L

3. An engine ID must be semantically correct for the data job. The target must render the intended data, not merely have a matching string in a registry.

New mapping contract. Require each native mapping to specify its expected source/data contract and verify a sample of the job’s records appears in the destination layer. For custom entries, verify the token resolves to the intended dataset.

heat → local-firms: the engine target is a fire-detection layer, but the heat importer produces FIRMS source/count summaries, not the fire detections themselves.

M

4. Preserve the source’s geometry and media. Points, lines, polygons, raster imagery and photographs must not be silently converted into points.

New geometry-contract test. Each job declares expected geometry and permitted fallbacks. Compare the input geometry with emitted GeoJSON or tile output. Fail when a polygon or line becomes a centroid without explicit approval. Check that media fields are retained or deliberately exposed separately.

Fire perimeters losing polygon geometry; DWD warning areas being reduced to centroids; camera and storm images being discarded by the generic exporter.

M

5. Validate the data before publishing it.

Extend importer tests with per-source rules for coordinate ranges, (0,0), duplicates, stable IDs, date ranges, impossible values and minimum/maximum bounds. Require a report of rejected rows and reasons.

Argo positions at (0,0); duplicate DWD warnings and news records; meteor magnitudes of -55 passing a one-sided filter.

M

6. Never disguise stale data as current.

New freshness test reads source asof, fetch time, per-source maximum age and last-good snapshot. A successful fetch of an old source record must not reset its age. On failure, retain the last good data, report its age and show a visible stale state.

The travel feed stuck at December 2; layers silently disappearing when stale; users being shown old data as though it were current.

M

7. Rights must be checked at the point an entry is generated. Data permissions and image/media permissions are separate.

Extend engine-layers.test.mjs to check every ID in each job’s perm array, not just the first. Require enabled status, permitted commercial use, no mustNotShip, valid metadata permission or explicit owner authorization, separate image permission, and a real terms/licence URL. Privacy pages cannot substitute for source terms.

Unverified or restricted source material appearing in the engine; future generator changes accidentally adding non-commercial or no-reuse data.

M

8. Upstream requests must follow a documented politeness budget.

Extend politeness.test.mjs. Every importer must declare the permitted host, official terms/policy reference, request count, concurrency, interval, timeout and cache behavior. Assert there is no public Overpass access and no retry of HTTP 429 or 403.

The permanent Overpass IP ban and the earlier bulk-query behavior.

M

9. CI must report the outcome that actually happened. A workflow with failed required steps is not green just because the workflow continued.

Extend hook-truth.test.mjs and workflow tests. Read individual GitHub job and step results, not only the workflow run state. A failed required importer or deployment must produce FAIL or DEGRADED, never PASS. Check server-cron heartbeat and expected scheduled runs.

False-green deployment checks, dropped schedules, and failed importers being allowed to pass through a production workflow without a clear owner-facing status.

M

10. Upstream integration must fail safely when GEV changes.

Extend the immutable-build tests. Test the exact pinned SHA, catalog-injection anchors, token uniqueness, restricted-data stubs, build output and rollback to the previous pin. Run this against the old and candidate engine versions before moving the pin.

A future GEV update breaking the Vite source-replacement injection or restricted-data exclusions.

M

11. The output must fit hosting and phone budgets.

Extend scale.test.mjs; add checks for every generated GeoJSON/tile manifest, file size, feature truncation, total output file count, map load and mobile rendering. Keep the 24 MB/file and 19,000-file ceilings, and enforce the actual deploy-time budget.

32–36-minute deployments, large payloads, slow phones and limits being discovered only after deployment.

M–L

What should be changed in the existing tests

The present tests are useful, but their names can give a misleading impression of how much they prove.

Existing test

What it establishes

What it does not establish

layer-looks.test.mjs

The job exists in layer-index.json; the mapped ID appears in layerState.js; six jobs remain outside the mapping/manifest.

That the route exists in LAYERS, the mapping is semantically right, the correct data reaches it, or the engine actually draws it.

engine-layers.test.mjs

The generated manifests pass the engine validator, the ledger is accepted, and the committed manifest matches the generator.

That the GeoJSON is correct, that media/geometry survive, that data is fresh, or that a browser displays it.

layer-completeness.test.mjs

Jobs, permission rows, page/silo coverage and expected data availability have basic structural consistency.

The visitor-facing drawing, data geometry, duplicate quality, coordinate correctness or actual GEV parity.

duplicates.test.mjs

Duplicate checking for the camera registry.

Duplicate quality for the separate news, dwdwarn and other layer datasets.

politeness.test.mjs

Some upstream and Overpass restrictions are encoded.

That every future importer has a source-specific request budget and a tested no-retry policy.

scale.test.mjs

Some hosting, network and asset constraints are checked.

Full phone performance and every generated layer’s real payload size and rendering cost.

One particularly important weakness: layer-looks.test.mjs checks registry membership using a source-string search. It does not import the actual REGISTERED_LAYER_IDS array or validate the website route. I would replace that string test with real data structures and an end-to-end route contract.

6. Section 7A — Master prompts to run on the coding agent

Use the following shared header with each task prompt. It makes each task operate under the same project constraints.

Shared preamble
Plain text
You are the implementation agent for God's Atlas.

Before working, read:
- our-site/CLAUDE.md
- our-site/plan.md
- our-site/ops/harness/failures.jsonl
- the relevant existing source files and tests
- the corresponding engine-gev documentation and source

Non-negotiable constraints:
- The pinned GEV checkout in gev/ is immutable. Do not edit, reformat,
rename or weaken it. Use the approved build-time additive integration.
- Never query public Overpass. Never retry an HTTP 429 or 403.
- Do not make upstream requests proportional to the number of visitors.
- Use scheduled jobs and static JSON snapshots. No database, site backend
or new recurring spending.
- Respect every source's reuse, commercial, attribution and media terms.
- Paid, non-commercial, no-reuse or unknown permissions mean OFF.
- Do not invent missing information. Use UNKNOWN and explain what evidence
would resolve it.
- Do not declare a layer working because a registry ID or manifest exists.
- Do not declare a task finished because a file was written. Run the tests
and verify the actual result.
- Do not mark WAITING or BLOCKED tasks as finished.
- Do not add unnecessary Markdown documents. Add executable tests and
structured machine-readable reports.
- Preserve existing behavior unless a change is required for this task.

For this task:
1. Inspect the current implementation before proposing a change.
2. Identify the exact files that need changing.
3. Implement the fix and its regression tests.
4. Run the relevant tests and report their actual results.
5. Identify anything you could not verify.
6. List changed files, commands run, test results, remaining gaps and
the next concrete action.

Do not return a plan alone. Make the implementation where it is authorized.
Prompt 1 — Make every layer look and behave like a genuine GEV layer
Plain text
Audit God's Atlas against the actual GEV renderer, not against descriptions
of what GEV supposedly does.

Compare each website layer with the real engine's rendering code:
- marker appearance
- colour and intensity meaning
- line and path rendering
- polygon fill and outlines
- raster and photographic imagery
- labels and annotations
- selection and context cards
- layer-specific legends
- camera positioning and zoom
- visual hierarchy at global and local zoom levels

Do not use the existing LayerGlobe.astro as the definition of success.

For every layer, record:
1. What GEV currently renders.
2. What the website currently renders.
3. What the source data can actually support.
4. The correct GEV rendering primitive.
5. What is missing.
6. The precise implementation path.
7. The screenshot or browser test that proves completion.

Use the actual renderer and its reference screenshots. Produce a per-layer
visual parity matrix. Fix the highest-impact discrepancies and add tests
so that a dot-only page cannot pass as a completed GEV layer.
Prompt 2 — Build the authoritative 78-job integration matrix
Plain text
Create one authoritative mapping for all 78 PARTS jobs.

For every job, identify:
- the original source and its permission IDs
- its actual output shape and fields
- whether it belongs in a native engine layer or the Data Library
- the exact native layer ID or Data Library ID
- the exact token or URL the website uses
- whether a one-click Open on the 3D globe link exists
- whether the route actually resolves
- whether the engine consumes this job's data or independently fetches
a related source
- the expected rendering primitive
- the controls and context-card fields it needs

Do not assume an engine ID is valid merely because the ID appears in
layerState.js.

Find semantic mis-mappings, duplicate mappings, unlinked jobs and entries
that only appear connected because their names are similar.

Add a test that fails if a PARTS job has no valid destination or if two
unrelated jobs are silently mapped to the same engine layer.

Output the complete 78-row matrix and fix the highest-priority false
mappings and missing links.
Prompt 3 — Discover the real native engine layer inventory
Plain text
Do not treat layerState.js as the complete inventory of GEV visual layers.

Trace the actual runtime registration path:
- layer modules
- layer managers
- data-source registration
- UI descriptors
- panel categories
- state serialization
- rendering activation and cleanup

Distinguish:
1. A visual layer registered in the running engine.
2. An ID supported by the share-link serializer.
3. A UI feature or utility that is not a data layer.
4. A Data Library entry.
5. A layer that requires a runtime key or environment variable.

Produce a canonical runtime inventory and reconcile it with
LAYER_STATE_REGISTRY.

For each runtime layer, establish whether God's Atlas can open it directly,
whether it needs manual user activation, and whether it is actually visible.

Add tests that validate the real inventory and prevent the owner from
confusing URL-state support with rendered-layer support.
Prompt 4 — Sub-layers, switches, sliders and controls
Plain text
Audit all GEV-native controls and compare them with the 53 generated
God's Atlas Data Library entries.

For every layer, identify which controls are meaningful:
- independent sub-layer switches
- categories and filters
- severity levels
- segmented selections
- sliders
- ranges
- legend options
- source-specific display modes
- units and thresholds

Do not add controls merely to make a layer look complicated. Derive each
control from the underlying source data and the actual GEV implementation.

Identify which controls the Data Library manifest supports and which require
native GEV functionality that cannot be expressed through its manifest.

Do not invent an undocumented extension point. If the immutable engine
cannot express the required behavior, mark the layer BLOCKED and describe
the approved upstream or architectural route.

Implement supported controls and add tests that prove each control changes
the visible layer correctly.
Prompt 5 — Time, history and playback
Plain text
Audit time support across all 78 data jobs.

For each source, determine:
- whether it provides an event timestamp
- whether it provides observation time
- whether it provides forecast time
- whether it provides historical observations
- whether the seven-day JSON history contains useful data
- whether the engine can display a timestamp, time range or actual playback

Distinguish a last-updated label from a genuine interactive time control.

Never create fake historical playback by repeatedly showing the newest
snapshot. Never reset an old source's asof time merely because it was fetched
again.

Define the time experience appropriate to each layer. Implement only what
the source and engine genuinely support. Show clear timezone, observation
time and forecast validity.

Add tests for timestamp validity, time ordering, stale history and source
failure. Provide a list of layers that cannot honestly offer playback.
Prompt 6 — Context cards, photos and media
Plain text
Audit every layer's context card against the source record and GEV's own
entity-context and card-rendering code.

For each job, decide which information belongs in a useful card:
- title and entity identity
- exact observation or update time
- useful measurements and units
- source attribution
- source record URL
- uncertainty or location precision
- image or video preview
- additional related records

Trace every media field through the importer, GLOBE item function,
Data Library endpoint and engine renderer.

Find fields that are stripped, truncated, turned into plain text or lost
entirely. In particular, verify the optional image/media data that the
current engine-data endpoint does not include in its GeoJSON properties.

Check image rights separately from data rights. Do not show a photo merely
because the metadata itself can be reused.

Make the cards genuinely useful to a visitor, and add tests proving the
card fields and permitted media survive the pipeline.
Prompt 7 — Data correctness and geometry
Plain text
Perform a data-integrity audit of all 78 jobs.

Inspect the full production snapshots, not only three sample rows.

Check:
- invalid latitude and longitude
- (0,0) and other suspicious default coordinates
- duplicate source IDs
- duplicate records with different IDs
- repeated news stories
- duplicate warnings
- out-of-range measurements
- dates in the future
- dates much older than the stated feed interval
- impossible units or conversions
- missing source identifiers
- incomplete or malformed shapes
- silent truncation
- inconsistent counts before and after filtering

Pay particular attention to the reported Argo, DWD warnings, news and
meteor problems.

For each job, define its acceptable data schema and quality thresholds.
Preserve source lines, polygons, tracks and imagery where available.
A centroid fallback must be explicitly approved and labeled as a limitation.

Create repeatable tests and a report containing the rejected count, reasons,
remaining anomalies and the exact source records that need investigation.
Prompt 8 — Freshness, stale data and failure handling
Plain text
Audit the entire data lifecycle from source fetch to the visitor's browser.

For every job, distinguish:
- fetchedAt
- source asof
- observation time
- forecast validity
- last-good snapshot time
- maximum permitted age

Test behavior when the upstream times out, returns an error, returns an empty
dataset, returns old records, or changes its schema.

The system must never:
- replace good data with an accidental empty result
- disguise old data as fresh
- silently hide a layer without explaining why
- claim a failed importer succeeded
- show old data without a visible freshness state

Retain the last good snapshot where appropriate and expose the true age.

Build automated freshness and failure-state tests. Ensure one failed layer
does not corrupt unrelated layers.
Prompt 9 — Third-party server politeness
Plain text
Perform an upstream-source safety audit of every importer and auxiliary
fetch process.

For every external host, read the operator's own usage terms and identify:
- whether automated retrieval is allowed
- published request limits
- user-agent requirements
- authentication requirements
- permitted caching
- commercial restrictions
- required attribution
- contact or bulk-download rules

Do not use public Overpass. Do not retry HTTP 429 or 403. Do not replace
one blocked Overpass host with another unverified public instance.

Define a source-specific request budget and an aggregate per-run budget.
Use scheduled retrieval, shared static snapshots and bounded concurrency.

Create mocked tests proving that 429 and 403 stop immediately, rate limits
are respected, and visitor count cannot cause more upstream traffic.

Produce an OFF/BLOCKED list for any provider whose policy cannot be verified.
Prompt 10 — Licence and redistribution enforcement
Plain text
Audit every source permission used by every job and every generated
Data Library entry.

Inspect all permission IDs for a job, not just the first one.

For each source verify:
- source terms URL
- licence name and version
- commercial use
- redistribution
- modification and derivative data
- attribution requirements
- metadata permission
- image and media permissions
- owner approval where required
- whether permission is still current

The current generator must not substitute /privacy/ for a missing source
licence URL.

Do not set a future reviewed date. Do not call an entry reviewed unless
there is a real review record.

Make manifest generation fail closed for unknown, paid, non-commercial,
no-reuse, disabled or mustNotShip sources.

Implement automated licensing tests and provide a source-by-source list
of VERIFIED, OWNER-APPROVAL REQUIRED, OFF or COULD NOT VERIFY.
Prompt 11 — Phone performance and graceful fallback
Plain text
Audit God's Atlas on a real 390-pixel-wide phone-sized viewport and a
representative lower-powered Android device.

Test:
- initial page load
- engine iframe startup
- WebGL failure
- globe interaction
- layer activation
- camera movement
- marker density
- context-card display
- memory use
- rendering frame rate
- battery-heavy animations
- network transfer
- back navigation and page exit

Do not solve mobile performance by silently using the old dot globe and
calling that GEV parity.

Define an honest fallback when WebGL is unavailable. The SEO page, source
information and usable alternative must still work.

Set actual acceptance thresholds for load time, memory and frame rate.
Capture evidence on desktop and phone, then fix the worst bottlenecks.
Prompt 12 — SEO landing pages and the engine app
Plain text
Design the correct relationship between the indexable layer pages and
the one shared GEV application.

Keep the useful SEO content on the static layer pages:
- distinct title and search intent
- what the layer shows
- meaningful source and methodology explanation
- actual data counts and last-updated time
- limitations and geographic coverage
- source and licence attribution
- useful context and related layers

The real GEV engine must be the authoritative interactive globe.

Remove the impression that a homemade dot canvas is equivalent to the
engine. Decide whether it should be removed or retained only as a clearly
limited, lightweight location preview.

Every supported page must have one verified Open on the 3D globe link.
Do not embed 78 separate heavy engine instances on SEO pages unless there
is measured evidence that this is the better architecture.

Add page-generation, link-resolution, noindex and browser tests.
Prompt 13 — Upstream pin and additive integration
Plain text
Audit the pinned GEV integration and the build-time catalog injection.

The engine checkout must remain immutable.

Inspect:
- ops/upstream-base.txt
- gev-static.vite.config.mjs
- engine-layers.mjs
- the engine catalog and manifest
- token ledger
- restricted-data stubs
- the update workflow
- the sandboxed engine build

Find brittle string replacements, assumptions about module paths, catalogue
ordering, token allocation and build outputs.

Test the current pin and a candidate upstream commit. Prove that:
- our entries are still injected
- no existing manifest is overwritten
- no token collides
- restricted source data remains excluded
- the upstream engine is unchanged
- the site still builds
- the old pin can be restored cleanly

If upstream changes break the integration, keep the old pin and report
the exact failure. Never force an untested update.
Prompt 14 — Deployment speed, schedules and hosting budgets
Plain text
Audit the full build and production deployment.

Measure each stage separately:
- importer time
- camera health time
- engine build
- Astro build
- file generation
- asset compression
- Cloudflare upload
- verification

Keep the current hosting constraints: no new spending, one small Hetzner
server, static JSON, Cloudflare Pages limits.

Determine why production deployments exceed the stated 25-minute budget.
Identify work that can safely be cached or avoided without making the result
stale or inconsistent.

Also inspect the actual GitHub Actions run history. The presence of a cron
expression in YAML does not prove that it ran.

Make a successful deployment require truthful status from required steps.
Add external heartbeat monitoring so a missing scheduled run is reported.

Implement the most valuable safe speed improvements and prove the duration
with real measurements.
Prompt 15 — The permanent missing-work and next-candidate process
Plain text
Build a standing God's Atlas gap audit.

It must inventory all 78 existing jobs, all real engine layers, every
Data Library entry, the source permissions, the current candidate backlog,
the runtime route links and the latest browser verification.

It must identify:
- jobs not represented in the engine
- engine IDs without website entry points
- data that renders with the wrong primitive
- incomplete sub-layer controls
- missing time support
- missing context-card fields or imagery
- licence uncertainties
- stale feeds
- data-quality failures
- mobile or browser rendering failures
- unverified or broken upstream integration
- overdue builds and scheduled runs
- features missing from the next candidate queue

Every item must have:
- severity
- evidence
- source file or test
- owner/action
- status
- how to verify completion

Run it weekly without relying on someone remembering to ask. Never treat
UNKNOWN, WAITING or BLOCKED as complete.

Use JSON and an owner-readable HTML or CI summary, not another document
that can be forgotten. Add tests for the report itself.
7. Section 8.3 — Definition of Done for each layer

I would make this the acceptance checklist in each job's metadata. A layer is not complete because it has a page, a data file or an engine ID.

Data and source
The source is documented, with its actual terms URL and permission IDs.
Every permission ID is checked, not only the first one.
Commercial use, redistribution, metadata and media permissions are allowed.
Source attribution and a link to the original record are available.
The importer has a documented schema and source-specific age threshold.
Coordinates, identifiers, units, timestamps and duplicates are validated.
The last-good snapshot is preserved if a refresh fails.
The true source observation time and fetch time are kept separate.
The full dataset's record count, rejected-row count and truncation status are recorded.
Correct visual representation
The correct primitive is chosen: points, lines, polygons, raster imagery, pictures or charts.
Original geometry is retained where permitted.
A point-only fallback is explicitly approved where geometry cannot be retained.
Marker size and colour have a meaningful, documented interpretation.
The legend matches the meaning of the actual data.
Labels and context cards show useful information with units.
Source-specific sub-layers and filters exist where the data supports them.
Required imagery is actually available and properly licensed.
The layer can be turned on and off in the actual GEV engine.
Time
It displays the genuine source observation or update time.
Forecast validity and observation time are distinguished.
Interactive history or playback is supplied where the source and engine support it.
It does not pretend to have history when only the newest snapshot exists.
Stale data is visible as stale, not silently presented as current.
Website and engine connection
The SEO page has a distinct title, useful description and actual source information.
The page has one working Open on the 3D globe link.
Its direct engine route or lib= share token resolves correctly.
The correct layer is switched on when the engine opens.
The layer is verified in the actual engine, not just in a manifest.
The old dot globe is not counted as a substitute for GEV rendering.
The page explains coverage, limitations, update frequency and source.
Verification and operations
The browser test confirms a visible result with real data.
A desktop screenshot is saved.
A phone-sized screenshot is saved.
A WebGL-unavailable fallback is tested.
No unacceptable console errors or failed data requests occur.
All required tests pass.
The production build and deployment are confirmed.
The live deployment's commit and verification time are recorded.

A layer can be BLOCKED or UNKNOWN, but it cannot be marked DONE until the evidence exists.

A layer that legitimately has no time series does not need fabricated playback. It needs a truthful time card showing the applicable observation or update time and an explanation that historical playback is unavailable.

8. Section 7D — Weekly “what are we still missing?” report

I would build one report called Atlas Gap Report, with a machine-readable result and an owner-readable summary.

Suggested files:

ops/reports/atlas-gap-latest.json

ops/reports/atlas-gap-latest.html

These should be generated outputs, not manually maintained documents. The report should also appear in the GitHub Actions run summary and be kept as a workflow artifact. It should not be published as a public page.

What it reads

Input

What it contributes

ops/importers/layers.mjs and data/layer-index.json

The complete list of 78 jobs, their source definitions and importers.

data/source-permissions.json

All source permission rows, including commercial, metadata and media rights.

data/conditions/layers.json

The actual production snapshots, row counts, timestamps and data quality. This file was not included in this ZIP.

data-sample-3-rows-per-layer.json

Useful for a limited structural check, but not enough to establish full-data quality.

site/src/lib/layer-looks.mjs and site/src/lib/layers.mjs

Native mappings and actual website layer routes.

ops/deploy/engine-entries.json and ops/deploy/engine-layers.mjs

Generated Data Library entries and share-token assignments.

site/src/pages/engine-data/[id].geojson.js

Actual GeoJSON output rules and geometry limitations.

engine-gev/src/data/layerState.js and the runtime layer registration code

Engine state IDs and true engine inventory.

Engine manifest, library renderer and UI files

Supported geometry, display properties and controls.

data/gap-candidates.json

Existing candidate backlog and progress.

ops/upstream-base.txt and build configuration

Pinned GEV revision and integration health.

GitHub Actions run history and production health results

Real importer, build and deployment success, failures and timing.

Browser-test results and screenshots

Whether visitors can actually see the promised layers.

What each weekly report must list

A. The 78 data jobs

One row for every job with:

Source and permission status.

Last successful fetch and actual source asof.

Age and stale status.

Record count and change since last week.

Invalid coordinates, duplicates, outliers and rejected records.

Expected geometry versus actual emitted geometry.

Expected media versus emitted media.

Engine ID or Data Library ID.

Direct link or token.

Browser-test result.

Last successful desktop and mobile verification.

B. The engine inventory

One row per engine layer, showing:

Whether the engine registers it.

Whether the website provides a direct link.

Whether its source is available.

Whether it has source-specific controls.

Whether it has time/history support.

Whether it has been browser-verified.

C. The missing and candidate list

The archive's candidate tracker currently contains 345 rows, not merely 80:

211

Built

89

Candidate

39

Off

6

Approved + blocked

The last box comprises four approved and two blocked. The report should list all candidates, their evidence, licence status, priority, and what is required to move them forward.

D. Reliability and operational status

Include the current pinned GEV SHA, build-injection compatibility, workflow success, scheduled-run heartbeat, deployment duration, Cloudflare file and output counts, and unresolved failures.

When it runs

I would not rely on GitHub's own schedule as the only trigger, because the prompt already documents dropped scheduled runs.

Recommended process:

A server cron triggers a weekly full audit every Monday, Regina time.

GitHub Actions runs the static inventory and browser tests.

A successful run produces the JSON report, HTML summary and CI artifact.

The server-side heartbeat checks that a report was actually produced.

Missing reports or failed required tests generate an alert.

The external server trigger depends on the repository token mentioned in the project plan. Until that token and heartbeat are verified, the report should be marked SCHEDULE NOT VERIFIED.

For practicality, run all 78 static checks every week, all new or changed layer browser checks before deployment, and rotate through remaining unchanged layers in the weekly browser suite. The full 78-layer browser suite should also run before major GEV upgrades and releases.

Statuses must be unambiguous

Status

Meaning

PASS

The check ran and passed with evidence.

FAIL

The check ran and found a defect.

STALE

The data exceeds its allowed age.

UNKNOWN

There is not enough evidence.

BLOCKED

A permission, technical dependency or owner decision prevents completion.

OWNER-REVIEW

The technical evidence exists, but an owner decision is still required.

There should be no WAITING = DONE shortcut.

9. Section 7E — Engine-layer and data-job audit
E1. The 39 IDs in layerState.js

The following table checks the 39 IDs that actually appear in LAYER_STATE_REGISTRY, rather than the 37 cited in the prompt.

Status definitions:

Configured means the site has a direct ID in its LAYERS route list. It does not mean I independently verified the live browser rendering.

Partial means related data, a mapping or manual engine feature exists, but the website does not provide a proven complete direct route or equivalent functionality.

Not integrated means I found no corresponding website integration in the inspected site routing and mapping code. This does not mean the upstream engine itself lacks the feature.

Engine state ID

Status

What the archive supports

air-quality

Partial

ga-airquality exists as a custom point dataset. That is not proof of the native air-quality layer's full source, controls or behavior.

ais-live-vessels

Partial

ga-ships exists, but it is a static point dataset rather than proof of native AIS vessel tracking and trails.

alpr-cameras

Not integrated

No corresponding website job or direct route found.

bhote-koshi-2026

Not integrated

The build explicitly stubs restricted non-commercial Nepal evidence data.

bhote-koshi-locator

Not integrated

Also excluded by the restricted-data stubs.

bikeshare

Partial

bikes maps to this ID, but bikeshare is absent from the site's direct LAYERS list.

cctv

Partial

The camera project exists, and the GEV documentation describes a CCTV pack. The archive does not prove that the website's camera feed is connected to the engine layer.

directions

Not integrated

It is a utility/interaction rather than a corresponding standalone site data job.

drone-airspace

Configured

Direct route in LAYERS; airspace maps here.

earthquakes

Configured

Direct route; quakes maps here.

fire-perimeters

Partial

fires maps here, but this ID is missing from the direct website route list.

flights

Configured

Direct route; flights and cityplanes map here.

gnss-integrity

Not integrated

No corresponding site job or direct route found.

local-dams

Configured

Direct route; dams maps here.

local-datacenters

Configured

Direct route; datacenters maps here.

local-firms

Configured

Direct route, but the mapping from heat is semantically questionable: the heat job is a source/count summary, not the underlying fire-detection records.

military

Partial

milair exists as a custom point dataset, but no direct military route is defined.

military-awareness

Not integrated

No corresponding site job or direct route found.

military-installations

Configured

Direct route.

news

Partial

news maps here, but news is missing from the direct website route list.

radio

Configured

Direct route; radio maps here.

rail

Configured

Direct route; trains and trainsus map here.

recent-imagery

Partial

The map page tells users to enable it manually. No corresponding one-click LAYERS route is defined.

rocket-launches

Configured

Direct route; launches maps here.

s2-ghostmaps

Not integrated

No corresponding site job or direct route found.

satellites

Configured

Direct route; stations maps here.

sea-marks

Configured

Direct route.

shipwrecks

Configured

Direct route; wrecks maps here.

ski-pistes

Configured

Direct route.

street-level

Configured

Direct route.

telegeography-submarine-cables

Not integrated

No corresponding site data job or direct route found.

traffic

Partial

The website has a large road-camera system, but this archive does not prove a complete direct engine traffic-layer integration.

transit

Partial

transitus maps here, but this ID is missing from the direct website route list.

weather-cyclones

Configured

Direct route; cyclones maps here.

weather-lightning

Configured

Direct route.

weather-radar

Configured

Direct route.

weather-satellite

Configured

Direct route.

wildlife-sightings

Partial

ga-inat exists as a custom point dataset, not proof of the native wildlife layer's functionality.

wind

Configured

Direct route; wind maps here.

Counts: 20 configured routes, 11 partial, 8 with no site integration found. These are code-configuration statuses, not live production test results.

There are two different inventories here:

LAYER_STATE_REGISTRY has 39 IDs and is explicitly described in the engine source as the canonical serialization registry.

engine-gev/src/layers/ has 34 top-level module directories in this archive.

Neither count should automatically be treated as the authoritative count of user-facing visual layers. The actual runtime registration and UI descriptor inventory must be established separately.

E2. All 78 website jobs and the visual form they deserve

The following is a recommended visual target, based on the inspected importers, source records and current GLOBE definitions. It is not a claim that the site currently renders these forms.

Legend:

P — point markers.

L — lines, tracks or paths.

A — filled areas or geographic boundaries.

I — imagery, photographs or raster tiles.

C — chart, time series or measurement history.

Current route status:

N — mapped to a native engine ID.

N† — mapped, but the route is missing or the semantic mapping is questionable.

LIB — generated Data Library entry; the current adapter emits Point features.

GAP — no native mapping or generated Data Library entry.

Job

Current integration

Visual target

airports

LIB

P

airquality

LIB

P + C

airspace

N

A

alerts

LIB

P + A*

aqhi

LIB

P + C

argo

LIB

P + L

aurora

GAP

I + A + C

bikes

N†

P

bolides

LIB

P + L

borderwait

LIB

P + C

buoycams

LIB

P + I

caalerts

LIB

P + A*

cityplanes

N

P + L

coral

LIB

P + C

cyclones

N

P + L + A + I

dams

N

P

datacenters

N

P

drought

GAP

C

dwdwarn

LIB

A

emscfelt

LIB

P + C

eonet

LIB

P + A*

epic

LIB

I

evde

LIB

P

evfr

LIB

P

evocm

LIB

P

faastatus

LIB

P + C

fires

N†

A + P + I

flights

N

P + L

floodeng

LIB

P + A*

fuelfr

LIB

P + C

gbif

GAP

I + A

gvp

LIB

P + I

heat

N†

C

heritage

LIB

P

imocams

LIB

P + I

inat

LIB

P + I

jmacams

LIB

P + I

jmawarn

LIB

P + A*

launches

N

P + L

meteors

LIB

P + L + C

milair

LIB

P + L

mines

LIB

P + A*

news

N†

P + C

no2

GAP

I + A

npscams

LIB

P + I

nuclear

LIB

P

nukeout

LIB

P + C

parks

LIB

P + A*

peaks

LIB

P

pegel

LIB

P + C

phenocam

LIB

P + I

ports

LIB

P

powerplants

LIB

P

quakes

N

P + C

radio

N

P

rivercams

LIB

P + I

rivflood

LIB

P + C

safecast

LIB

P + C

seaice

GAP

I + A

ships

LIB

P + L

snowdepth

LIB

I + A + C

sondes

LIB

P + L

spacewx

GAP

C

stations

N

P + L

sun

LIB

I + C

tides

LIB

P + C

trains

N

P + L

trainsus

N

P + L

transitus

N†

P + L

travel

LIB

A + C

tsunami

LIB

P + A*

viewpoints

LIB

P

volcanoes

LIB

P + I

whales

LIB

P + I

wind

N

L + I

wind_us

LIB

P

wmowarn

LIB

P + A*

wrecks

N

P

A* means area rendering should be used only when the source provides usable geographic boundaries and the relevant reuse permissions allow it. Otherwise, show an honestly labeled point with its affected area, not a fabricated polygon.

What this reveals

The 53 generated Data Library entries are all currently built through the same exporter. That exporter:

Calls the site's GLOBE.item() function.

Extracts latitude, longitude, size, title, text lines and link.

Creates a GeoJSON Point.

Uses generic red/amber/blue high, mid, low categories derived from marker size.

Keeps only three information fields and an optional link.

Takes at most 20,000 features.

It does not preserve source lines, polygons, raster tiles or the optional seventh media item returned by some GLOBE.item() functions.

That matters. For example:

fires has polygon-ring information in its importer output, but the generic GeoJSON endpoint discards it.

dwdwarn starts with warning polygons, but the importer calculates a centroid.

buoycams, imocams, jmacams, npscams, phenocam and rivercams are camera/photo-oriented layers, but the generic adapter does not carry their image media into the manifest output.

ships is included as ga-ships, but that is not equivalent to native moving-vessel rendering with tracks.

aurora, drought and spacewx have no Data Library entry. Their current imported structures are not equivalent to a set of spatial point features.

gbif, no2 and seaice are overlay-style data and are not included because the generator requires GLOBE[id].item.

The engine itself is not restricted to points. Its Data Library documentation describes vector datasets and raster tiles. Its localGeojsonCore.js recognizes Point, MultiPoint, LineString, MultiLineString, Polygon, MultiPolygon and GeometryCollection.

The limitation is the current exporter and manifest choices, not the engine's basic ability to accept non-point geometry.

Licence issue that should be fixed before expanding the 53

There is another concrete issue in engine-layers.mjs.

The generator selects only the first permission ID in PARTS[id].perm, does not enforce the permission flags when generating the manifest, and substitutes the site's privacy page when it cannot find a source terms URL.

In the first permission row used for the 53 generated entries:

40 are marked allowed_per_doc, with metadata permission allowed.

10 are allowed_per_doc, with needsHumanReview: true.

3 are allowed_per_owner, with metadata permission unverified.

All 53 are currently marked enabled: true and mustNotShip: false.

The three owner-only/unverified metadata cases are airquality, aqhi and caalerts. They need an explicit permission decision under the stated rule that unknown permission means OFF.

Eight generated entries fall back to https://godsatlas.com/privacy/ as their licence URL:

airquality, aqhi, caalerts, eonet, powerplants, tides, viewpoints, and whales.

That is not a source terms page. The generated entries also all carry reviewed: "2026-12-11", which is future-dated relative to the archive date of December 10, 2026. A generated future review date is not evidence of a completed review.

10. Section 8.4 — Verdict on the recommendation

Your recommendation is directionally correct:

Every layer opens in the real engine; the pages are the search-friendly front door; each page has one “Open on the 3D globe” button.

I would keep that architecture. It separates the two jobs properly:

The static layer page explains the data, source, methodology, freshness, coverage, limitations and related content for search visitors.

The one shared GEV application provides the actual interactive globe and layer controls.

A share link turns on the chosen Data Library entry in the engine.

The Data Library is a reasonable way to add many well-behaved vector datasets without editing the pinned engine checkout. The lib= approach is especially promising because the engine's own documentation says shared links can add and switch on the referenced entry.

But I would change four things before treating the approach as the solution.

1. Do not count an engine ID as a successfully integrated layer

The present ratchet has the wrong definition of success.

A job should count as engine-drawn only after its full route works, the correct data reaches the intended layer, and the engine visibly draws the expected representation.

The current count of 19 native mappings is not 19 verified native integrations. Four have no matching ID in the site's direct LAYERS list. The heat → local-firms relationship is another example of why a matching ID does not prove a correct data mapping.

The replacement ratchet must track all 78 jobs individually and test their actual destinations.

2. Do not force every job into a generic point dataset

Use the Data Library according to the data:

Vector points, lines and areas should use the corresponding GeoJSON geometry.

Raster layers should use the supported tile entries where permitted.

A time-series-only source should be a chart or a properly linked spatial/time representation.

Photo and webcam sources need a proper image/card path with separate media rights.

Layers that require native controls or animation beyond the supported manifest should be blocked until there is a valid engineering route.

This is important because the Data Library supports dataset, tiles and pack. The provider-style extension is explicitly not supported by the inspected engine version. A generic manifest cannot create every custom renderer or control that an engine-native feature has.

3. Resolve the immutable-engine conflict explicitly

There is a genuine architecture conflict in the stated goal.

The owner wants every layer to have a switch, a beautiful globe visualization and time functionality. The engine must remain immutable. The current Data Library is limited to its supported manifest types and display properties; it does not provide arbitrary native per-layer controllers or time sliders.

That means some jobs can be integrated through an additive Data Library manifest, but others may require a change to the upstream engine or a supported extension point.

There are three honest options:

Keep GEV immutable and accept only the behaviors its Data Library can express.

Request or contribute the missing functionality upstream, then move the pinned revision after the full test gate passes.

Get explicit owner approval for a separate, maintained extension architecture that does not modify the pinned checkout.

Do not pretend that adding a new GeoJSON manifest implements native GEV controls.

4. Remove the fake visual standard

The existing 2D dot globe can be removed from the layer page or retained only as a deliberately limited location preview. It must not be counted as GEV parity.

The strongest version of the site is:

Useful, fast, indexable static pages.

One verified route to the real engine.

Actual GEV visualizations and controls.

Clear source, timestamp, attribution and limitations.

A weekly automated report that shows every missing or unverified capability.

My overall verdict: keep the page-to-engine architecture, but do not accept the current 53-entry implementation as completion. It is a useful first integration mechanism, not a complete GEV replacement. The major engineering work remains in geometry preservation, semantic mapping, layer-specific rendering, browser proof, time and media support, and permission enforcement.

11. Section 9 — GAP CHECK

These are the missing facts that could materially change the architecture or completion verdict, ranked by importance.

Rank

Missing fact or risk

Why it matters

How to check

1

The actual map-params.mjs source is absent from the ZIP.

The map page imports it for default engine state, query parsing and hash construction. I cannot verify that all direct links and library links are correctly converted into the final engine URL.

Open our-site/site/src/lib/map-params.mjs in the actual repository. Inspect defaultGevHash, parseMapParams and gevHash. Then run Playwright against direct layer= and lib= URLs.

2

Whether commit 017c577 actually deployed successfully.

The prompt says the new build was still deploying. The archive does not establish that the new manifest entries reached production or that the engine loaded them.

Inspect GitHub Actions run 48692118505, its individual job and step outcomes, deployed commit SHA, Cloudflare Pages deployment and the production /map/ page.

3

The full production data snapshot is missing.

The ZIP contains a three-row-per-layer sample, not the full data/conditions/layers.json snapshot described in the prompt. Three rows cannot prove the duplicate, outlier or coordinate problems across the complete datasets.

Export the current full data/conditions/layers.json and run per-job data-quality checks. Include row counts and rejected rows in the report.

4

The authoritative live engine inventory.

layerState.js holds 39 serialization IDs, not the 37 claimed in the prompt. The engine also has 34 top-level src/layers directories. Neither number alone settles which user-facing runtime layers are actually registered.

Trace the engine's actual layer managers, module registration and UI descriptors. Build an inventory from runtime registration, not from the serializer.

5

Original geometry for all source feeds.

The importers and three-row samples do not establish the complete geometry and media available at source. This determines whether the correct result should be points, lines, areas or imagery.

Inspect the full snapshots and original source response schemas, especially fires, DWD warnings, alerts, flood warnings, mines, travel and wildlife overlays.

6

Official terms and rate limits for every external source.

The permission ledger is not a substitute for reading each provider's actual terms. The generator also selects only the first permission ID.

Audit every original provider's terms and usage page. Check all IDs in every PARTS[id].perm array and separate metadata from media rights.

7

What “time card” means.

A timestamp label, a historical timeline and a live playback slider are different requirements. Some jobs have no spatial time series.

Have the owner choose whether each layer needs a last-updated label, a history chart or interactive playback. Never fabricate playback where the source lacks history.

8

Which Data Library features can meet the visual requirement without custom code.

The current manifest supports datasets, tiles and packs, but not arbitrary provider-defined controls. This may block some layers under the immutable-engine rule.

Prototype one real line dataset, one polygon dataset, one tile layer and one complex time-controlled layer on the pinned engine. Compare actual output and controls.

9

Actual production browser behavior on phones.

The screenshot is desktop-sized. It proves neither phone performance nor the behavior of the full 3D engine on a lower-powered device.

Test on a physical Android phone and a 390px viewport. Capture load time, memory, FPS, console errors, WebGL failure behavior and layer interaction.

10

The real build output and current size of all 53 datasets.

The source prompt cites files up to 7.4 MB, but the ZIP does not include the emitted production build for a fresh independent size audit.

Build the production artifact and measure every output file, total file count, transfer size and compressed size.

11

The actual GitHub schedule history.

Workflow YAML shows configured schedules, not the number that actually ran or succeeded. The claimed 2/48 and 1/8 rates cannot be independently established from this archive.

Retrieve actual GitHub Actions run histories and compare scheduled runs, successful importer runs, deploys and missed heartbeat windows.

12

Whether the Hetzner trigger and token are configured.

The report design depends on a reliable external trigger, but the prompt says the owner still needs to add a token.

Inspect server cron, its last successful execution, credential configuration and the last GitHub workflow_dispatch response. Never expose the token.

13

The exact scope and priority of the next candidate batch.

The candidate tracker contains 89 candidate rows, not an exactly defined batch of 80. The order should be based on value, source permission, reliability and visual feasibility.

Review data/gap-candidates.json with the owner. Agree on the next 10–20 candidates and the evidence required for each.

14

Whether the SEO pages have actually launched and been indexed.

The prompt says the website is not yet indexed and is noindex until launch. Without launch and crawl evidence, the value of the proposed SEO front door cannot yet be measured.

Verify the LAUNCH variable, robots rules, sitemap, canonical URLs, Search Console indexing and live page content.

15

Whether the camera feed is connected to the engine's CCTV pack.

The site and engine both have camera functionality, but the ZIP does not prove their complete integration.

Inspect the actual production engine environment and its CCTV configuration. Open a camera record from the globe and verify that the correct camera and source link appear.

The assumption most likely to be wrong

The most dangerous assumption is that layerState.js is the authoritative list of 37 visual engine layers, and that having one of those IDs in the ENGINE mapping means the job is drawn by GEV.

The code itself describes LAYER_STATE_REGISTRY as the canonical URL-serialization registry. It has 39 entries. The current test only checks that a mapped ID occurs in that registry. It does not prove that the actual engine consumes the job's data, that the route exists, or that the viewer sees the right visualization.

That is the assumption I would remove first.

12. Files opened and inspected

I opened the master prompt first, then the two screenshots, then the source files used for this audit.

Master prompt and screenshots

our-site/docs/chatgpt-prompts/2026-12-10-be-like-gev-master.md — read in full.

screenshots/1-our-layer-page-dot-globe.jpg — inspected.

screenshots/2-engine-embed-earthquakes.jpg — inspected.

Website files

our-site/CLAUDE.md

our-site/plan.md

our-site/FILE-TREE.txt

our-site/data/layer-index.json

our-site/data/source-permissions.json

our-site/data/world-coverage.json

our-site/data/gap-candidates.json

our-site/data-sample-3-rows-per-layer.json

our-site/ops/upstream-base.txt

our-site/ops/importers/layers.mjs

our-site/ops/deploy/engine-layers.mjs

our-site/ops/deploy/engine-entries.json

our-site/ops/deploy/gev-static.vite.config.mjs

our-site/ops/deploy/build-static-map.mjs

our-site/ops/deploy/build-map-sandboxed.sh

our-site/site/src/lib/layer-pages.mjs

our-site/site/src/lib/layer-looks.mjs

our-site/site/src/lib/layer-single.mjs

our-site/site/src/lib/layers.mjs

our-site/site/src/components/LayerGlobe.astro

our-site/site/src/pages/layers/[silo]/[layer].astro

our-site/site/src/pages/map/index.astro

our-site/site/src/pages/engine-data/[id].geojson.js

Harness, tests and workflows

I opened the 18 files in our-site/.github/workflows/, including production.yml, health.yml, map-freshness.yml, gev-update.yml, site.yml and tests.yml.

I also opened these relevant harness files:

our-site/ops/harness/failures.jsonl

our-site/ops/harness/rules.mjs

our-site/ops/harness/hook-prompt.mjs

our-site/ops/harness/hook-pretool.mjs

our-site/ops/harness/gev-first.mjs

our-site/ops/harness/hook-truth.mjs

our-site/ops/harness/five-step-gate.mjs

our-site/ops/harness/ci-state.mjs

our-site/ops/harness/gev-first.test.mjs

our-site/ops/harness/hook-truth.test.mjs

our-site/ops/harness/politeness.test.mjs

our-site/ops/harness/scale.test.mjs

I read all 41 files in our-site/tests/registry/, including layer-looks.test.mjs, engine-layers.test.mjs, layer-completeness.test.mjs, duplicates.test.mjs, eligibility.test.mjs and importers-listed.test.mjs.

Engine files

engine-gev/README.md

All 29 Markdown files in engine-gev/docs/

engine-gev/src/data/layerState.js

engine-gev/src/library/manifest.js

engine-gev/src/library/catalog.js

engine-gev/src/library/layers.js

engine-gev/src/library/controller.js

engine-gev/src/library/formats.js

engine-gev/src/ui/layerPanel/LayerRows.vue

engine-gev/src/render/cesium/draw.js

engine-gev/src/data/localGeojsonCore.js

I did not read all 868 files under engine-gev/src/; I read the engine documentation and the source paths needed to examine layer state, Data Library validation, rendering, controls and the website integration.

Files named in the prompt that could not be opened at the specified path

engine-gev/src/ui/views/panels/LayerRows.vue does not exist at that path in this archive. The actual file is engine-gev/src/ui/layerPanel/LayerRows.vue, which I opened.

our-site/site/src/lib/map-params.mjs is imported by the site's map page but is absent from the archive.

[cut off here: this tool result is too long to check for sensitive data, so what follows is left out. Read a smaller part.]


Tab Context:
- Executed on tabId: 755503185
- Available tabs:
  • tabId 755503185: "Review GEV Globe Implementation" ("https://chatgpt.com/c/6b1b581f-8c50-83e8-9073-35f8c5d6e583")
## Claude's check of this answer (2026-12-10, read in full, 2,129 lines)
- VERIFIED (node check of site/src/lib/layers.mjs LAYERS): fire-perimeters, news, bikeshare, transit had no one-click route. Fixed: removed from ENGINE; test now requires a route.
- VERIFIED (data/conditions/layers.json heat rows = {source, n}): heat -> local-firms was wrong. Removed.
- VERIFIED (engine-entries.json): 8 entries used /privacy/ as licence URL; only perm[0] checked (11 jobs have several). Fixed: generator fails closed on every row.
- VERIFIED: ships was in the 53; my "6 left incl. ships" was wrong. True debt now 18.
- NOT MATERIAL: "reviewed 2026-12-11 is future": CI ran at 2026-12-11 UTC. Replaced anyway by the licence row's real review date.
- VERIFIED: tokens shifted when entries were removed. Fixed: ledger is permanent (ops/deploy/engine-entries.json keeps every id's token).
- OPEN (plan.md): geometry kept (lines/areas/pictures), browser test of every route and lib= token, data validation per job, weekly gap report, upstream pin test, phone test.
