# Explorer reports 12-21 (workflow wzw3salui: 7 fresh agents, own real Chrome, desktop, all 26 layers, four kinds: A first-timer, B the job, C open exploration, D every control). Agent-written, not machine evidence; verbatim.

This pass is partial. The A kind was done for all four layers. B, C and D were only done in depth for earthquakes, fires and wind, and only lightly for wildfire outlines. I also stopped before checking two things: which burn area is the largest, and the "scrub time" part of the wind job.

**Earthquakes**

A. 1) Yes, it's a quake map of the last 24 hours at magnitude 2.5 and up. 2) Yes, the layer card says "Loaded" and shows a USGS "10s ago" stamp. 3) Yes, it credits USGS, with a "Smaller quakes are left out" note. 4) Yes, once on the map. The page shows only a loading globe, with no preview. The globe button opens the map with 44 quakes labelled M2.5 to M5.4.

B. I clicked the biggest label, M5.4. It's a "Moderate" quake, 10 km deep (shallow), on the northern Mid-Atlantic Ridge, 21 h ago. The card has a depth bar (0 to 700 km) and a USGS link. I could not change the time window, because no control for it exists. The layer is fixed at 24h.

C. I found these:
- Fly to, Pin and Ask-the-map buttons on the card.
- A "nearest to view" list, paged 1–5, 6–10 and so on.
- Search "earthquakes" offers the layer, a "Go to" and a chat option.
- Tools holds Import, Draw, Recent imagery and four workflows.
- Visual holds styles, map sources and effects.
- Authoring holds scenes and shots.

D. Controls tried:
- The row's ON toggle, which is the only control.
- Card expand and collapse.
- List paging.
- Context panel collapse. I tried the Context play button but never saw it do anything.
- Pressing a Visual style button switched the whole map to FLIR by accident. Nothing in the UI said this was a different mode.

The layer reads "44" loaded but the nearest-list says "of 34". The M5.4 label shows on the globe, but the card says "21 h ago".

**Active fires**

A. 1) Yes, it's satellite heat detections in the last 24 hours. 2) Partly. The map shows "LIVE · updated 2m ago", but the page says a detection can be hours old. 3) Yes, it credits NASA FIRMS and warns it's not always a wildfire. 4) Yes. The globe opens with 47,389 detections.

B. I clicked the nearest fire in the list (FIRE-35326) and the map flew to it. The card shows 51 MW, "nominal" confidence, N21 VIIRS satellite, 11 h ago, with a power bar. Confidence has All, Nominal+ and High settings. High gave "3,683 of 47,389", with none within 250 km. Nominal+ gave about 40.6%. A single fire was visible at about 14 km altitude.

C. Fire Perimeters switched on by itself when I opened a fire ("City view · fire perimeters on · Undo"). Live Flights also started loading, which I didn't ask for. A "Hazards within 250 km" box said "21 satellite fire hits". There's a radius slider (25 to 1,000 km) and an overhead range slider.

D. Controls tried:
- The confidence buttons all worked.
- The Fire Intensity slider worked: dragging to ≥63 MW gave "1,000 of 47,389". The 51 MW fire stayed on the map anyway.
- The radius and overhead sliders and the row's ON toggle I did not operate.

Fire names are bare IDs like "FIRE-35326", and the confidence and intensity filters sit far down the Context panel.

**Wildfire outlines**

A. 1) Yes, it shows mapped outlines of current US wildfires with size and containment. 2) Unclear. The map says "Loaded · 3 s". 3) Yes, it credits NIFC and has clear "US only" and "can be larger than shown" warnings. 4) I would say yes. The globe opens on the US with 27 outlines.

B. I did not find the largest. I opened the nearest, "Willow" in Colorado: 7,359 acres, 100% contained, outline visible at about 32 km altitude. It was last grown Jul 21 and updated 95 days ago, which is odd for "current" fires. The card lists cause, behaviour, personnel and cost ($37M). The list has no sort by size.

C. The card has a "Recent imagery here" button, a "More details" fold (local time, weather, position, source) and an Aspen Acres neighbour list. I did not open the imagery button.

D. In the layer row, Fire Perimeters shows AUTO and ON, count 27, with the note "Last growth counts from WFIGS mapping time… simplified to ~100 m". I did not toggle it.

**Wind**

A. 1) Yes, it's a world wind flow on the globe. 2) The panel says "Updated 12 h ago", and the page says it's a forecast, not a measurement. 3) Yes, it credits NOAA GFS and ECMWF. 4) Partly, because several controls I expected aren't there.

B. I saw the flow immediately, with a 0 to 108+ km/h legend. There is no altitude or speed-range control (the page says 10 m above ground). There is no time scrub either. I did not find any other time control.

C. Read wind at map center gave "8.9 km/h from WSW, valid 12-21 06:00 UTC" (the map's own labelling).

D. Controls tried:
- Model: ECMWF worked. The map went blank while loading, then "load complete".
- Field: Pressure (a legend "Sea-level pressure"), Temperature (a legend "−40 to 50 °C") and None.
- Units: m/s worked (2.5 m/s).
- Motion: I didn't confirm it.
- Read wind and Clear reading.

I never tried mph, GFS again, or the Context play button here.

**Overall**
- Hard to discover: the confidence and intensity filters, the "Read wind" button, and the fact that the Context panel layer card expands.
- Expected but not found: a quake time window, a wind altitude control, a wind time scrub, size sorting for fires, and acres in the perimeter list.
- Useful: the ID-only fire list is hard to read, but flying to a fire worked well.
- Frustrating: unrequested auto-enables (perimeters, flights), panels jumping while data loads, and the accidental FLIR switch.

I closed the one tab I opened. The tab already open when I started was left alone.

=====
This pass was thinner than you asked for. I read all four pages and used the map for rain, clouds and lightning, but I did not open a hurricane storm, and in kind D I only found the controls and tried some of them. I closed the tab I opened and left your own tab alone.

## Rain radar
**A (first-timer, 30 seconds)**
- What is this? Yes. Rain over the contiguous US, updated about every four minutes.
- Live or current? Partly. The page says "about every four minutes" but shows no timestamp. The map card does: "Updated 7 min ago, observed 05:27 UTC".
- Trust? Yes. It names NOAA nowCOAST and warns "A gap is not proof of dry weather."
- Job in 30 seconds? No. The embedded globe on the page was only a logo placeholder, so I had to click the globe button.
- First map screen: the US from about 6,000 km up, with faint rain colours and the Esri base map.

**B (the job)**
- I could not "scrub back one hour." The timeline slider spans about two weeks, so one hour is under 1 pixel of slider.
- Clicking near the left end jumped to Dec 7. That turned on Satellites by itself, with an "Undo" bar, and the rain card said "No imagery, no frame within 30 min of 12-07".
- Later I pressed Left three times on the slider. It landed mid-slider with no clear time shown.
- I never got a clean one-hour-back view.

**C (open exploration)**
- The weather card shows a colour scale of 10 to 80 dBZ, with an "Observed ... 7m ago" line.
- Clicking LIVE auto-enabled Flights, Cyclone advisories and Earthquakes (24h), and Undo did not turn them off. That surprised me.
- The "Real-time" dropdown did nothing visible when I clicked it.
- I did not try search, fullscreen, copy link or the other panel tabs.

**D (every control)**
- ON toggle: switches the layer on and off.
- Soft: fainter radar.
- Vivid: not tried.
- View US radar: moved the camera to about 8,000 km up, which is further out than where I started.

## Satellite clouds
**A (first-timer, 30 seconds)**
- What is this? Yes. Infrared clouds, day and night.
- Live? The page says the worldwide picture is "2 to 3 hours old". The map card says "Updated 7 min ago" for North America and "2 h ago" for Global.
- Trust? Yes. It names NOAA GOES and warns that square edges can show where pictures meet.
- Job in 30 seconds? No, same placeholder globe as rain radar.

**B (the job)**
- I found the layer through the layer-list search, zoomed to the US, and saw clouds.
- On North America the clouds covered only the north-west corner, which looked sparse.
- I did not scrub the timeline for this layer.

**C (open exploration)**
- Global shows a grey full-disk picture. It is clearly older.

**D (every control)**
- ON toggle: works.
- Region (N. America / Global): Global made the picture grey and wider, and the update time jumped from 7 minutes to 2 hours.
- Image (Clouds only / Full): I clicked Full. It was unclear what changed.
- Filter slider: it fell from 100% to 0% by itself when I switched to Global.
- Soft, Vivid and View coverage: not tried.

## Lightning
**A (first-timer, 30 seconds)**
- What is this? Yes. The page says it is a density picture on an 8 km grid, not single strikes.
- Live? "Last 15 minutes of data". The map said "Updated 20 min ago".
- Trust? Good. It gives the area (110°E to 0°, 25°S to 80°N) and says "Never use it to decide you are safe outdoors."
- Job in 30 seconds? No, same placeholder globe.

**B (the job)**
- I turned it on and clicked "View Americas & Pacific". The camera went to about 18,400 km up.
- I saw no density grid at all. Flights and satellites were also on and cluttered the view, and it is December.
- The only scale I found was the card: "0.1 to 300+ strikes/km²" with a colour bar.
- I could not confirm a grid exists.

**C and D**
- The only controls are the ON toggle, Soft/Vivid and View Americas & Pacific.
- I tried View Americas & Pacific only. I did not try Soft or Vivid, and I did not check whether a quiet map is explained anywhere.

## Hurricanes
**A (first-timer, 30 seconds)**
- What is this? Yes.
- Live? "A current advisory" is the only hint.
- Trust? Yes. It names NHC, CPHC and the Joint Typhoon Warning Center, and tells you to follow your national weather service.
- Job in 30 seconds? The page does say "When no storm has an advisory, the globe shows none."

**B (the job)**
- In the layer list the layer is called "Cyclone advisories" (AUTO, ON, source NOAA NHC/CPHC/JTWC) and was already on.
- I saw no storm on the globe from the whole-planet view. I never opened a storm card or looked closely, so I cannot say whether there is truly none or I missed one.

**C and D**
- Not done.

## Overall
- **Hard to discover:** the globe button is the only way into the map, since the page's own globe never loaded. The two-week slider makes "one hour back" nearly impossible. The layer list is a search box.
- **Expected but not found:** a plain "back 1 hour" step, a visible lightning grid, and a hurricane-specific empty message inside the map.
- **Useful:** the card timestamps and colour scales, and the honest warnings on each page.
- **Confusing or frustrating:** scrubbing and LIVE switch on other layers and don't fully undo, the Filter slider resets by itself, and the page name "Lightning map" doesn't match the layer's name.

=====
**Scope note.** I ran all four kinds (A to D) on each layer, but with uneven depth. Flights got the fullest C and D pass. Ships, trains and buses got the job plus a few controls each. I did not try search, share/copy link, fullscreen or the Stories button on any layer. I did not try the Pin or chat-bubble buttons, 2D or tilt views, or time controls. I did not exhaust every control on ships, trains or buses. I closed the tab I opened. Tab 755504585 was already open before I started, so I left it alone.

## FLIGHTS
**A.**
1. What is this? Yes. "Aircraft in the air worldwide. Pick one to see its height and speed."
2. Live or current? Partly. The page text says nothing about freshness. The map card says "2 min ago".
3. Can I trust it? Yes. It names OpenSky and adsb.lol, says some aircraft are missing and says "Not for navigation".
4. Can I do my job in 30 seconds? Not on the page itself. The embedded preview was a grey box and the only action is the globe button.

The map opens on a whole globe covered with planes. A panel on the right lists the nearest flights.

**B.** I clicked the nearest flight, AAY238, which is an Allegiant A320. I do not know where I was "near", because the page never located me.
- The card showed altitude 21,900 ft, speed 371 kt and heading 2°.
- FOLLOW switched to "FOLLOWING" and the camera dropped to the plane. A label above it read "FL219 · 371 kts · Airbus A320".
- ENTER COCKPIT opened a first-person view with a heads-up display. It showed ground speed 371, altitude 21,900, a flight list on the left and "Region unavailable" in the local-info box on the right.
- Exit Cockpit and Reset buttons are at the bottom. They worked.

**C.**
- The card has four view tabs (photo, 3D, eye, map).
  - The photo tab showed a real photo with credit.
  - The 3D tab showed a model with "Descending 1,000 ft/min".
  - The eye tab showed a cockpit-style view.
  - The map tab showed a road map with Greenwood US, Huntsville and Myrtle Beach.
- MORE DETAILS lists registration, squawk, ICAO24, country, measured height, vertical rate and position.
- Scrolling further shows a Radius slider and an Overhead range slider, both 25 to 1,000 km. Below them are a "Near AAY238" list of 35 flights (page 1 of 135 pages, 5 per page) and a fire-perimeters list.
- I did not touch the sliders.

**D.**
- Data Layers has a Live Flights row. It shows 5.9K, an "ON" toggle and category chips: airliners, regional, business, light, helicopters, ground and other. There are also Satellites, Military Flights, Local ADS-B, Live Vessels and others.
- I clicked the Helicopters chip, then the "2M AGO" badge, and the layer ended up OFF. I think the badge acts as the toggle, but I am not sure which click did it. All planes vanished.
- Clicking it again re-enabled the layer.
- Clicking the layer name changed nothing.

**Hard to discover or understand.**
- The toggle looks like a status badge.
- The cockpit's "Region unavailable" is unexplained.
- Military Flights shows "Unavailable: data source not configured".

**Expected but could not find.** Departure and arrival airports and a route line. The card also never named the airline in words (it showed a flag and "Airliner").

**Useful.** The photo, the 3D tab and the cockpit.

## SHIPS
**A.**
1. What is this? Yes. "Ships broadcasting their position in 14 busy-water areas."
2. Live? Not stated on the page. The map says "AISStream 15s ago".
3. Can I trust it? Yes. It says open ocean is not covered, some ships go dark, "Not for navigation", and names Open Waters AIS.
4. 30-second job? The page shows a live preview of the English Channel with ships, which helps.

The map opens over the Channel with 12,000 vessels loaded and 7,055 in view.

**B.**
- I clicked the nearest ship, TOSCA, which was 6.9 km away.
- The card shows name TOSCA and speed 8.5 kt. **Type is a dash**, so no type was shown. MORE DETAILS did list a category of "Other".
- Course was 45°. I also saw the MMSI number.
- FOLLOW worked. BRIDGE VIEW opened a bridge screen with a radar, speed over ground 9 kt and course 045.

**C.**
- The card has photo, 3D and map tabs. The 3D tab showed a generic ship model.
- After I clicked the ship, a "District view · Street traffic ON" banner appeared and I did not choose it. The base map went almost entirely dark. The banner said "Simulated: traffic service unreachable". I could not tell why the map went dark.
- Escape exited bridge view.

**D.**
- The Live Vessels row has chips: tankers 687, cargo 1.2K, passenger 628, fishing 238, service 755, leisure 934 and other 7.5K.
- I clicked the Tankers chip and the count dropped from 12.0K to 11.3K, so it filters.
- Street Traffic is a separate row with Auto and Fallback tags, a TomTom / OSM / Hybrid selector and a Vehicles / Dots style switch.
- I clicked Dots. I did not see what changed.

**Frustrating.** The ship type was blank and the map went dark.

## TRAINS
**A.**
1. What is this? Yes. "Trains moving now, in Finland, Norway, Spain and parts of the United States."
2. Live? Not stated on the page. The map says "GTFS-RT 15 s ago".
3. Can I trust it? Yes. It says most countries are missing, "for timetables use the operator", and the railways' own feeds.
4. 30-second job? The page shows a preview, but the real job needs the map.

The map opens over southern Finland with 131 rail vehicles.

**B.**
- I opened the nearest train, 9635. The card shows "VR (Finland)" as operator and a speed of 55 km/h.
- The label above the train said "Route R · Local rail · VR (Finland) · Finland". MORE DETAILS showed route "HKI_TPE_R_HL_10", type Local, mode Rail and region Finland.
- So I could read both the route and the operator.
- The route code is cryptic.

**C.**
- FOLLOW worked. The card has 3D and map tabs.

**D.**
- The Rail row has chips: local, regional, national and international rail. I clicked Regional and the count went from 131 to 124.
- A Transit row opened automatically, with 1.1K vehicles.
- The "Street traffic, Transit on" banner appeared again.

**Frustrating.** The map auto-switches on other layers when you select something. The route name needs decoding.

## BUSES AND TRAMS
**A.**
1. What is this? Yes. "City buses and trams moving now," from Prague to Rio, and it says it opens over Prague.
2. Live? Not stated on the page. The map says "7 s ago".
3. Can I trust it? Yes. It names the agencies' own feeds and says to use the operator for timetables.
4. 30-second job? The page is simple, and the map opens straight onto a very busy Prague.

The map shows 2,897 transit vehicles, with trails and icons everywhere.

**B.**
- I clicked a bus, vehicle 3967, from Prague PID.
- The card showed Route 199 and mode Bus. It also showed motion "No recent fix", a position, and data source GTFS-RT.
- **I could not find a next stop.** I scrolled the whole card and found none.
- I also did not get the line's headsign or destination.
- Click targets are small and dense, and my first click missed.

**C.**
- The card has 3D and map tabs and a "Near" list of nearby vehicles.
- The list showed 2,896 vehicles, split into bus 2,213, tram 358 and rail 205. I did not check what the colors on the map mean.

**D.**
- I did not operate the Transit row's chips for buses or trams.

**Frustrating.** The job asked for the next stop and it does not exist, at least for this vehicle.

**Useful.** The Prague density and the "Near" list.

=====
**Scope note.** I did all four kinds (A to D) on each layer, but the walk was shallower than "exhaust everything". D lists only the controls I actually touched. I did not test searching, sharing or fullscreen. I used a desktop Chrome window only, not a phone. Tab 755504585 was already open when I started; I left it alone and closed the one tab I opened.

# traffic-cameras

**A.**
1. What is it? Yes. The page says "public road cameras on a 3D globe".
2. Live or current? Unclear. The page gives no freshness cue, and its embedded preview was a black box.
3. Trust? Partly. It names public camera networks, links a Sources page, and says pictures show for Hong Kong and Iceland only.
4. Job in 30 seconds? Yes, via the globe button.

The map opens over Hong Kong with green numbered camera clusters.

**B.** I clicked a camera, "Argyle Street near Yim Po Fong Street [K202F]". A live picture showed, with a burned-in timestamp, plus the source (Transport Department), field of view and range. The expand button opened a large viewer.

**C.**
- Pin and Dock worked: Dock made a floating live "Live" picture-in-picture window.
- A "Camera settings" tab and a "Pinned" tab appeared.
- A "Hop between cameras" toggle, the arrows on the layer row, and Fly To also worked.
- I did not check any non-Hong-Kong city to confirm the "pictures for Hong Kong and Iceland only" claim.

**D.**
- Projection off turned the picture on the map into a red cone.
- Coverage on showed a green or yellow viewshed.
- Hop on moved the view to a new camera ("Nathan Road near Lai…").
- Cameras off showed "CAMERAS OFF" in the card; on again showed "Loading frames".
- Layer filter set to Cameras: worked.
- Street Level toggle: I clicked it but could not tell what it changed.

**Hard to discover or understand:**
- Dock and the Camera settings tab are not obvious.
- Cameras showed 6,284 worldwide, but the layer row said 904 in view.

**Expected but not found:** pictures outside Hong Kong and Iceland. Not tested.

**Useful:** a real live picture in two clicks. **Frustrating:** the black preview box on the page.

# satellites

**A.**
1. What is it? Yes.
2. Live? Partly. The page says positions are calculated from published orbits. The map showed a LIVE button and a clock.
3. Trust? Yes. CelesTrak is credited, and the page admits not every satellite is shown.
4. Job in 30 seconds? Yes.

The page's own preview shows a spinning globe full of dots. The map opens on a globe with about 1,299 satellites and a list.

**B.** I selected GOSAT (IBUKI) from the list. The card showed the name, source, group (IMAGING), inclination 98.1°, altitude about 673 km, an orbit track and a footprint. I toggled the IMAGING chip off and on in Data Layers. The URL changed, which suggests it worked.

**C.**
- Follow worked.
- Orbital view is a satellite's-eye view. It had Zoom, a Swath readout, Prev/Next visual styles (FLIR worked), Display sliders, a nearest-satellites list and Exit Orbit.
- I clicked Radio but got the Display panel instead. I did not get to look at Radio itself.
- Selecting a satellite also turned on Flights, cyclone advisories and earthquakes, with an Undo.

**D.**
- Group chips: STATIONS, IMAGING, NAV, TELECOM, STARLINK (greyed), PROBES, DEBRIS, CLASSIFIED.
- The row shows "DEGRADED: Amateur Optical Tracking (SeeSat-L) feed unavailable".
- I tested the IMAGING chip only.

**Hard to understand:**
- "Degraded" is shown while the layer still works.
- Extra layers switch on by themselves.
- I did not check whether the 1.3K count dropped when IMAGING was off.

# rocket-launches

**A.**
1. What is it? Yes.
2. Current? Yes. The page says launches of the past 30 days, and the map showed a time bar with LIVE.
3. Trust? Yes. Launch Library 2 is credited, and the page says details can change.
4. Job in 30 seconds? No. The page states planned launches are not shown, so "next launch" is impossible.

The map opens on a globe with labelled rockets and a "Space Missions (30d)" list.

**B.** The top item, LONG MARCH 8A (2026-12-21), is a past launch: "Launch successful", 12:46 AM UTC. Launch site is Commercial LC-1, orbit Low Earth, altitude 550 km, payload "unavailable". Its track shows as a projected orbit and "reconstructed estimate".

**C.**
- Fly To and Replay both worked. Replay showed a T-minus countdown, "LAUNCH STANDBY" and a rocket model.
- A radius slider listed nearby items.
- I did not scroll the whole mission list.

**D.**
- Replay, Fly To, Pin, a Radius slider (25 to 1,000 km) and nearby-layer rows.
- Extra layers turned on by themselves (district view with Street Traffic).
- A "SIMULATED — TRAFFIC SERVICE UNREACHABLE" banner appeared.

**Confusing:** the Replay "T-10" countdown for a launch that already happened. **Expected but not found:** a real next-launch list.

# whales

**A.**
1. What is it? Yes.
2. Current? Yes. It says recent days, and the map says "seen 11h ago".
3. Trust? Yes. Acartia is credited, and the page says reports come from people and places are rounded.
4. Job in 30 seconds? Yes.

The page's own preview already showed orca pins near Seattle. The map opens over the Salish Sea.

**B.** I clicked an Orca pin. The popup said "seen 11h ago, Reported by Spotter-API (Conserve.io), Acartia, CC BY 4.0, Salish Sea", with links to Acartia and Be Whale Wise. The side card showed a mini-map (Oak Harbor), Fly To and Pin. Fly To zoomed in to about 1.6 km. I did not use the card's sighting list or other markers.

**C.**
- The map had GRAY WHALE and ORCA labels and 31 sightings.
- The card showed licence and credit with working-looking source links.
- A radius slider was there.

**D.**
- Layer row: DEGRADED, "iNaturalist HTTP 403".
- Chips: CONFIRMED, ALL, BIRDS, MAMMALS, WHALES, INSECTS, PLANTS.
- My clicks landed on INSECTS and BIRDS because the layout shifted.
- The orca stayed visible with BIRDS selected, so that filter did not visibly change anything.

**Frustrating:** the "Degraded" tag and a raw "HTTP 403" shown to visitors. Filters are fiddly to hit and seem not to hide other types.

=====
**Scope note:** I did all four layers, but depth varies. Shipwrecks and News got real exploration. Sea marks and ski pistes have very little to operate. I did not open the news story in the publisher's site (see News B). I did not look at phone size. Tab 755504585 was already open when I started, so I left it alone and closed the one I opened.

## SHIPWRECKS
**A.** (1) Yes: recorded wrecks, about 7,000 in European waters plus famous ones worldwide. (2) Not stated. No date or freshness on the page. (3) Partly. It names EMODnet and Wikidata and says "Not for navigation or diving plans", but I found no per-wreck credit on the page itself. (4) No. The page has a title, one line and a button, and the preview globe was still loading, so I had to click through. The map opened on a globe with about 7,978 wreck icons, a Wikidata-attributed "nearest to view centre" list, and the context panel.
**B.** I clicked H. L. Hunley in the list. The map flew to Charleston and opened a card with the name and "Wikidata". Under "More details", Era read "Undated". So I got the name but not a year. The card also showed vessel type (preserved watercraft), position and a weather line.
**C.** Radius slider (25 to 1,000 km), a Pin button, an "Ask the map" button, and a Fly to button. "Near H. L. Hunley" listed 2 shipwrecks plus other layers that had turned themselves on (Live Flights 17, Fire Perimeters 5).
**D.** Layer search for "wreck" found the row. ON toggle: off removed the layer from the context list, on restored it. FROM year (1435 to 2026): choosing 1900 cut the count from 8.0K to 2.4K and the label showed "1900-2026". TO year: not touched. Legend dots (before 1900, 1900-1945, after 1945, date unknown): looked, not clicked.
**Hard to discover:** the year filter is buried in the layer row. Fire Perimeters and Live Flights appeared in my results without my asking.
**Expected but missing:** a year on the Hunley card. Wrecks I saw were undated, and I did not check others.

## SEA MARKS
**A.** (1) Yes: buoys, lights and harbour marks. (2) No indication. (3) Partly: OpenSeaMap named, "Not for navigation". (4) Partly. The preview picture showed marks, but I could not tell what to do. The globe button opened at Rotterdam, zoomed in on a harbour, with red and green marks, light arcs and lit buoys drawn.
**B.** Marks were drawn on a harbour with no extra zoom needed. Clicking one did nothing, as described.
**C.** Nothing to click. The globe left the layer out of its context panel; it only appeared under the layer search.
**D.** The only control was the ON toggle: off removed the marks, on restored them. The row said "OpenSeaMap · never" (never refreshed) and a count of 1.
**Hard to understand:** no legend, so I could not tell what each symbol means.

## SKI-PISTES
**A.** (1) Yes: ski runs and lifts on mountains, opening at Chamonix. (2) The page says volunteers map runs and the map does not say which are open. (3) Yes, that caveat is honest, and OpenSnowMap is credited. (4) Yes, if the job is simply seeing the slopes. The map opened at 20 km up, over Chamonix, with large blue icon-and-label blocks (Brévent, Les Planards, Aiguille du Midi).
**B.** At 20 km the blocks covered the view and the runs were hard to read. After scrolling the wheel up the view dropped to about 5.6 km and I could see a lift line with pylons and small coloured run traces. Weak but present.
**C.** Clicking things showed no cards. The context panel listed "Ski Pistes · Live" with a line about downhill and cross-country runs and lifts.
**D.** Only an ON toggle, which worked both ways.
**Frustrating:** the first view is mostly label clutter.

## NEWS
**A.** (1) Yes: conflict news from the last 24 hours, linked to publishers. (2) Yes. The map's panel said "Updated 7 s ago" and cards showed times like "5 h" and "1 h". (3) Yes. GDELT is credited, and the page says places are computer-guessed and can be wrong. (4) Yes. The page showed a globe with gold markers I could click.
**B.** Clicking a marker near Colombia opened a card: "US military kills 4, strike alleged drug boat Caribbean while 3 survive eastern Pacific", publisher wndu.com, place Caribbean Sea. A hover tip showed "Source: wndu.com" with a "via GDELT Project" credit. I clicked the Source button, but no new tab appeared, so I could not confirm the story link opens, and I could not tell why.
**C.** Inspect and "News · 188" tabs sit in the right panel. The News tab lists stories newest first, with severity labels (MAJOR, SIGNIFICANT). It has Conflicts and Local, plus All 559 and Worldwide filters, and a "Last 24 h" and category dropdown.
**D.** The layer row's "<" button flew the map to the Bangladesh story (this story was the first in the list). ON toggle: not touched. Local view: "News · 0" and the message "World News API key required. Needs WORLDNEWSAPI_KEY — add it in Provider Settings." That is a dead end for a visitor. I switched back to Conflicts.
**Expected but missing:** a link to the story that clearly opens.

=====
**Note on scope:** I ran all four kinds on all three layers. I did not open the Data Layers, Tools, Authoring or Visual menus. I couldn't hear audio, so "playing" below means the screen said so. I closed every tab I opened. The one tab left is the owner's own.

## RADIO

**A. First-timer**
- What is this? Yes. "Internet radio stations placed on a globe."
- Live or current? Partly. It says a station "can stop at any time" but gives no data date.
- Trust? Yes. It credits Radio Browser and links "Sources and licences".
- Job in 30 seconds? Not on the page. It only has a globe button.
- Map first screen: the globe, with green clusters like "195 MUSIC" and "53 NEWS". The Radio panel already lists 750 stations.

**B. Job**
- I clicked "RMC Info Talk Sport". It showed LOADING, then PLAYING with a green dot.
- I changed the filter from All to News (105 stations) and then Jazz (46).
- The playing station was not in the Jazz list. The tuner said "Playing RMC Info Talk Sport · outside current filter". That is honest, but surprising.

**C. Exploration**
- Genre chips include News, Talk, Jazz, Hip-Hop, Latin and more. An arrow expands them into a long list that also contains place names such as "15th arrondissement of Paris".
- Clicking a dot on the globe starts that station ("Buffering broadcaster stream...").
- Pin opens a Pinned tab, where a tap plays a pinned station.
- "Station site" opened kexp.org in a new tab.
- Search "Tokyo" plus the Jazz filter gave 0 results. Filters and search stack silently.

**D. Controls**
- Station list prev/next paging.
- Pause, Fly To and Pin.
- Volume slider: 80% to 38%.
- Tuner and Volume panel: Jazz Band tuner, Prev, Pause, Next and Stop. Next jumped to KEXP and flew the camera there.
- Bottom bar: pin, prev, pause, next, stop and mute. Stop emptied the player; mute worked.
- Panel search icon.

**Hard to find:** the tuner is collapsed, and the filter list is hidden behind a tiny arrow. **Expected but missed:** a "now playing" song title, and a country filter. **Frustrating:** the stacked search and filter returning 0 with no hint.

## RESTRICTED AIRSPACE

**A. First-timer**
- What is this? Yes. Prohibited and restricted airspace over the US.
- Live? Unclear. It says temporary restrictions are not shown.
- Trust? Yes. It credits the FAA and says "Not for flight planning".
- Job in 30 seconds? Yes. The page shows a preview map of the zones, which looked solid.
- Map first screen: orange zones over the Nevada and California desert, with 569 loaded.

**B. Job**
- I clicked a zone and it opened R-2508. Restricted, FAA, JOSHUA CONTROL FACILITY, EDWARDS AFB, CA.
- Floor 20,000 ft MSL. Ceiling Unlimited. Active CONTINUOUS.
- That worked well.

**C. Exploration**
- Hovering shows a tooltip.
- "More details" gives City "COMPLEX", State CA, local time, weather, position and data source.
- "City: COMPLEX" looks wrong. It is part of the name, "...COMPLEX", not a city.
- A radius slider changes the nearby count: 250 km gives 25 zones, 100 km gives 8.
- A nearby list is sorted by distance, with a "Hazards within 250 km" section of fire perimeters.

**D. Controls**
- Fly To, Pin and the comment icon, which opened a "Map Chat" panel. I closed it and did not use it.
- Recent imagery, the radius ring button, and the radius slider.
- Fly To and Recent imagery were not tested here. My tab was dropped from the browser group, so that is partly untested.

**Hard to find:** the zone's name and limits sit in the card, but the "More details" content is far down the panel. **Frustrating:** the sidebar is cramped on a small window.

## MILITARY BASES

**A. First-timer**
- What is this? Yes. Military sites around the world, from OpenStreetMap.
- Live? No date is shown.
- Trust? Yes. It credits OpenStreetMap and warns "mapped sites, not all sites".
- Job in 30 seconds? Not on the page. The preview map was solid black for me.
- Map first screen: labelled grey dots across the Nevada area, for example "Nellis Air Force Base", with 32 loaded.

**B. Job**
- I clicked a dot and it opened "Nellis Area I". Type: Military land.
- **No country appears on the card.** Only the mini-map caption "Las Vegas, United States" hints at it.

**C. Exploration**
- "More details": Class Military land, Type Installation, Validation Unreviewed, weather, position, source "OpenStreetMap + Overture Maps Foundation".
- Radius shows 2 mapped installations within 100 km.
- The radius ring toggle drew a dashed circle on the map.

**D. Controls**
- Fly To, Pin, the comment icon, "Recent imagery here" and the radius ring button.
- Recent imagery here opened a setup panel (detail, max cloud) that I closed without running.
- I clicked at the end of the radius slider, but the radius stayed at 100 km. That is the one control that did nothing.

**Hard to find:** the country. **Expected but missed:** an operator, a branch, and a plain "Military land" label that tells you what the base is. **Confusing:** an area called "Nellis Area I" with the type "Military land".

=====
**Not run:** I did not use the layers' options sliders or the Fly To, Stories, Play and comment buttons. I skipped checking Panoramax, which my click may not have switched on. Tab 755504585 was already open before I started, so I left it alone.

# DATA-CENTERS

**A. First-timer**
- What is it? Yes: "Data centers around the world, with the operator where it is known."
- Live or current? No. There is no date or freshness statement on the page.
- Trust? Partly. It credits OpenStreetMap and says "mapped sites, not all sites", and there is a Sources and licences link.
- My job in 30 seconds? Only via the globe button. The preview area was black while it loaded.
- First map screen: a globe with cyan dots, mostly in North America. The panel said "Data Centers ON 4,352".

**B. Job**
- I clicked the first list entry, "Meta" at 111 km.
- The map flew to Shelby, US, and the card showed operator and place: "Meta" and "Shelby, United States".
- I found a better example later. The card for Digital Realty Paris PAR5 gave operator Digital Realty and place Paris, France.
- Map labels show name plus operator, for example Equinix PA7, Interxion PAR3, and Orange.

**C. Exploration**
- Searching "Equinix" offered a place result and the map flew to Paris. It also listed "Equinix CU2", "DC14" and "DC13" under a DATACENTERS tag.
- "More details" is collapsed. It shows Ref, Telecom "Data center", local time, weather, position and data source "Local".
- Raising the radius slider to 250 km raised nearby data centers from 14 to 20 and added a flights count and an "Overhead range" slider.
- I found no photo or website for a site. I did see a "Recent imagery here" button, a Pin button and a district-view undo banner.

**D. Every control**
- **Layer toggle:** off removed the dots and closed the open card. On brought them back.
- **Row name:** clicking it did nothing.
- **Radius slider:** changed the count, as above.
- **Pin:** it showed an "Unpinned … Undo" banner.
- **Recent imagery here:** it zoomed to 5 km, and I could not tell what else it did.
- **Nearby list chevron:** it expanded the list with distances.

**Hard to find:** the operator is in the card subtitle, not labelled "Operator". Some entries are just "Data centre" with no operator.
**Expected but missing:** a list or filter by operator, capacity, or country.
**Confusing:** the nearby counts change with the radius setting.

# DAMS

**A. First-timer**
- What is it? Yes: "About 700 dams around the world, with the operator where it is known."
- Live or current? No date.
- Trust? Same OpenStreetMap credit, plus "mapped dams, not all dams".
- Job in 30 seconds? Yes, via the globe button.
- First map screen: the globe with 705 dams, and a nearest-first list that starts with Lockhart Dam.

**B. Job**
- Name: Lockhart Dam. Operator: Lockhart Power. Output: 18 MW. Opened: 1921-01. Source: Hydro.
- Output and opened are under the collapsed "More details", which I had to open. Place was "Rock Hill, United States".

**C. Exploration**
- I searched "Hoover Dam". It returned only place results, "Arizona", "Nevada" and "Ohio", with no dam record.
- Going to Hoover Dam showed no dam marker. The nearby list said "Dams · None nearby · 100", meaning none within 250 km.
- So the best-known dam appears to be missing from the map.
- The map also has other layers, such as Fire Perimeters, Live Flights and Street Traffic.

**D. Every control**
- **Layer toggle:** off, then on again. It worked, and the count stayed 705.
- **Radius slider and Overhead range slider:** operated them. The radius slider changed the nearby counts.
- **Pin, Fly To and Recent imagery:** present, but I did not use them on a dam.

**Hard to find:** the dam facts are collapsed.
**Expected but missing:** search for dams by name, and well-known dams like Hoover.
**Frustrating:** the map gave no reason why Hoover Dam is missing.

# STREET-PHOTOS

**A. First-timer**
- What is it? Yes: streets with ground photos, "Zoom in, then pick a street."
- Live or current? No date.
- Trust? Yes. It says "Photos are taken by volunteers; many streets have none." It credits Mapillary, KartaView and Panoramax.
- Job in 30 seconds? Yes. The globe button opened Amsterdam at 3 km.
- First map screen: satellite imagery of Amsterdam. The street lines took several seconds to appear and I saw no loading note.

**B. Job**
- Street lines in blue: 2,091 streets in view, KartaView only.
- I clicked a line and the card opened, "Street-level photo, KartaView · Aug 30, 2016", with a real street picture.
- Next showed the next photo of a 3,587-image sequence.

**C. Exploration**
- Clicking Dock put the photo in a bottom-right window, credited "KartaView contributors, CC BY-SA 4.0".
- Turning Mapillary on turned the lines green and the count to 3,442. The docked photo then turned red as "out of feed".
- The photo card also has Previous, Next, a Filters button and a comment icon.

**D. Every control**
- **Source buttons (Mapillary, KartaView, Panoramax):** Mapillary changed the lines and count.
- **Imagery All, 360° and Flat:** I used 360°.
- **Photo viewer controls:** next arrow, Fit/Fill and Dock all worked.
- **Since slider:** clicking it changed nothing visible.

**Hard to find:** the layer is named "Street Level" in the map, not "Street photos".
**Expected but missing:** a loading message while the lines appear.
**Confusing:** the dock status "out of feed" with no explanation.