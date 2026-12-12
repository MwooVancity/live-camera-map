# ChatGPT answer 2026-12-07 (chat 6b16e194, Think mode, 4m29s)

Answer Section 8 Questions
Free offer
You said:
Pasted text(9).txt
Document
Read the whole attached packet and answer exactly as its section 8 asks.
Worked for 4m 29s
ChatGPT said:
1. Restatement

You want Claude to stop treating every new data source as another table and start designing the visitor's experience before writing code.
You want a short, memorable design rule and a practical set of questions that force genuine product thinking, without mechanical restrictions or approval gates.
You also want that thinking applied to the two new data blocks and the entire layer-page system, using proven map-first products as inspiration.

2. GAP CHECK

These are the missing details ranked by how much they could change the design decision.

Priority

	

Missing information

	

How to check




1 — Critical

	

Drought data dictionary. What exactly does each D0+ through D4 field represent? Are the values cumulative thresholds? What does the feed's All US geography include?

	

Inspect ops/importers/layers.mjs, the raw source response and data/conditions/layers.json. Compare against the NDMC data definitions.




2 — Critical

	

Local drought coverage. The packet mentions national and state percentages and geographic data, but does not establish whether we can reliably answer a visitor asking about a particular county or location.

	

Inspect the source GeoJSON and statistics. Check the official Drought.gov historical data tool for its state/county capabilities.




3 — Critical

	

Felt-earthquake feed semantics. The packet says seven days, but the public EMSC felt-earthquake page describes a rolling 72-hour list. The exact importer endpoint, inclusion rules and report-count meaning need confirmation.

	

Inspect the EMSC request and response in ops/importers/layers.mjs. Compare its date range and fields with the EMSC felt-earthquake listing.




4 — High

	

What does the earthquakes page actually promise? Felt earthquakes are not the same thing as all earthquakes. A visitor searching for earthquakes today expects the broader event feed, not just events with felt reports.

	

Inspect the USGS importer, feed filters and current page contents. The USGS Latest Earthquakes explanation describes its broader event list and map.




5 — High

	

Nearby-camera usefulness. Does 1,028 mean usable cameras within 100 km, cameras in the registry, or cameras with recently checked images? What does none listed mean?

	

Trace the camera count calculation and test actual event coordinates against data/world-coverage.json and camera health records.




6 — High

	

Globe deep-link capabilities. Can a static event card link into GEV with the correct layer enabled, coordinates centred and appropriate zoom?

	

Inspect gev/src/ui and GEV documentation. Test the resulting links without modifying gev/.




7 — Medium

	

Actual page appearance. We have template source, but not complete current screenshots of the topic pages at phone and desktop sizes.

	

Capture the existing pages at 390 px and desktop, including the full scroll and open-map links.




8 — Medium

	

Source freshness versus site rebuild freshness. The three-hour rebuild cadence does not mean every underlying data source updates every three hours. The Drought Monitor publishes weekly.

	

Inspect source-valid dates, importer check timestamps and build timestamps separately. Confirm the publisher's release schedule.




9 — Medium

	

Argos Atlas's actual interface. Its map, event cards, tables, mobile layout and layer interactions remain unverified.

	

Do not crawl it. Only use owner-provided screenshots or other evidence that can be reviewed without violating the project's restriction.

The official Drought Monitor explicitly distinguishes D0, which is abnormally dry but not technically drought, from D1–D4. Its statistics are also geographic-area assessments rather than direct measurements at every address. 
Drought.gov
+1

EMSC's public felt-earthquake listing currently labels its reporting window as 72 hours, while the packet's proposed block says seven days. That is a genuine discrepancy to investigate, not something to silently reconcile. 
EMSC

The assumption most likely to be wrong: Every new licensed source deserves its own visible panel, and every panel should inherit the source's table structure.

That is a source-first assumption. The visitor doesn't care how many feeds we imported. They care whether the page answers their question.

A dataset can be valuable without deserving a standalone panel. Two sources can contribute to one useful answer, and one source can support several different ways of presenting information.

3. A — THE CLAUDE.md RULE
Recommended rule · under 600 bytes

Replace the repetitive presentation instructions in the existing page standard with this:

Markdown

## Design before data (HARD)
For every page, layer or block, name the visitor's question and the answer they should grasp in 3 seconds. Choose the clearest truthful form (map, card, chart, timeline or table)—never inherit the source's row/column shape. Explain units, thresholds, date, coverage and limits plainly. Put the answer and useful next action first; move exhaustive detail under "See all." Inspect at 390px and revise until a stranger understands it. Use judgment, not a mechanical gate.


Where it belongs and what to change:

In project CLAUDE.md:

Merge it into the existing ## Page standard at lines 53–58.

Replace the current generic typography/cards and task-first instructions at lines 57–58 with the new rule. Preserve the existing 390px, accessibility, first-screen and reduced-motion requirements in lines 54–56.

Keep the current requirement to state a provable user advantage, but revise line 38 to avoid forcing unsupported competitor claims:

Markdown

Before building, state the provable visitor advantage over our current experience; claim "Beats Argos" only when evidence supports the comparison.


The rest of the CLAUDE.md rules should remain intact, particularly the taste-before-production rule and the requirement for a fresh, brutal visual critic.

Why this is stronger than the five-line design card:

The important instruction isn't to fill in five boxes. It's to stop treating the source's data structure as the design.

The rule forces the agent to decide what the visitor needs to understand, how to make that answer immediately visible and which information should remain secondary.

A table is still permitted. A chart is still permitted. A map isn't automatically the right choice either. The design has to earn its place.

The 390px inspection and revision are important because an agent can easily produce something that looks sophisticated on a desktop but is incomprehensible on a phone.

4. B — THE THINKING PROMPT

Give Claude these eight questions before it builds any data block, page or layer.

Plain text

1. WHO IS THIS FOR?
   Who arrives here, from what search or action, and what
   question or decision are they trying to resolve?

2. WHAT IS THE ANSWER?
   What is the one-sentence answer the visitor should
   understand within three seconds? What does the data
   actually establish?

3. WHAT IS THE BEST VISUAL?
   Would a map, coloured area, proportional marker, card,
   ranked list, chart, timeline or table communicate this
   information fastest? Why is that the best choice?

4. WHAT COULD BE MISUNDERSTOOD?
   What do the numbers, units, categories, thresholds and
   counts mean? Are values cumulative or exclusive?
   Could the visual accidentally communicate something false?

5. WHAT CONTEXT MAKES IT USEFUL?
   Does the visitor need a location, comparison, trend,
   source, valid date, coverage explanation or uncertainty
   to interpret the answer correctly?

6. WHAT CAN THE VISITOR DO NEXT?
   Can they inspect an event, find their region, open nearby
   cameras, explore the globe or visit the official source?
   Does the action actually work?

7. WHAT BELONGS ON THE PHONE SCREEN?
   What is the essential first-screen experience?
   What belongs in a secondary card, expanded detail or
   "See all"? Can a stranger understand it at 390px?

8. WOULD THIS MAKE SOMEONE PREFER OUR PRODUCT?
   What specific improvement does this deliver over our
   current experience? What would confuse or disappoint a
   real visitor? Inspect the actual result, find its weakest
   part and redesign it before considering it finished.


Why this order matters

The order is deliberate.

The agent first establishes the visitor's purpose, then works out the answer, then chooses the presentation. It does not choose a table because a JSON object happens to contain rows and columns.

Question four is especially important. A visually beautiful chart built from misunderstood data is worse than an ordinary table.

Question eight prevents another problem: Claude can satisfy all technical requirements and still produce something nobody wants to look at.

The prompt is guidance for reasoning, not a mandatory form, approval process or machine gate.

5. C — REDESIGN THE TWO NEW BLOCKS
C1. US drought
Recommendation: map first

Proposed layout

U.S. Drought Conditions

U.S. DROUGHT MONITOR · WEEK OF DECEMBER 1, 2026

31.6%

of the feed's All US area is in drought (D1–D4).

Down 2.0 percentage points

From November 24

Where conditions are dry
iowafarmbureau.com

Illustrative map reference. Production should render the actual weekly GeoJSON for the supplied data date, not use this image as current data.

What the categories mean

D0

Abnormally dry

Not technically drought

D1

Moderate drought

D2

Severe drought

D3

Extreme drought

D4

Exceptional drought

Choose your area

ALL US

31.6%

D1 or worse

LOWER 48

37.8%

D1 or worse

Source data valid December 1, 2026. Values above are from the packet's supplied sample.

The important design decision is that the geographic map carries the primary information. The percentage and change give visitors a quick summary.

The most important correction: D0 is not drought.

The supplied values are:

Threshold

	

Dec 1

	

Nov 24




D0+

	

48.9%

	

53.9%




D1+

	

31.6%

	

33.6%




D2+

	

14.8%

	

16.7%




D3+

	

6.8%

	

7.7%




D4

	

2.4%

	

2.1%

A visitor seeing 48.9% could reasonably conclude that nearly half of the country is experiencing drought.

But D0 includes abnormally dry land, which the official classification explicitly distinguishes from actual drought. The more meaningful headline is D1+, or 31.6%. 
U.S. Drought Monitor
+1

There's another visualization issue: these columns are nested thresholds. Do not put them directly into a stacked chart.

After verifying the source definitions, you could calculate the individual class shares by subtracting adjacent thresholds:

Actual category

	

Calculated share




No D0 classification

	

51.1%




D0 only

	

17.3%




D1 only

	

16.8%




D2 only

	

8.0%




D3 only

	

4.4%




D4

	

2.4%

These can make a legitimate 100% stacked bar. The chart must label these as exclusive categories, not cumulative thresholds.

What goes under "See all"

The full state-level breakdown belongs here:

State name.

Percentage in D1 or worse.

Percentage in D0 or worse.

Change from previous week.

Optional full threshold breakdown.

Link to the official state/county map.

A sortable table is appropriate because someone comparing 50 states may genuinely need exact figures.

However, the first screen should not show 50 rows of statistics.

For someone searching "is there drought near me," let them find their state and then clearly direct them to a county-level official view. A state average cannot establish drought conditions at an individual address. Drought.gov provides an interactive historical tool with state and county selection and time-series views. 
Drought.gov

Important build detail: Render the actual licensed GeoJSON into a static SVG map during the build. Keep it lightweight. Use state boundaries, a clear legend and readable labels. Don't introduce an unnecessarily heavy interactive map on the topic page.

The official U.S. Drought Monitor also offers dedicated change maps, so eventually a second visual showing where conditions improved or worsened would provide more information than another table. 
Drought.gov

C2. Earthquakes people reported feeling
Recommendation: event cards plus map

The purpose of this particular dataset is different from the ordinary USGS earthquake feed.

It answers:

Where have people submitted reports that they felt earthquakes, and which events have received the most reports?

Proposed layout

Earthquakes People Felt

EMSC · PAST 7 DAYS

The most-reported event in the supplied sample was a magnitude 5.4 earthquake in Central Turkey.

stamen.com

Production: actual event epicentres, with marker sizes representing submitted felt-report counts.

Most reported events

Central Turkey

December 3 · 12:01 UTC

M5.4

355 reports

Croatia

December 3 · 16:13 UTC

M2.6

339 reports

Santa Monica Bay, California

December 3 · 20:05 UTC

M4.0

231 reports

These are source-reported felt-report counts, not a census of everyone who felt the earthquake or a damage assessment.

The example numbers are taken from the packet, not presented as today's current events.

The map design

Each earthquake gets a marker at its epicentre.

Use marker size to show the number of felt reports. Keep magnitude in the event card and marker label, rather than attempting to encode too many things through colour.

There is a crucial limitation: the fields provided in the packet include the earthquake's coordinates and the total number of felt reports. They do not establish the individual locations of those reports.

Therefore:

A marker shows an earthquake epicentre.

It does not show the area in which people felt the earthquake.

It does not show the intensity of shaking.

It does not establish damage.

Do not generate a fake heatmap or shaded impact zone from a single report count.

How to incorporate road cameras

This is where God's Atlas can have an advantage over a generic earthquake map.

For an event, display a secondary action:

Explore nearby road cameras

The action should open the globe at the event's location with relevant cameras visible.

However, I would not make the number of cameras the headline. In the supplied sample, Santa Monica Bay has 1,028 cameras within 100 km, while the other two events have none listed.

A count within 100 km does not establish that a camera can see the earthquake location or show damage.

Keep that information secondary, label the radius explicitly, and distinguish zero matches from unavailable or unchecked camera data.

What goes under "See all"

A sortable event list or table is appropriate here.

Field

	

Purpose




Location

	

Identify event




Magnitude

	

Understand earthquake size




Felt reports

	

Compare submitted reports




Date/time

	

Establish recency




Nearby cameras

	

Optional navigation to cameras

Allow the visitor to sort by most recent or most reports.

For individual events, link to the EMSC report and its own felt-report map when available. EMSC's public listing already presents magnitude, location, time and report count, with links to event and felt-report maps. 
EMSC

One additional correction: Don't call this the entire earthquakes-today experience. This is a felt-reports supplement. The broader earthquake page needs the ordinary earthquake event feed as its primary dataset.

6. D — REDESIGN THE ENTIRE /LAYERS/ PAGE PATTERN
Verdict: every panel should not be a table

The current implementation has made a structural mistake.

The template effectively says:

Plain text
For every data part:
    Show title
    Show note
    Show table
    Show number of additional results
    Show source and data time

That means a weather model, satellite detection, earthquake, drought assessment and space launch all receive essentially the same presentation.

That's not a design system. It's a generic data renderer.

The packet's template confirms that every panel is produced through tables.map() and gets a table.

What God's Atlas should take from it:

A visitor should not need to understand the underlying weather data schema.

Show the actual geographic pattern, explain the colours, show the valid time and let them inspect a location.

The equivalent for drought is a map with a category legend and a regional detail view.

The equivalent for earthquakes is a map with event markers and a detail card.

USGS Latest Earthquakes

USGS Latest Earthquakes

Official earthquake map

Map, event list and settings

This is probably the most relevant earthquake reference.

USGS documents three primary interface areas:

Event list.

Geographic earthquake map.

Settings and options.

Visitors can pan and zoom, select an event from the list or map, open its detailed event page and customize the view. The application also provides selectable time periods and magnitude thresholds. 
U.S. Geological Survey
+1

What God's Atlas should take from it:

The map and event list complement each other.

Some visitors understand an earthquake better geographically. Others want to scan a list and compare magnitude, location and time.

Don't force everyone into one presentation.

For your felt-earthquake block, use this concept but make the report count a meaningful additional field.

FlightRadar24

Flightradar24

Official website

Map selection and object details

FlightRadar24 integrates the selected object's details directly with the map experience.

Its flight detail panel displays identification, route, flight progress, speed, altitude and other information. Its filters offer predefined categories and custom selections. The global playback feature includes a timeline, variable playback speed and Map/List views. 
Flightradar24 Blog
+2

What God's Atlas should take from it:

A map marker should lead somewhere useful.

Selecting an aircraft should reveal information about that aircraft. Selecting a ship should reveal information about that ship. Selecting an earthquake should reveal information about that earthquake.

Don't make a visitor leave the visual experience and hunt through an unrelated data table.

The filter-and-timeline concept is also useful for historical snapshots of layers, provided the underlying data supports it.

Drought.gov

Drought.gov

Official drought monitor

Geographic classifications and changes over time

This is the strongest reference for the drought block.

Drought.gov provides:

Geographic drought classification maps.

Explanations of D0–D4.

State and territorial coverage.

Weekly updates.

Change maps showing improvement or deterioration.

Historical time-series comparisons.

County and state selection in its historical data tool.

Tabular downloads for people who need exact data. 
Drought.gov
+2

What God's Atlas should take from it:

A good drought product is not simply a collection of percentages.

It shows where the classifications occur and what those classifications mean. It helps the visitor understand the change over time.

The data table is available when someone needs it, but the map provides the immediate geographic answer.

GodsView AI

GodsView AI

Official website

Public interface tutorials checked November 2026

This is particularly interesting because its public documentation actually explains how it handles tables.

Its documented workflow is:

Start on the map with a relatively limited set of information enabled.

Click an aircraft, earthquake, ship or other object.

Open a contextual detail card.

Open the separate data panel to see counts and organized lists.

Expand the data panel to access its Global Data View, which contains full-screen tables.

Its layers are also grouped by subject, with a search option and filters. Its own tutorial advises against switching on too many layers simultaneously. 
Tutorial
+1

This answers your original question about the tables.

GodsView AI does have tables. But its documented map workflow does not simply make a table the primary presentation for every dataset.

It separates two different jobs:

Exploring geographic information on a map and inspecting individual objects.

Viewing structured records in a dedicated data view.

That is an important distinction.

A table is not inherently bad. Making it the default answer to every question is the problem.

Argos Atlas

Argos Atlas

Website
UNVERIFIED

No interface audit performed

The project's own instructions prohibit browsing Argos Atlas. I have not independently verified its internal data presentation, its earthquake interface, its drought interface or its table behaviour.

Therefore, I would not claim that its tables work a particular way.

The supplied packet establishes only that it is considered a map-first competitor and that its detailed design is unknown.

That evidence is insufficient for a feature-by-feature comparison.

The design lessons worth borrowing

Product

	

What to borrow

	

Application to God's Atlas




Windy

	

Geographic overlays and location picker

	

Weather, drought and other geographic conditions




USGS

	

Map plus event list and event details

	

Earthquake pages




FlightRadar24

	

Selectable markers, detail cards and filters

	

Flights, ships, satellites




Drought.gov

	

Classification maps and change comparisons

	

Drought and environmental conditions




GodsView AI

	

Context cards plus separate structured data view

	

Whole globe and layer pages




Argos

	

UNVERIFIED

	

No design decisions based on assumptions

8. MY FINAL RECOMMENDATION

I would make three decisions before Claude builds anything else.

First: stop making new tables the default.

Don't delete tables. Don't ban tables. Give them a proper role as a secondary way to inspect and compare data.

Second: redesign these two blocks before expanding the layer system.

The drought map is a particularly strong opportunity because the source provides actual geographic classifications and historical comparisons.

The felt-earthquake block is a good opportunity to combine geographic event information with God's Atlas's existing road-camera coverage, provided the camera relationship is clearly explained.

Third: redesign the shared page renderer around visitor questions, not database structure.

Keep the static Astro architecture. Keep the existing source permissions, timestamps, accessibility and security rules. Keep the globe untouched.

Change the thinking behind what visitors see.

The practical competitive advantage should be:

God's Atlas combines official geographic information, understandable explanations, individual event details and relevant road-camera exploration in one free experience.

That is a more meaningful product direction than trying to make every dataset look impressive.

And one final point: don't ask Claude to redesign 20 layers at once. Have it redesign these two real examples, inspect both at 390px, challenge the result and only then establish the reusable design patterns.

That is how you prevent the same table-first mistake from spreading across the entire website.

ChatGPT can make mistakes. Check important info.
Latest response




Think
