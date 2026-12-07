# ChatGPT answer 2026-12-07 (chat 6b16e669)

Create Rival Audit Checklist
You said:
# ChatGPT packet: make the rival audit checklist exhaustive - 2026-12-07

## 0. FIRST, before you answer
Restate in 3 lines what I am really asking and the outcome I want. If anything is ambiguous, say what you would ask the owner.

## 1. OWNER SAID (verbatim, 2026-12-07, typos kept)
> "Didn't you already double check how every layer was used in God's View.ai the last time we signed in? Where is that file already saved? You should already know all this."
> "Ask ChatGPT what else is missing to be an exhaustive list of everything, literally everything that you can think of. Tell them I'm pissed and give them reasons why."
Earlier today: "I don't understand these tables." / "The interactive map was way better looking. This is not interactive." / "Double check the entire site after. I'm pretty sure you fucked up a lot." / "We shouldn't have had this issue before."

## 2. THE OWNER IS ANGRY. WHY (honest list of what the AI agent, Claude, did wrong today)
1. Built two data blocks (US drought, felt earthquakes) as raw tables (columns "D0+ D1+ D2+ D3+ D4") without asking what a visitor wants. Owner could not understand them.
2. Then replaced them with a flat static US map picture and cards, when the product's strength is an interactive 3D globe (the open-source God's Eye View, "GEV", which the site embeds; its HUD/terminal look is the brand). Owner: "The interactive map was way better looking."
3. Never checked how the competitors show the same data before building. GodsView AI (godsviewai.com) shows drought as a globe layer ("Drought & soil moisture, NASA SMAP / U.S. Drought Monitor", paid Plus tier). Claude only found that after building.
4. Claimed no memory: the owner believed a full per-layer competitor audit existed. It did not. What exists: an Argos Atlas signed-in review (2026-12-06, right-rail layer list + item cards + paywall, but not how each layer is drawn) and a GodsView AI teardown (2026-11-28, desktop only, not signed in, "115 layers", pricing, 31,851 SEO pages). No per-layer, per-visual record for any rival.
5. A project rule "GEV first: read gev/src/ui before a style change" existed, but its machine gate only checks that some GEV file was opened in the last 2 hours. Claude opened a logic file, passed, and built in a different style.
6. Repeated pattern: data-first building, screenshots only after, rules that are checked mechanically but not followed in spirit.

## 3. GOAL
God's Atlas (godsatlas.com): free, no-account atlas of 23,000+ official road cameras and live world layers (weather, quakes, fires, space, ships, flights) on a 3D globe built on open-source God's Eye View. Must beat argosatlas.com, godsviewai.com and godseyeview.space on user value. Static Astro site + globe at /map/. Earns from ads/search later; noindex now.

## 4. WHAT WE ARE ABOUT TO DO
The owner will sign in to GodsView AI in Chrome. Claude will then audit it and save docs/research/2026-12-07-godsviewai-layers.md. Same checklist will be reused for Argos Atlas (only from owner-provided access; we must not crawl argosatlas.com because its robots.txt forbids it) and godseyeview.space, and for our own site.
Claude's draft checklist, per layer:
- name, category, free or paid, default on/off
- how it is drawn on the globe/map (dots, sized dots, heat, shaded areas, lines, icons, animation), colours, legend
- what a tap/click shows (card fields, links, actions)
- time controls (live, history, playback), update rate shown
- source credit shown
- phone and desktop screenshots
Plus per site: layer panel layout, search, onboarding, paywall points.

## 5. HARD CONSTRAINTS
- Never type passwords, never solve CAPTCHAs; owner signs in.
- Copy ideas and UX only, never code, images, text, logos.
- Licences: every data source we use must be licensed for commercial use; "public" is not licensed.
- gev/ code is immutable; site look must match GEV's HUD/terminal style.
- Phone first (390 px), 44 px targets, reduced motion.

## 6. MY QUESTION
A. What is MISSING from the draft checklist so it is truly exhaustive, "literally everything", for auditing a live-map competitor (per layer, per item card, per page type, per flow, per device, per account state, performance, accessibility, SEO, monetisation, trust/legal, data freshness, error/empty states, sharing/embeds, notifications, AI features, languages)? Give the full checklist as a numbered list grouped by area, each item one line with what to capture (screenshot / measurement / note).
B. What should the audit file look like so the agent can never again "forget" it (structure, where saved, how it is used before every build)? Keep it practical: one file per rival plus one comparison table?
C. What process change would stop the failures in section 2 without heavy gates (the owner rejected mechanical restrictions: "I just want you to actually think before you build")?
D. Name the 10 things to capture first if time is short.

## 7. WHAT I WANT BACK
1. Restatement. 2. GAP CHECK. 3. A, B, C, D in order, deliverable first, then short reasons. Mark guesses as UNVERIFIED.

## 8. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
Show more
Worked for 3m 3s
ChatGPT said:
1. Restatement: what you're actually asking

You want a genuinely exhaustive competitor-research system that records how every layer, data item, interaction and user journey is presented across God's Atlas and its competitors.

You want Claude to retrieve and use that research before designing anything, rather than inventing a presentation, building it, and discovering afterward that competitors already do it better.

The desired outcome is a visually excellent, phone-first God's Atlas that beats competitors on usefulness, presentation, trust and coverage without changing GEV or violating licensing restrictions.

2. GAP CHECK

I checked the available saved project materials, including the December 7 data-design discussion and the December 6 World Situation Monitor plan.

Important finding: I have not found evidence of the comprehensive per-layer competitor audit you expected. The available research does not establish that anyone previously documented every layer's visual representation, item card, interaction and account-state behaviour.

There is a distinction between remembering that a competitor was reviewed and having a reusable, evidence-backed audit of its actual interface.

Ranked missing information

Priority

	

Missing information

	

Why it changes the verdict

	

How to check




1

	

Original December 6 Argos signed-in screenshots and notes

	

Determines exactly what was inspected versus what was assumed

	

Search docs/research/, docs/competitors/, and Claude Code history




2

	

November 28 GodsView AI teardown's actual file path and full contents

	

Establishes which features, pricing and layers were previously recorded

	

Search docs/research/ and the project conversation archive




3

	

Complete GodsView AI layer inventory after signing in

	

Marketing's layer count may differ from usable, selectable layers

	

Owner signs in; capture every category and expand every group




4

	

GodsView AI account entitlements

	

Determines what free users can actually see, select and interact with

	

Record logged-out, free-account and paid-account states where legitimately accessible




5

	

Exact GEV implementation and visual capabilities

	

Determines what can be reproduced around the globe without modifying immutable code

	

Inspect gev/src/ui, its layer registry and rendering components




6

	

Current God's Atlas complete layer inventory

	

Needed to compare competitor coverage against actual shipped, working and licensed layers

	

data/gap-candidates.json, data/source-permissions.json, and /layers/




7

	

Existing homepage and mobile screenshots

	

Prevents repeating the failed map-picture/card redesign

	

Capture production preview at 390 px and desktop




8

	

Actual source licensing and permission status for proposed additions

	

A competitor's public layer does not establish commercial reuse rights

	

data/source-permissions.json and original provider terms




9

	

Browser/device test environment

	

Performance and interaction comparisons are meaningless without matching conditions

	

Record browser, OS, device, viewport, network and account state




10

	

Competitor feature and data freshness measurements

	

A displayed layer count doesn't establish that its data is working or current

	

Capture source timestamps, retrieval times, observed refreshes and error states

Two additional risks

Risk 1: Treating a feature's existence as proof of its quality.

A competitor may advertise a layer that is unavailable, broken, paid, visually poor, geographically incomplete or stale. Every such distinction needs to be recorded.

Risk 2: Treating every competitor feature as something God's Atlas should build.

The project needs an advantage, not feature imitation. Each proposed feature still needs a user problem, lawful data source, useful presentation and measurable advantage.

The assumption most likely to be wrong

The assumption that the old competitor research contains a comprehensive visual audit simply because somebody previously signed in and looked around.

The available evidence supports a more limited conclusion: an Argos interface review and a GodsView AI teardown existed as separate research activities, but neither has been established as a complete per-layer visual audit.

File-location qualification: I found the December 7 packet and the December 6 World Situation Monitor plan in the available Library. I did not establish a verified path for the two original competitor-review documents. I will not invent one or claim that a missing document is saved.

Fresh verification that changes the audit

There is already useful information available publicly on GodsView AI, but it is not a substitute for inspecting its signed-in interface.

Its current pricing and methodology pages document several things your draft does not explicitly cover:

Free, Plus, Pro and Agent product tiers, with different features, data access and tools.

Advertising and a 30-minute viewing limit on the free offering.

Alerts, saved boards, comments, exports, an AI agent and remote map control.

Different refresh schedules by data source.

Stale-data handling, provider limitations and geographic coverage gaps.

Differences between observed data, model forecasts, calculated positions and static reference data. 
GodsView
+2

One particularly important detail: the public pricing page has an inconsistency worth testing. Its introductory Free description advertises no-account access, while its FAQ says the live map requires a free account. Capture the actual logged-out behaviour rather than trusting either statement. 
GodsView
+1

The public God's Eye View guide also distinguishes underlying map imagery (map stacks) from actual data layers, and documents keyboard controls, independent layer stacking, object selection, camera controls and optional voice interaction. Your audit needs to capture those surrounding controls, not just the overlay itself. 
22 Layers, Keyboard Controls & Voice
+1

This is exactly why counting layers is inadequate.

3. A. The exhaustive competitor audit checklist

The following is the proposed master checklist. Each applicable item should result in a screenshot, measurement, written observation or an explicitly recorded UNVERIFIED.

Evidence rule: distinguish what the competitor claims, what the interface visibly shows, what you personally tested and what you independently measured. Never turn a marketing claim into an observed fact.

1. Complete layer inventory and classification

Master inventory — screenshot every layer category and record every selectable layer's exact displayed name.

Layer hierarchy — capture parent categories, nested groups, sublayers and collapsible sections.

Layer aliases — record alternate names, abbreviations, technical names and user-facing descriptions.

Layer counts — record advertised count versus actual selectable count.

Hidden layers — search for layers available only through search, secondary menus or other pages.

Default state — capture whether each layer starts enabled, disabled, unavailable or remembered from a previous session.

Availability — record free, paid, account-required, geographically restricted, disabled or experimental status.

Dependencies — identify required API keys, basemap selections, other layers, permissions or configuration.

Layer groupings — record whether competitors organize by subject, activity, geographic scope, source or user purpose.

Layer discoverability — measure how many actions are needed to locate and activate each layer.

Layer search — capture autocomplete, synonyms, filtering, search results and zero-result behaviour.

Layer sorting — record alphabetical, popularity, relevance, custom and recently used ordering.

Layer descriptions — record explanatory text, units, time ranges and coverage explanations.

Layer badges — record LIVE, NEW, PRO, BETA, STALE, experimental and other status indicators.

Layer conflicts — test what happens when mutually incompatible layers are enabled together.

2. Individual layer rendering and visual design

This is the most important section for preventing another design failure.

Default globe appearance — screenshot the layer in its initial geographic view.

Geometry type — record points, clusters, sized circles, polygons, heatmaps, paths, lines, 3D objects, imagery or raster overlays.

Marker design — capture marker shape, icon, size, outline, opacity, colour and visual hierarchy.

Visual encoding — explain exactly what colour, size, height, orientation and animation communicate.

Colour legend — screenshot the full legend, units, scale, thresholds and category meanings.

Colour accessibility — inspect contrast, colour-blind differentiation and whether colours remain distinguishable against the basemap.

Density management — test clustering, aggregation, sampling and disappearing-marker behaviour.

Zoom-dependent rendering — capture the same layer at global, continental, regional and local zoom.

Globe orientation — test appearance when rotating, tilting and viewing from the horizon.

Depth representation — establish whether objects are positioned at actual altitude, depth or only on the surface.

Polygon behaviour — record boundary rendering, fill opacity, outlines and overlapping areas.

Line rendering — record direction, width, colour, animation and line simplification.

Image overlays — capture raster resolution, tile transitions, opacity and missing tile behaviour.

Animation — record movement, trails, blinking, pulsing, playback and animation speed.

Labels — capture what labels appear, their visibility thresholds and collision handling.

Layer overlap — screenshot the appearance of two, three and several simultaneous layers.

Z-order — document which layer draws above another and whether this can be changed.

Opacity controls — record transparency sliders and default values.

Visual filters — document how filters change markers, regions and data density.

Dynamic scaling — establish whether markers maintain screen size or geographical size as the globe zooms.

Loading sequence — capture skeleton, initial markers, progressive loading and fully rendered appearance.

Rendering limits — observe maximum displayed records, performance degradation and any truncation.

Visual distinction — record what makes the layer immediately understandable without opening an item card.

Mandatory additional evidence: for each layer, capture one screenshot at 390 px and one desktop screenshot, with the actual layer enabled on the interactive globe. A generic thumbnail does not count.

3. Individual data items and information cards

Selection interaction — record whether tapping, clicking, hovering or long-pressing selects an object.

Selection feedback — capture highlighting, animation, pinning and deselection.

Card presentation — screenshot the complete item card, including any scrolling content.

Card positioning — record bottom sheet, floating panel, sidebar, popup or full-screen presentation.

Primary information — record every displayed field and its ordering.

Secondary information — record expandable fields and additional technical information.

Units — capture how measurements and geographic coordinates are presented.

Timestamps — distinguish event time, observation time, publication time, provider update and last retrieval.

Identity — record unique identifiers, operator, agency, registration or event name where available.

Location — record geographic precision, coordinates, locality and country.

Context — establish whether the item includes severity, confidence, status, historical context or nearby events.

Source attribution — capture agency, provider name and source link.

Evidence — record attached imagery, documents, reports, photographs or news references.

Related items — test connections to nearby cameras, other incidents, flights, vessels or infrastructure.

External actions — record provider links, tracking links, websites, directions and other actions.

Internal actions — capture follow, bookmark, track, zoom, replay, inspect and other available actions.

Card state changes — test updated, selected, pinned, saved, dismissed and unavailable states.

Multiple selection — establish whether multiple objects can be compared or selected together.

Card accessibility — test readable text, scrolling, focus order and keyboard operation.

Phone presentation — capture whether the card obscures too much of the globe at 390 px.

Uncertainty — record which details are estimates, predictions, unverified reports or unavailable.

Information hierarchy — identify what a visitor understands in the first three seconds of opening a card.

4. Geographic coverage and data interpretation

Global coverage — capture whether the layer actually renders across the entire globe.

Country coverage — record supported countries and regions.

Regional gaps — test known high-coverage and low-coverage locations.

Density — record visible object counts and geographical concentration in representative areas.

Spatial precision — establish whether points represent exact positions, approximate locations, grid centres or administrative areas.

Geographic filtering — document country, region, radius, area and viewport filters.

Geographic search — test searching by city, country, coordinates and named locations.

Coverage disclaimers — capture warnings about receiver networks, sensor gaps or unavailable regions.

Aggregation — record whether figures are counts, percentages, densities, averages or estimated totals.

Measurement definitions — capture denominators, units, thresholds and classification rules.

Data interpretation — document what the displayed information actually establishes and what it cannot establish.

Cross-border handling — observe boundaries, duplicated records and regional naming inconsistencies.

5. Time, history and data freshness

Live status — record whether the layer claims to be live, near-real-time, periodic or static.

Displayed refresh interval — screenshot the stated update frequency.

Observed refresh interval — measure actual changes over a controlled observation period.

Data age — record the age of the newest and oldest visible records.

Event versus retrieval time — establish whether the displayed timestamp describes the event or when the website received the data.

Historical access — capture available historical periods and retention windows.

Timeline controls — screenshot date pickers, sliders and time navigation.

Playback — record pause, resume, speed, step-forward and step-backward functions.

Time zones — document UTC, local time and timezone conversion.

Historical comparison — establish whether the interface compares different dates or periods.

Prediction versus observation — identify forecasts, projected orbital positions and measured observations.

Revision handling — capture how corrected, deleted or superseded records are represented.

Stale data — screenshot warning indicators and descriptions.

Last-good-data behaviour — observe whether the product retains previously retrieved information during provider failure.

Data latency — measure the difference between provider publication and appearance on the platform, where possible.

Refresh controls — capture manual refresh, automatic polling and paused updates.

6. Map controls and overall interaction

Globe navigation — test rotate, zoom, tilt, pan and reset.

Map stacks — record available satellite imagery, terrain, street maps and alternative basemaps separately from data layers.

Camera positions — capture automatic orbit, saved viewpoints and camera presets.

Search behaviour — document place search, entity search, coordinate search and suggestions.

Layer combinations — test the practical usefulness of simultaneous overlays.

Selection persistence — establish whether a selected item remains selected after changing the layer.

URL state — test whether selected layers, search results, location and viewpoint survive refresh.

Interaction conflicts — test whether layer controls interfere with globe dragging, scrolling or selection.

Full-screen behaviour — capture clean view, HUD visibility and other display modes.

Context menus — record right-click, long-press and contextual actions.

Keyboard shortcuts — document all shortcuts and conflicts with text inputs.

Mobile gestures — test pinch, two-finger tilt, drag, double tap and long press.

User-created annotations — record drawing, measuring, range rings and geographic marking tools.

Multiple panels — capture simultaneous layer lists, item cards, feeds and controls.

Global context — establish whether the interface derives contextual information from the layers currently enabled.

7. Site architecture and every page type

Homepage — capture the opening screen, value proposition, map entry points and featured information.

Globe/map page — capture the complete interactive experience, navigation and HUD.

Layer directory — capture categorization, search, filtering and layer descriptions.

Individual layer pages — document page structure, explanatory content, map embeds and data displays.

Location pages — capture city, country and regional pages.

Entity pages — capture dedicated flight, ship, aircraft, earthquake or incident pages.

News and event pages — document feeds, incident stories and linked sources.

Guides and tutorials — record onboarding, instructional illustrations and interactive examples.

Methodology pages — capture provider lists, processing explanations and source limitations.

Pricing pages — capture plans, billing periods, feature comparisons and upgrade prompts.

About and company pages — record ownership, affiliations and product positioning.

Legal pages — capture terms, privacy, disclaimers and cookie information.

Help and support pages — record contact methods, documentation and troubleshooting.

System status pages — capture service availability and data-source health.

Account pages — capture registration, settings, saved items and account management.

Mobile app pages — capture app-download prompts and website-to-app handoff.

Page relationships — map the links between all the important page types.

8. User journeys and conversion flows

First visit — record what a completely new visitor sees and does.

First map launch — record clicks, loading time and onboarding requirements.

First layer activation — measure the steps required to find and enable a layer.

First object inspection — record the path from globe to useful information.

First location search — test finding a place and exploring its local data.

Layer discovery — test whether users can find related layers without knowing their names.

Multi-layer workflow — document enabling and using several related overlays.

Historical investigation — follow an item from current status into previous records.

Flight/vessel tracking — record tracking, history and follow behaviour.

Camera discovery — test finding and opening a camera from the globe.

Sharing workflow — follow a user-created view from creation to another person opening it.

Registration — capture every field, required step and friction point.

Login — document email, social login, authentication and return-to-previous-state behaviour.

Upgrade — capture every stage between hitting a paywall and completing a subscription.

Cancellation — record cancellation steps and access after cancellation.

Recovery — inspect password recovery and interrupted sessions.

Returning visitor — record restoration of preferences, saved maps and previous state.

Exit and re-entry — test whether the user returns to the same map or loses their work.

9. Devices, responsive layout and account states

Mobile at 390 px — screenshot the complete initial screen and core navigation.

Mobile at 390 px with layers open — capture actual globe obstruction and control layout.

Mobile at 390 px with item selected — capture the complete card and remaining globe area.

Tablet — record layout changes and interaction differences.

Desktop — capture standard and wide-screen arrangements.

Small laptop — test constrained vertical space.

Logged out — record accessible and inaccessible features.

Free account — document entitlements and limits.

Paid account — document additional features when authorized access is available.

Expired or cancelled subscription — capture the resulting interface state if accessible.

Returning session — observe whether settings persist.

New browser session — observe defaults and remembered preferences.

Cookies disabled or restricted — record any degraded behaviour.

Location permission denied — capture fallback behaviour.

Location permission granted — capture how location affects discovery.

Low bandwidth — measure initial loading and layer availability.

Interrupted connection — capture recovery when connectivity returns.

Browser compatibility — compare supported desktop and mobile browsers.

Touch versus mouse — document meaningful interaction differences.

Device rotation — capture portrait-to-landscape transitions.

Reduced-motion setting — observe whether nonessential animations stop.

Device storage or resource constraints — record rendering problems on lower-powered hardware.

10. Onboarding and product education

Initial onboarding — screenshot every welcome screen and tutorial step.

Tooltips — capture contextual explanations.

First-use prompts — record suggested layers or recommended activities.

Empty onboarding — observe what happens before any layer is selected.

Keyboard instruction — capture discovery of shortcuts.

Layer explanation — test whether technical layer names are translated into understandable language.

Visual legend education — test whether meanings are self-explanatory.

Help accessibility — establish whether guidance is available at the moment it is needed.

Dismissal — record whether onboarding can be skipped and restarted.

Learning progression — note whether advanced tools are introduced progressively rather than all at once.

11. Error, empty, blocked and degraded states

Zero results — capture a valid layer with no records in the current location or timeframe.

No coverage — document regions where no data is available.

Loading delay — capture extended loading and timeout behaviour.

Failed provider — inspect any visible source failure state.

API rate limit — document the interface's handling when this happens naturally or in a controlled test environment.

Missing API key — capture the explanatory message and recovery instructions.

Premium lock — capture the exact presentation of restricted functionality.

Login-required feature — document the login prompt and return path.

Expired data — capture how old records are marked.

Partial data — determine whether incomplete records are displayed with caveats.

Invalid records — observe validation and exclusion behaviour.

Map rendering failure — capture WebGL or tile failures.

Offline behaviour — observe what remains available without a connection.

Session expiry — document what happens to active map state.

Error recovery — record retry, refresh and restoration functionality.

Misleading emptiness — establish whether an empty layer explains missing keys, no events, geographic gaps or source failure.

12. Performance and technical experience

Time to interactive — measure from navigation to usable globe interaction.

Largest Contentful Paint — measure LCP on important pages.

Interaction to Next Paint — measure INP during representative interactions.

Cumulative Layout Shift — measure CLS during page loading.

WebGL startup — measure globe initialization.

Frames per second — record FPS during normal and dense map activity.

Frame-time distribution — capture average and p95/p99 frame times.

CPU usage — measure during initial load and active map interaction.

GPU usage — measure rendering cost on representative devices.

Memory — measure page and graphics memory over time.

Network transfer — record total data transferred and major payload sizes.

API request volume — measure how many requests individual layer activations generate.

Repeated requests — identify duplicate requests and inefficient polling.

Long-session behaviour — test stability, memory growth and performance after extended use.

Battery impact — measure where a suitable mobile device is available.

Failure recovery — record whether performance returns after visibility changes or connection interruptions.

13. Accessibility and usability

Keyboard navigation — test every meaningful map and interface action without a mouse.

Focus visibility — screenshot focus indicators.

Screen-reader labels — record accessible names for map controls, buttons and cards.

Heading structure — inspect meaningful page hierarchy.

Contrast — measure text and control contrast.

Colour dependence — establish whether colour is the only way information is communicated.

Touch targets — measure control sizes against the 44 px target requirement.

Reduced motion — inspect animation reduction.

Text resizing — verify readable layouts at larger text sizes.

Screen magnification — test content without clipping or losing functionality.

Form accessibility — inspect errors, labels, instructions and keyboard behaviour.

Modal accessibility — test focus trapping, closing and focus return.

Non-visual map alternatives — assess whether important information is available outside the visual globe.

14. SEO and discovery

Indexable page inventory — record every intended public page type.

Search intent — identify the real visitor query served by each page.

Page titles — capture title formats and uniqueness.

Meta descriptions — capture how pages are summarized in search.

Heading structure — record H1/H2 organization.

Structured data — inspect relevant schema markup.

Canonical URLs — record canonical handling.

Robots directives — inspect indexability rules on public pages.

XML sitemap — record sitemap coverage.

Internal links — map links between related topics, locations and layer pages.

Crawlable content — establish whether essential information is available outside client-side interactions.

JavaScript dependency — test whether pages retain useful content when scripts fail.

Duplicate pages — identify repeated templates and competing search intents.

Metadata freshness — capture publication and modification dates.

Page experience — measure mobile performance and usability.

External citations — record links to authoritative providers.

Geographic targeting — inspect country, locality and language handling.

Thin-content risk — flag pages whose only unique content is a data dump.

Search presentation — capture actual indexed results where available.

15. Advertising, subscriptions and monetization

Ad placements — screenshot banner, sidebar, in-feed and map-ad placements.

Ad obstruction — measure how much useful globe space advertising occupies.

Ad frequency — record refresh, repetition and insertion behaviour.

Mobile advertising — capture the effect on small screens.

Free limits — record time limits, item limits and viewing restrictions.

Premium layers — document each layer's actual subscription requirements.

Feature paywalls — capture gates on individual actions, not just entire layers.

Upgrade prompts — record wording, timing and placement.

Pricing — record currency, monthly and annual amounts and billing terms.

Discounts — capture promotional pricing and trial offers.

Free trial — document duration, payment requirements and conversion behaviour.

Cancellation — capture cancellation options and retention prompts.

Revenue diversification — record ads, subscriptions, enterprise, APIs and other paid services.

Enterprise offering — capture team workspaces, integrations, support and pricing information.

Monetization conflicts — identify whether ads or paywalls interrupt important user tasks.

Free-user value — establish exactly what a visitor can accomplish without paying or registering.

16. Data trust, sourcing and legal transparency

Provider identity — capture the named source for every important layer.

Direct source links — test whether visitors can reach original records.

Licensing disclosures — capture statements about data reuse and restrictions.

Attribution — inspect whether credit appears on the map, card and source page.

Update provenance — establish where the data came from and when it was retrieved.

Methodology — record any processing, classification or aggregation explanation.

Uncertainty disclosure — document caveats and limitations.

Data corrections — inspect correction procedures and visible revised records.

Incident verification — assess whether reports distinguish confirmed, corroborated and unverified information.

Terms of service — capture permitted uses and limitations.

Privacy policy — record what information is collected and retained.

Cookie policy — capture analytics and advertising disclosures.

Copyright policy — document image, video, text and database rights.

Disclaimer — establish whether operational or emergency reliance is discouraged where appropriate.

Ownership and affiliation — document who operates the service and any third-party affiliations.

Commercial reuse — record whether the competitor's own reuse policy permits anything relevant to our product.

Trademark separation — note risks of confusing our brand with the underlying GEV project or another competitor.

17. Sharing, exports and embedding

Share URL — capture how a current map state can be shared.

State persistence — test whether enabled layers and geographic views are preserved.

Selected-item links — establish whether a specific event can be shared.

Saved maps — document saving and restoration.

Public versus private — capture sharing permissions.

Embedding — inspect supported iframe or embed options.

Embed appearance — screenshot the embedded experience and branding.

Export formats — record CSV, JSON, GeoJSON, KML and any other formats.

Export contents — examine which fields and timestamps are actually included.

Export limitations — document quotas, account requirements and geographic restrictions.

Print and image export — capture downloadable maps or static snapshots where supported.

Link longevity — test whether shared URLs remain valid after updates.

Third-party access — establish whether recipients need an account.

18. Notifications and monitoring

Alert types — inventory every available alert category.

Alert triggers — record the conditions that cause notifications.

Geographic watches — document location and radius settings.

Entity watches — capture aircraft, ships, events and other follow options.

Notification channels — record email, push, in-app and other delivery methods.

Threshold customization — capture user-configurable severity and distance thresholds.

Alert timing — measure the delay between a visible event and notification.

Alert history — record retention and review functionality.

Quiet hours — document notification scheduling.

Duplicate suppression — test repeated or merged alerts.

Delivery controls — capture unsubscribe, pause and disable functionality.

Notification privacy — examine what information is revealed in notifications.

19. AI and advanced intelligence

AI tools — inventory chat, agents, automatic summaries and assistant capabilities.

AI access — record which account tiers can use each feature.

Prompts — capture example tasks and supported queries.

Grounding — record whether AI answers link to original evidence.

Citation quality — inspect source, publication date and direct-record links.

Uncertainty — test whether AI identifies missing, stale or conflicting evidence.

Data scope — establish which active layers and records the AI can inspect.

AI actions — document whether the assistant can manipulate the globe or change layers.

Action confirmation — capture confirmation requirements before consequential actions.

Voice interface — test commands, transcription, listening controls and errors.

AI maps — document generated views, detections and summaries.

AI limitations — record usage quotas, delays, model identity if disclosed and unsupported requests.

AI privacy — capture whether prompts, location, saved boards and connected data are retained or shared.

AI hallucination testing — test a small set of known-answer questions against authoritative source records.

20. Languages and internationalization

Available languages — inventory user-facing languages.

Translation completeness — test layer descriptions, menus, cards and errors.

Language selection — capture automatic and manual language selection.

Regional conventions — inspect dates, times, decimals, units and currencies.

Geographic terminology — test local spellings and administrative names.

Search localization — examine translated search queries and aliases.

Right-to-left support — inspect layout when supported.

Local data coverage — establish whether non-English regions receive equivalent functionality.

Translation quality — flag machine-translated technical terms that could mislead.

21. Privacy, security and account administration

Account creation — document required personal information.

Authentication — record supported login methods.

Account recovery — inspect recovery and verification.

Session security — test timeout, logout and session restoration.

Subscription management — document billing access and account controls.

Personal data — capture what information is requested and why.

Location privacy — establish whether precise location is optional.

Saved-data privacy — record who can access boards, notes and watchlists.

Data deletion — inspect account deletion and retention information.

Permission prompts — document browser permissions and their explanations.

Security notices — capture warnings, suspicious-session handling and privacy controls.

22. Research evidence, competitive comparison and conclusions

Screenshot index — give every screenshot a stable evidence ID tied to its layer or workflow.

Observation timestamp — record the exact date and time each observation was made.

Capture context — record browser, OS, viewport, location, account state and subscription.

Evidence classification — label each result as marketing claim, observed behaviour, measurement or inference.

Test reproducibility — record the exact steps to reproduce every important observation.

Unavailable evidence — explicitly record inaccessible, paid, broken or untested functionality.

Confidence — label findings Verified, Observed once, Inferred or UNVERIFIED.

Competitor advantage — identify the user problem the feature solves particularly well.

Competitor weakness — record usability, reliability, performance or trust problems observed.

God's Atlas comparison — record whether we currently match, exceed, trail or do not offer that capability.

Build decision — classify each opportunity as Adopt the UX principle, Improve independently, Defer or Reject.

Evidence of superiority — specify how we will demonstrate a meaningful improvement.

Licensing check — link the proposed independent data source and its actual commercial-use permission.

Audit completion — list every remaining unknown, inaccessible section and untested state.

Important scope rule

"Everything" needs a defined unit of inspection.

For the audit, that should mean:

Every selectable layer.

Every distinct rendering method.

Every distinct item-card design and data schema.

Every materially different interaction.

Every accessible account entitlement.

Every relevant page type and workflow.

Every tested device and failure state.

It does not mean screenshotting thousands of individual aircraft or earthquake records. Test representative records and every materially different card variant, including exceptional cases.

Anything not accessible must remain marked UNVERIFIED, not silently counted as complete.

4. B. What the saved research files should look like

My recommendation is one complete audit per competitor, one master checklist, one comparison document, and an evidence folder.

Do not put everything into one enormous comparison spreadsheet. It becomes difficult to understand, update and use.

Recommended repository structure
Plain text

docs/
  research/
    competitor-audit-checklist.md
    competitor-comparison.md

    2026-12-07-godsviewai-layers.md
    2026-12-07-argosatlas-layers.md
    2026-12-07-godseyeview-space-layers.md

    evidence/
      godsviewai/
        2026-12-07/
          desktop/
          mobile/
          cards/
          flows/
          pricing/
      argosatlas/
        2026-12-07/
      godseyeview-space/
        2026-12-07/


The first file to create is the one you specified:

docs/research/2026-12-07-godsviewai-layers.md

The other competitors should use exactly the same audit structure, so findings can be compared consistently.

Structure inside each competitor file

I would use this structure:

Markdown

# Competitor Audit: GodsView AI

Audit date:
Last verified:
Auditor:
Website:
Browser / OS:
Desktop viewport:
Mobile viewport:
Account state:
Subscription tier:
Test location:
Audit version:

## 1. Executive findings

What the competitor does particularly well.
What it does poorly.
What God's Atlas can improve.
What is unavailable or unverified.

## 2. Access and entitlement matrix

Logged out:
Free:
Plus:
Pro:
Agent:
Other inaccessible states:

## 3. Complete layer inventory

For each layer:
- Layer ID
- Exact display name
- Category
- Plan requirement
- Default state
- Source
- Rendering type
- Legend and visual encoding
- Geographic coverage
- Filters
- Time controls
- Displayed refresh frequency
- Observed refresh frequency
- Item-card type
- Mobile screenshot ID
- Desktop screenshot ID
- Error / empty / stale states
- Evidence IDs
- Confidence

## 4. Individual layer examinations

### GV-001: Example layer

Purpose:
Where found:
How activated:
How rendered:
Colour and legend:
Zoom behaviour:
Overlap behaviour:
Selection behaviour:
Item-card design:
Card fields:
Available actions:
Time controls:
Source attribution:
Data freshness:
Geographic coverage:
Account restrictions:
Mobile evidence:
Desktop evidence:
Failure states:
Observed strengths:
Observed weaknesses:
God's Atlas opportunity:

Repeat for every layer.

## 5. Item-card catalogue

Document each distinct card design and all its fields.

## 6. Globe and navigation controls

Map stacks:
Search:
HUD:
Keyboard:
Gestures:
Layer combinations:
Camera:
Selection:
Context menus:

## 7. Page types

Homepage:
Globe:
Layer directory:
Layer detail:
Location pages:
Entity pages:
News:
Guides:
Methodology:
Pricing:
Account:
Legal:
Support:

## 8. User journeys

First visit:
Find a layer:
Activate a layer:
Inspect an item:
Track an item:
View historical data:
Save a map:
Share a map:
Upgrade:
Return as an existing user:

## 9. Device and account coverage

390px:
Tablet:
Desktop:
Logged out:
Free:
Paid:
New session:
Returning session:
Reduced motion:
Offline:

## 10. Data freshness and trust

Sources:
Attribution:
Publication times:
Retrieval times:
Observed delays:
Stale data:
Uncertainty:
Coverage limitations:
Correction policy:

## 11. Performance and accessibility

LCP:
INP:
CLS:
FPS:
Memory:
CPU / GPU:
Network:
Keyboard:
Screen reader:
Contrast:
Touch targets:

## 12. Monetization and premium features

Advertisements:
Limits:
Paywalls:
Pricing:
Subscriptions:
Alerts:
Boards:
Exports:
AI:
Enterprise:

## 13. Sharing, notifications and integrations

Sharing:
Embeds:
Export:
Alerts:
Email:
Push:
API:
AI / MCP:

## 14. Unresolved questions

List every inaccessible or unverified feature.

## 15. Lessons for God's Atlas

Adopt the underlying idea:
Improve independently:
Avoid:
Not relevant:
Further research needed:

## 16. Evidence register

Evidence ID:
Screenshot filename:
Date / time:
Device:
Account:
Layer / workflow:
Reproduction steps:
What it proves:

## 17. Final audit status

Layers inspected:
Cards inspected:
Page types inspected:
Flows inspected:
Devices inspected:
Account states inspected:
Outstanding gaps:
Last review:

One important design decision: separate observations from recommendations

For example:

Competitor observation

	

God's Atlas decision




Drought appears as a globe overlay

	

Investigate a comparable globe layer




Its legend explains drought severity

	

Improve our explanation of severity




Its data requires a paid tier

	

Investigate a commercially licensed free alternative




Its card exposes the source

	

Make source provenance visible




It has a stale-data warning

	

Implement an appropriate freshness indicator

These are different things. The first column records evidence. The second records our independent design decision.

What the comparison document should look like

Keep competitor-comparison.md relatively short.

One row per capability, not a row for every individual data record.

Capability

	

GodsView AI

	

Argos Atlas

	

God's Eye View space

	

God's Atlas




Interactive globe

	

Evidence

	

Evidence

	

Evidence

	

Current status




Official cameras

	

Evidence

	

Evidence

	

Evidence

	

Current status




Drought

	

Evidence

	

UNVERIFIED

	

UNVERIFIED

	

Opportunity




Earthquakes

	

Evidence

	

Evidence

	

Evidence

	

Current status




Historical playback

	

Evidence

	

UNVERIFIED

	

Evidence

	

Gap




Source freshness

	

Evidence

	

UNVERIFIED

	

Evidence

	

Gap




Mobile cards

	

Evidence

	

UNVERIFIED

	

Evidence

	

Gap




Alerts

	

Evidence

	

UNVERIFIED

	

Evidence

	

Opportunity




Data exports

	

Evidence

	

UNVERIFIED

	

Evidence

	

Current status

Each cell should link to the detailed observation and screenshot. No unsupported competitor claims.

How to make the files findable

I would put one short instruction in the main CLAUDE.md, not create a complicated enforcement system:

Before designing or implementing any competitor-related feature, read docs/research/competitor-audit-checklist.md, the relevant competitor audit and docs/research/competitor-comparison.md. Retrieve existing evidence before researching again. Update old findings when new evidence changes them. Never claim an audit was completed unless its evidence exists. Treat UNVERIFIED as unknown. Keep all competitor research outside the deployed website.

Also add the location to plan.md and the relevant task entry.

Where is the previous file?

I can verify that the available Library contains WORLD_SITUATION_MONITOR_PLAN.md and Pasted text(9).txt, including the December 7 design discussion and the existing project rules. I cannot verify their original Git repository paths or locate a complete per-layer audit in that Library.

Have Claude run these commands in the actual repository before declaring the old research missing:

Bash
rg --files docs | rg -i 'argos|godsview|godseye|competitor'

rg -ni 'GodsView AI|Argos Atlas|115 layers|31,851|per-layer' docs

git log --all --name-only --pretty=format: -- docs/research docs/competitors

This checks filenames, document contents and historical Git changes. It avoids creating duplicate research unnecessarily.

5. C. The process change that would stop today's failures

I agree with the owner on one important point: adding more mechanical restrictions is not the solution.

The problem was the order of thinking.

Claude treated available data as the starting point instead of treating the visitor's experience as the starting point.

I would make one fundamental process change:

Observe → Design → Build → Verify

Observe before touching code

Read the previous research. Open the competitor. Inspect how the same data is presented. Capture the relevant mobile and desktop states. Inspect the actual GEV UI components responsible for rendering and selection.

Design before integrating data

Define what the visitor needs to understand. Produce an actual visual example on the interactive globe, with representative data and working selection behaviour. Compare it against the competitor and existing GEV interface.

Build the smallest complete example

Implement one representative layer, including its legend, item card, source, freshness information, phone layout and empty state. Do not build ten layers using an unapproved visual template.

Verify the actual experience

Test the result on the globe at 390 px and desktop. Inspect the cards, controls, loading states and existing site pages affected by the change. Compare screenshots against the approved design.

What Claude should be required to think through before a build

I would introduce this short design brief for every new layer or significant presentation change:

Markdown

## DESIGN PREFLIGHT

1. VISITOR
What question is the visitor trying to answer?

2. COMPETITORS
How does GodsView AI present this exact information?
How does Argos present it, if actually inspected?
What does GEV already provide?
Evidence and screenshot IDs:

3. PRESENTATION
Why is this best shown as a globe overlay,
rather than a table, static image or standalone card?

4. GEV
Which actual UI components implement the relevant
layer, renderer, selection card and HUD?
Which files did you inspect?

5. PROPOSED DESIGN
What will the visitor see before selecting an object?
What will they see after selection?
What does it look like at 390px?

6. TRUST
What are the source, units, timestamp, coverage
and limitations?

7. FAILURE STATES
What happens when there are zero records,
stale data, loading errors or unavailable sources?

8. ADVANTAGE
What does this do better than the competing products?
Why should a visitor prefer this implementation?

9. PROOF
Show the actual visual implementation before
integrating the complete data pipeline.

10. REGRESSION
Which existing pages and interactions must be retested?

Apply this directly to the six failures

Today's failure

	

Process correction




Unintelligible drought and earthquake tables

	

Decide the visual representation from the visitor's question first




Static map replacing the globe experience

	

Prototype on the actual interactive GEV globe




Competitor research performed after development

	

Inspect the competitor before designing




Previous research supposedly remembered but not found

	

Retrieve the actual saved file and evidence before claiming knowledge




Random GEV source file passed the style check

	

Inspect the components responsible for the actual visual and interaction




No comprehensive review afterward

	

Perform a visual regression review of affected pages and workflows

The GEV rule is particularly important. The existing project instructions already say that gev/ is immutable and that its interface should inform the design. The problem was that merely opening some GEV source file was treated as equivalent to understanding its presentation. 
Pasted text(9).txt

Claude needs to trace the relevant implementation: layer registry, renderer, popup/card, HUD, theme and responsive behaviour. It must then run the actual globe and observe what happens. Reading an unrelated logic file is not design research.

One more rule: no data-first shortcuts

The December 7 project notes already describe the actual issue: the existing GEV presents information using markers, sized coloured dots, shaded areas, a side panel and a layer list, rather than simply dumping records into tables. 
Pasted text(9).txt

The notes also record that previous homepage layer thumbnails failed a 300 px phone-size quality test: earthquake markers were largely missing, wind looked hazy and satellites looked like stars.

That is evidence that a visual deliverable must be inspected at its actual display size, not approved because it looks acceptable on a desktop screenshot. 
Pasted text(9).txt

My recommendation: make the first deliverable a functioning visual prototype using one real data sample, not a data importer, giant table or collection of static screenshots.

The owner should see the proposed experience before the agent builds the entire data system around it.

No new scripts, blocking commits or elaborate mechanical gates are necessary.

6. D. The first 10 things to capture if time is short

These are ordered by immediate value to the God's Atlas project.

Priority capture list

First session

0 of 10 captured

0%

1. Complete layer inventory

Every category, expandable group, layer name and free/paid designation.

2. Individual globe rendering

One actual interactive globe screenshot per layer, including visual encoding and legend.

3. Item cards

Open representative objects and capture every field, source link and available action.

4. 390 px mobile presentation

Layer drawer open, layer active, object selected and card expanded.

5. Desktop presentation

Full HUD, globe, layer list, legends and multiple simultaneous layers.

6. Account and paywall states

Logged out, free account and every accessible subscription tier; identify what is restricted.

7. Source and freshness

Provider, publication time, refresh interval, observed data age and stale warnings.

8. Map interactions and onboarding

First visit, globe controls, search, activate layer, select object and return.

9. Historical and failure states

Time controls, playback, zero results, unavailable feeds and loading errors.

10. Advanced product capabilities

Alerts, saved boards, sharing, exports, AI tools and mobile-specific functionality.

7. My final verdict

The proposed audit must be more than a list of layer names and screenshots.

The real objective is to understand the complete product experience:

What information exists?

How does the competitor make that information understandable?

What can visitors actually do with it?

What is free versus paid?

How reliable and transparent is the underlying information?

What happens when something fails?

How does the experience behave on a phone?

What should God's Atlas independently do better?

Three additional recommendations:

First: Do not let the agent substitute the 76+ layers advertised on a marketing page for a verified inventory. GodsView's own methodology distinguishes data types, access tiers, refresh intervals and limitations. Its displayed counts and live selectable inventory should be independently reconciled. 
godsviewai.com
+2

Second: Do not build a feature just because a competitor has it. A useful, licensed drought visualization with a comprehensible legend is better than ten poorly presented environmental datasets.

Third: Do not allow a design to be approved without seeing it on the actual interactive globe at phone size.

The principle I would put at the top of the research file:

We are not auditing competitors to count their features. We are auditing them to understand how they turn complex live information into an understandable, useful and trustworthy experience. Every new God's Atlas feature must begin with that experience, not with the dataset. The globe is the product; the data serves the globe and the visitor.

That is the change that addresses the actual failures rather than adding another collection of rules Claude can technically satisfy without following their intent.

ChatGPT can make mistakes. Check important info.
Latest response
Improve depth for stronger writing
Upgrade to Plus and use increased reasoning to write compelling drafts.
Get Plus




Think
