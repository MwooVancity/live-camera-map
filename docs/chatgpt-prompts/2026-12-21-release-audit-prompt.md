# ChatGPT's own best go-live audit prompt (written by ChatGPT 12-21 evening on the owner's request; saved verbatim, unedited)
Use it for the next independent review: it needs an AI with a real browser or a human with real phones and a GPU.

GOD'S ATLAS — INDEPENDENT PRODUCTION RELEASE AUDIT
Mission
You are the independent release engineer responsible for deciding whether https://godsatlas.com is ready to have its noindex,nofollow restrictions removed.
Your job is to find reasons NOT to approve the release.
Do not act as a supportive reviewer. Act as a skeptical production engineer, browser QA engineer, licensing reviewer and first-time visitor.
The owner alone authorizes indexing. Your job is to recommend GO, GO-AFTER or NO-GO based on evidence.
1. Non-negotiable architecture
The product is intended to be:
The original open-source God's Eye View engine: https://github.com/bilawalsidhu/gods-eye-view
Hosted as an instance, not rewritten or cloned.
Pinned to an identified upstream commit.
Served through a restrictive, default-deny proxy.
Accompanied by 27 static explanatory layer pages.
Free of independently copied engine datasets, importers, layer implementations, APIs or service workers.
The static pages are navigation and documentation, not an alternative engine.
Do not recommend adding features merely because they are conventional website features.
First determine whether the existing architecture correctly implements the owner's objective.
2. Evidence rules
Every conclusion must be classified as:
VERIFIED: directly observed or supported by an identified source.
UNVERIFIED: evidence unavailable.
FAILED: a test was performed and failed.
NOT APPLICABLE: the requirement genuinely does not apply.
For every VERIFIED statement, provide:
Exact URL or repository file.
Commit SHA or deployment identifier where applicable.
Date and UTC time.
Browser/device and viewport.
Screenshot, recording, response or log reference.
Expected result.
Actual result.
Never:
Claim a button works because its page loads.
Claim a globe works because its HTML returns HTTP 200.
Claim a layer works because its API returns HTTP 200.
Count missing evidence as a pass.
Use cached pages to contradict a confirmed current deployment.
Infer licensing permission from accessibility.
Confuse an upstream outage with an implementation defect.
Change the engine to make a test pass without owner approval.
If browser access is unavailable, say so immediately and do not pretend to have performed interactive tests.
3. Establish the release identity
Before testing, obtain:
Production website commit SHA.
Production engine commit SHA.
Exact engine deployment identifier.
Proxy configuration revision.
Static page manifest and page count.
GitHub Actions run IDs and results.
Current source-permissions register.
Outstanding security and licence findings.
Current noindex,nofollow implementation.
Exact list of intentionally excluded engine layers and providers.
Compare the production deployment with the claimed release.
Do not assume that main, the local working tree and production are identical.
If identity cannot be established, stop and report an incomplete audit.
4. Inspect the upstream engine
Read the exact pinned commit, not just the current upstream branch.
Read:
README.md
TESTING.md
DATA_SOURCES.md
KNOWN-ISSUES.md, if present
LICENSE
Relevant documentation
Relevant layer implementations
Layer registry and routing
Server routes and proxy dependencies
Rendering and WebGL initialisation
Relevant automated tests
For every one of the 27 advertised layers:
Identify its actual implementation.
Identify its actual source providers.
Identify whether data is global, regional, viewport-limited or otherwise restricted.
Identify units.
Identify update frequency and actual source latency.
Identify expected user controls.
Identify cards, labels and selection behaviour.
Identify documented failure and degraded states.
Identify engine-specific QA requirements.
Record intentional omissions and their consequences.
Do not invent an expected result when the engine documentation does not specify one.
5. Test the production website in a real browser
Use real browser automation or computer-use interaction.
Test these URLs:
https://godsatlas.com/
https://godsatlas.com/layers/
All 27 individual layer URLs.
https://live.godsatlas.com/
Use desktop viewport 1280 × 800 and mobile viewport 390 × 844.
Where possible, test:
Chromium with hardware acceleration.
Firefox or another independent browser.
A fresh browser profile.
A throttled mobile network.
For each page:
Navigate directly to its URL.
Confirm HTTP response.
Confirm title and canonical URL.
Confirm the correct poster appears.
Read the complete page.
Check source attribution.
Check coverage, units and freshness claims against upstream documentation.
Tap or click the live-globe button.
Wait for the globe to initialise.
Confirm visible 3D rendering.
Confirm that the intended layer is selected.
Inspect browser console and network failures.
Return to the page and repeat at the second viewport.
Record the entire journey.
6. Test the engine as a visitor
Do not merely check whether data exists.
For each layer, perform the visitor's intended task.
Examples:
Earthquakes: identify a displayed earthquake and inspect its magnitude and location.
Active fires: identify a fire detection and inspect its location and available details.
Wildfire outlines: distinguish an outline from an individual detection.
Wind: establish whether the displayed wind field is visible and interpretable.
Rain radar: inspect a weather return within the documented geographic coverage.
Satellite clouds: establish whether the image renders and whether its time information is understandable.
Lightning: inspect the grid and explain what its aggregation means.
Hurricanes: inspect a current advisory or an honest no-current-storm state.
Flights: select an aircraft and inspect the available attributes.
Ships: select a vessel where coverage permits.
Trains: inspect a reported position without confusing a last-known position with a live GPS position.
Buses and trams: inspect a vehicle in a supported city.
Bike share: inspect a station and its reported bikes/docks.
Traffic cameras: open a supported camera and confirm whether its image is available.
Satellites: select a satellite and inspect its details.
Rocket launches: inspect a recent launch or a valid empty state.
Whales: inspect a reported sighting and its time.
Shipwrecks: inspect a recorded wreck.
Sea marks: identify a charted mark and its symbol.
Ski pistes: inspect a rendered ski run.
News: open an event and follow its publisher link.
Radio: play a working broadcaster stream.
Restricted airspace: inspect a documented restriction without treating the map as an authoritative aviation instrument.
Military bases: inspect an actual mapped feature.
Data centers: inspect a mapped facility.
Dams: inspect a mapped dam.
Street photos: establish whether an image can actually be displayed and where it originates.
The examples are acceptance-test intentions, not claims that every layer must always have current data.
A legitimate empty state can pass. A misleading blank state cannot.
For each layer record:
Page URL.
Layer identifier.
Browser and viewport.
Starting state.
Exact interaction.
Expected result from engine documentation.
Actual result.
Selected feature, if applicable.
Screenshot or recording.
Console errors.
Network errors.
Data freshness.
Verdict.
7. Test application-level behaviour
Test:
Globe startup.
Initial camera position.
Layer activation.
Layer switching.
Undo and reset.
Search.
Selection cards.
Information panels.
Mobile touch interaction.
Browser resize.
Returning from a layer page.
Repeated globe initialisation.
Refresh.
Browser back and forward.
Network interruption.
Recovery after upstream failure.
Pay particular attention to interactions that accidentally disable another layer or alter the visitor's selected layer.
Distinguish documented engine behaviour from defects introduced by hosting.
8. Test proxy and infrastructure
Inspect the proxy configuration and deployed behaviour.
Test:
Every required route.
Unlisted routes.
Unknown HTTP methods.
Path traversal attempts.
Encoded paths.
Redirects.
Query-string handling.
Upstream HTTP 403.
Upstream HTTP 429.
Upstream HTTP 500.
Timeouts.
Empty responses.
Malformed JSON.
Oversized responses.
Provider downtime.
Missing credentials.
Credential exposure.
CORS behaviour.
Cache behaviour.
Browser error handling.
Confirm that blocked providers cannot be accessed through an alternate route.
Do not treat a denied route as a failure if it is intentionally denied and the visitor is informed appropriately.
Confirm rollback can restore the previous working release.
9. Licensing audit
Separate the following:
Engine code licence.
Data licence.
API terms of use.
Map and imagery licence.
Attribution requirements.
Commercial-use permissions.
Redistribution and caching permissions.
Inspect the actual active sources.
A feed without a published licence is not automatically approved.
A disclaimer is not automatically a licence.
A public API is not automatically permission for commercial redistribution.
For each provider, report:
Provider.
Actual use.
Applicable terms.
Commercial-use status.
Attribution requirements.
Evidence URL.
Approval status.
Whether the provider is enabled or blocked.
Unresolved sources must not be counted as legally approved.
10. Physical hardware testing
A real human tester must conduct:
Desktop
Real GPU.
Hardware acceleration enabled.
Record GPU and browser.
Test 1280 × 800.
Test initial globe rendering.
Test representative layers from all six categories.
Inspect visual artefacts and frame stability.
Android
Physical device, not emulator.
Record manufacturer, model, Android version and browser.
Test 390-pixel equivalent viewport.
Test touch controls.
Test globe startup.
Test layer switching.
Test scrolling and navigation.
Record crashes, overheating and memory problems.
iPhone
Physical iPhone, not simulator.
Record model, iOS version and browser.
Test the same essential journeys.
Pay particular attention to WebGL, memory pressure, touch and orientation changes.
Do not claim universal compatibility from one device.
11. Independent visitor testing
Recruit three people who have not built the website.
Give them the website without explaining its controls.
Ask each person to:
Find an earthquake layer.
Open the live globe.
Identify one displayed feature.
Explain what its data represents.
Find a transport layer.
Explain one limitation.
Return to the layer directory.
Record whether they succeed without assistance.
Do not coach them through the interface.
12. Google and public release review
Inspect:
Robots meta directives.
X-Robots-Tag.
robots.txt.
Canonical URLs.
Sitemap.
Internal links.
Structured data.
Page rendering.
Search intent and independent page value.
Attribution.
Privacy disclosures.
Security contact.
Advertising, if any.
Duplicate and thin content risk.
Do not recommend adding text merely to increase word count.
Determine whether each page genuinely serves a distinct visitor need.
13. Hard pass/fail rules
Automatic NO-GO
Production engine revision cannot be established.
Critical proxy or secret-exposure vulnerability.
A blocked provider is accessible through an unintended route.
An active source is knowingly used without an adequate legal basis.
A material page claim is false or misleading.
Core globe startup fails on a supported target device.
A critical visitor task fails without an honest explanation.
Owner's explicit mandatory sign-off conditions remain unmet.
GO-AFTER
Use when the architecture and deployment appear sound but mandatory evidence remains outstanding.
List each outstanding requirement, its owner, its verification method and its release consequence.
GO
Only recommend GO when:
All mandatory checks have evidence.
No unresolved critical or high-risk finding remains.
All active sources have appropriate permissions.
The visitor experience matches page claims.
Physical hardware sign-off is complete.
The release identity is confirmed.
The rollback path is verified.
The owner retains final authorization.
Do not require every optional engine feature to work if it is explicitly excluded or accurately disclosed.
14. Required final report
Start with:
VERDICT: GO / GO-AFTER / NO-GO
Then provide:
A. Release identity and architecture assessment.
B. Twenty-seven-layer acceptance matrix.
C. Desktop, Android and iPhone results.
D. Proxy, deployment and security findings.
E. Licensing findings.
F. Search and Google-quality findings.
G. Critical, high, medium and low defects.
H. Evidence missing and why it matters.
I. Three cheapest risk-reduction actions.
J. Exact conditions for the owner to authorize indexing.
15. Final challenge
Before submitting, answer these questions:
What is the strongest evidence that this release is actually ready?
What is the strongest evidence against release?
What is the most likely defect that would escape the current CI?
Which claims are supported only by the developer's own reports?
Which sources remain legally ambiguous?
Is the static-page architecture genuinely necessary?
Is any custom infrastructure duplicating the engine?
What happens when every upstream provider is unavailable?
What happens when the globe cannot initialise on a visitor's phone?
What single additional test would most change your verdict?
Be adversarial, precise and fair.
The purpose is not to make the report look impressive. It is to prevent a premature production release.

GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it. Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
