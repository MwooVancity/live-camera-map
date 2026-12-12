# ChatGPT answer 2026-12-11 (chat 6b1c997c), packet 1 of 2: planning documents and SPEC.md
Saved by Claude from the page text, read in full. Tables flattened to "a | b | c" lines; wording kept.

## 0. What you're actually asking
- Stop building through disconnected AI tasks; define the finished product before another feature.
- Clear separation between product requirements, architecture, layer contracts, tasks and operations, with tests that catch disagreements.
- Outcome: a beautiful, functional 3D atlas on the real pinned GEV engine, trustworthy data, a useful website, infrastructure a solo non-coder can operate.
- Conflict: the four-file proposal is close but four files are not enough; operations, architecture decisions and machine-verifiable acceptance evidence cannot be squeezed into SPEC.md, plan.md or CLAUDE.md.
- Initial verdict: pause new layer development until the product spec and the engine integration contract are agreed.

## 1. Files
File | Purpose | Must NOT contain | Enforcing test
SPEC.md | Owner-approved definition of the finished product and numbered acceptance requirements | task lists, history, temporary guesses | requirement-ID coverage and owner approval gate
ARCHITECTURE.md | system boundaries, components, data flows, hosting/infra decisions | daily tasks, credentials, unapproved redesigns | architecture consistency and deployment integration tests
layers.spec.json | canonical machine-readable contract per layer | product vision, duplicate licence records, research candidates | JSON schema, completeness, integration tests
plan.md | ordered implementation queue, dependencies, owner decisions | requirements, architecture essays, completed history | every task references valid SPEC IDs
CLAUDE.md | agent rules, document precedence, mandatory workflow, safety | product spec, long explanations, backlog | harness tests, hooks, size limits
docs/deploy/runbook.md | deployment, recovery, rollback, monitoring, security, incidents | product requirements, backlog | runbook command tests and recovery drills
Keep: docs/decisions/ (ADRs), tests/, data/source-permissions.json, data/gap-candidates.json (intake). No separate UI spec yet (UI contract in SPEC.md, screenshots with test fixtures). No hand-kept test map (SPEC IDs referenced in tests; coverage generated).
Questions: SPEC = what must exist; Architecture = how components connect; Plan = what next; Runbook = how to operate/repair; layers.spec.json = what each layer must deliver; CLAUDE.md governs how the AI works across all.
Why documents rot here: (1) no authoritative finished-product definition; (2) instructions spread across competing documents (plan names hard-rules.json and the 12-10 answer as source of truth: an AI can follow them perfectly and still build the wrong product); (3) decisions do not become requirements or tasks (25 decision docs); (4) "no other .md files" works against needed documentation; (5) no end-to-end acceptance chain (R2 browser proof, R3, R4c, R10, R12 still todo). Fix = connect requirements to observable evidence, not more CLAUDE.md rules.

## 2. SPEC.md vs plan.md
SPEC = the contract (example UI-004: every supported layer can be activated on the real 3D globe through its documented route). plan = the execution queue (TASK-018: implement and browser-test the one-click route for the weather warning layer; satisfies UI-004, DATA-012).
Every SPEC requirement: permanent ID, normative requirement, measurable acceptance condition, verification method, owner approval state. Every plan task: permanent ID, one or more existing SPEC IDs, dependency, concrete deliverable, completion-evidence reference.
Test rejects: task without valid SPEC ID; task referencing nonexistent requirement; mandatory requirement without acceptance test; completed task without evidence; unapproved requirement introduced through the plan. Use structured task records, not keyword detection.
Golden rule: if Claude discovers a new product requirement, it proposes a SPEC change; it cannot silently turn it into a task.

## 3. Overlap with layers.spec.json
78 entries in data/layer-index.json, 387 permission records, 345 rows in gap-candidates.json.
layer-index.json -> merge into layers.spec.json (generate compatibility output if needed). source-permissions.json -> keep separate, layers reference source IDs. layer-looks.mjs -> move mappings and render status into layer contracts, derive debt automatically. gap-candidates.json -> keep as intake, stop duplicating active-layer status. hard-rules.json -> keep separate, layers reference rule IDs. actions.json -> migrate accepted tasks into plan.md; archive the ledger once reconciled.
Schema must support: native engine layers, Data Library datasets, raster tiles, engine packs; point/line/polygon/raster; time semantics (static, observed, forecast, historical); layer cards and legends; source attribution and permission refs; freshness thresholds and failure states; phone and desktop acceptance; search page and globe route; explicit exceptions and owner approvals. The Data Library supports dataset, tiles and pack; specify per-layer presentation, don't assume one generic dataset.
docs/decisions/: keep; mark Accepted / Superseded / Historical. New ADRs: problem, alternatives, decision, reasons, consequences, reversal conditions, related SPEC IDs.

## 4. SPEC.md table of contents (section | contents | acceptance check)
1 Product definition | purpose, audience, value, boundaries | owner explains product in one sentence
2 First-minute experience | first screen, discovery, search, first globe interaction | a stranger completes the main task without instructions
3 Page architecture | home, hubs, layer pages, globe, cameras, places, guides | every template has a purpose and route
4 Visual design | GEV-inspired HUD, type, colour, hierarchy, spacing, motion | phone and desktop screenshots approved
5 Globe experience | engine, layer panel, switches, cards, legends, time, search, sharing | real engine browser tests
6 Mobile | panels, touch, WebGL fallback, sizes | real phone at agreed viewport and device
7 Layer catalogue | types, geometry, rendering, per-layer requirements | every in-scope job has a complete contract
8 Data architecture | sources, ingestion, validation, snapshots, provenance, freshness | bad data and failed imports cannot replace good snapshots
9 Licensing and legal | commercial rights, attribution, branding, media, disclaimers | no unapproved source reachable
10 SEO | page purposes, indexability, canonicals, crawl, links | rendered HTML and crawl tests
11 Infrastructure | static site, engine host, build, storage, scheduling, network | deployment tests match approved topology
12 Reliability | failure states, stale data, degraded operation, recovery | simulated failures behave as documented
13 Accessibility | keyboard, screen readers, contrast, reduced motion, iframe fallback | automated + manual checks
14 Security and privacy | secrets, proxy, CSP, requests, analytics, privacy | security tests and privacy review
15 Monitoring | service, importer, freshness health, alerts | simulated failure triggers the alert
16 Performance and scale | page weight, globe load, memory, request and build budgets | measured budgets pass
17 Commercial model | free access, future ads, no misleading claims | monetisation does not break source/product rules
18 Non-goals | excluded features, paid dependencies | nothing excluded shown as available
19 Release acceptance | owner sign-off, launch gate, evidence, rollback | all mandatory requirements approved before launch
Visitor journey to specify: arrive, understand what it shows, find subject or place, open the layer, see it on the real 3D globe, select an item and get useful context, understand source and freshness, move on without losing place. SPEC must say which globe is authoritative (engine) and which is preview/fallback, and require proof the right layer opens, not just that a button exists.

## 5. Non-functional: SPEC vs architecture/runbook
SPEC = what must be true; ARCHITECTURE = structure; RUNBOOK = how an operator makes it true and fixes it.
Accessibility (iframe title, keyboard, focus, no traps, layer discovery outside the globe, non-WebGL alternative, loading/failure state, reduced motion). SEO (website pages are the front door; do not index layer combinations). Legal (own branding, accurate open-source attribution, no implied endorsement, commercial permission per source, media separate from metadata, disclaimers; rival page needs evidence-backed claims). Monitoring (site, engine, proxy/tunnel, importers, freshness, data quality, build/deploy, browser globe failures; homepage 200 proves nothing about the globe). Rollback (last good engine image, last good static deploy, versioned snapshots, atomic data replace, health checks before promotion, tested procedure). Single server (graceful degradation: site stays up, globe says unavailable, last valid snapshots, never stale-as-current, rebuildable from config, measured recovery). Analytics (search performed, layer discovered, globe opened, layer activated, card opened, source link followed, globe failed; minimal personal data, consent).

## 6. Owner sign-off checklist (17, tick on staging by looking)
Product identity; homepage looks finished; discovery without technical names; real engine not dot globe; find/enable/disable layers; right visual form per data type; meaningful context cards; observation vs forecast vs history vs update time; source visible; honest failure states; layer page useful without the globe; navigation between site and globe; mobile 390 px no sideways scroll; performance on agreed phone; accessibility without 3D; one coherent product; globe fails -> site still useful. A tick cannot override a failed licence or security gate.

## 7. Idea to shipped layer
Owner idea -> requirement in SPEC.md (owner approves) -> research/feasibility (engine capability, source, licence, data shape; layers.spec.json, permissions, ADRs) -> design shown before building (owner approves) -> architecture decision if data flow/hosting/engine changes -> tasks in plan.md citing SPEC IDs -> tests first (fail before, pass after) -> build (no upstream edits) -> browser proof on staging/live engine, phone + desktop -> deploy only after gates -> production verification -> close task with evidence.
Three mandatory stops: before implementation (no approved requirement/design, no building); before shipping (no passing automated + browser evidence, no deploy); before launch (no owner approval + fresh independent review, no indexing).

## 8. Verdict on the four-file recommendation
Direction approved; four files insufficient. Keep SPEC.md (owner-approved, acceptance-driven), layers.spec.json (canonical for active layers), plan.md (tasks only, cite SPEC IDs), CLAUDE.md (agent behaviour + document precedence). Add ARCHITECTURE.md. Keep and update the runbook. Keep decision records. Defer a separate UI spec and test map.
Strongest disagreement: SPEC.md must not become an implementation document.
Claimed release blocker: docker-compose.yml describes GEV on the Vite dev server and the runbook says the Docker proof was never run on a real host; the prompt says the Hetzner server runs the engine. Determine what actually serves production.
Order: approve the document structure; write and approve SPEC.md; resolve the production-engine hosting question; write ARCHITECTURE.md; design layers.spec.json and migrate registries; update CLAUDE.md for the hierarchy; rewrite plan.md around SPEC IDs; reconcile and test the runbook; then resume layers.

## 9. GAP CHECK (ranked)
1 actual GEV production runtime; 2 server specs and measurements; 3 backups/recovery; 4 real-phone globe performance; 5 product priorities (owner's five most important visitor jobs); 6 definition of a live layer across 78 jobs; 7 per-layer time requirements; 8 engine capability contract (prototype representative layer types); 9 full-snapshot validation; 10 permission completeness (387 rows, media vs metadata); 11 scheduling reliability; 12 deploy duration breakdown; 13 commercial-use review of engine dependencies; 14 brand/trademark clearance; 15 security threat model; 16 rollback exercise; 17 monitoring delivery; 18 analytics and consent; 19 approved homepage and globe wireframes; 20 page-template inventory; 21 empty/error-state designs; 22 search and sharing requirements.
Most likely wrong assumption: "we are close" because data and engine integration exist. Data available, registered in the engine, page generated, button working, deploy succeeding are five different things.
Questions for the owner before SPEC.md: the five visitor experiences that must be excellent at launch; is the GEV engine mandatory for every supported layer (exceptions listed); minimum acceptable phone experience; acceptable recovery time when the server fails; may launch with some layers marked unavailable; which features are first release vs later.

## Claude's check (2026-12-11, read in full)
- CORRECTION 2026-12-11 (Claude was wrong twice): ChatGPT's release blocker is REAL. godsatlas.com/map/ frames live.godsatlas.com, which answers /@vite/client: the engine Vite dev server on Hetzner behind a Cloudflare tunnel (deployed by hand via server-deploy.yml, green 2026-12-06/07). The static Pages build worldtrafficcameras-map (with our added layers) is not linked; the live catalog has 0 of our ga- entries. VERIFIED by curl this session.
- VERIFIED: 78 layer-index entries (data/layer-index.json); R2, R3, R4c, R10, R12 todo (ops/harness/hard-rules.json).
- Rest: design advice, see docs/chatgpt-prompts/actions.json rows.

## S10 test 2026-12-11 (Claude, Chrome desktop 1536x695, one tab in front, 13-20 s per load)
Engine layer | live.godsatlas.com (dev server) | worldtrafficcameras-map.pages.dev (static build)
earthquakes e | draws | draws
wildfires w | draws | draws (needed 20 s on first load)
wind k, radar v, lightning l, satellites s, storms y, trains 02, airspace 8, bases i, data centers d, dams q, ski 7 | draws | draws
radio r, launches x, shipwrecks 01 | stuck on "Restoring shared view" at 13-16 s (3 of 15 loads) | draws
flights f | nothing drawn at 13 s | nothing drawn at 20 s (both fail)
Our Data Library layers | not present (0 entries) | volcanoes (wk) draw; airports (w0) draw only in one band though the file has 5,281 points worldwide (investigate); German warnings (wa) draw nothing: the live file has 0 features (stale data, no "unavailable" message: breaks SPEC S15)
Both headers read GOD'S EYE VIEW (breaks SPEC S28). Not tested: phone, street-level 0, sea marks 6, weather satellite o, 44 other Data Library layers.
- Flights cause (2026-12-11, static copy, zoomed to New York): console "[Data:Flights] Fetch error: LiveSourceError: Flights HTTP 404". The engine fetches /api/flights from its own host (engine src/sources/live/standalone.js createFlightSource); the dev server answers it, the static copy cannot. On the live dev server it drew nothing at whole-globe zoom in the earlier test (zoomed test not done there).
- adsb.lol from the browser (one request 2026-12-11, api.adsb.lol/v2/lat/40.7/lon/-74/dist/25 with an Origin header): 200 but NO Access-Control-Allow-Origin, so browsers cannot read it directly. Live flights on a static map need a relay, which SPEC S31 (no visitor backend) and S21 (calls never grow with visitors) rule out. Remaining: flights from the Hetzner server only, or marked unavailable on the static map (owner decides).
