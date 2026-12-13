# GodsView AI audit (godsviewai.com) - 2026-12-07

Method: owner signed in himself in Chrome (free plan, user michael_woo); Claude read the UI. Desktop 1536x695 Chrome on Windows 11. Not done yet: phone 390 px, paid tiers (Plus $10.99/month, Pro), per-layer rendering for most layers. Checklist used: 2026-12-07-rival-audit-exhaustive-answer.md. Evidence = Claude Code session screenshots 2026-12-07 (tool-results folder, not in repo).

## 1. Account and access
- Logged out: globe loads behind a "Welcome to GodsView" sign-in popup (Google or email + password); Escape closes it; map shows flights.
- Free account: two tours on first sign-in (a 17-slide "What's new / GodsView 2.0" and an 11-step "Welcome" tour), an app-download popup (iPhone + Android), a right rail selling Plus ("3D globe & cockpit view ONLY ON PLUS", "76+ premium map layers", alerts, "No ads, no time limit", "Upgrade to Plus - $10.99/month"), a Chat bubble. Locked in left nav: Satellite, Events.
- Default layers on: Aircraft (ADS-B) 12.9k, Vessels (AIS) 6,000. Aircraft drawn as white plane icons rotated by heading, altitude colour bar "GND ... FL400" at top; hover shows a monospace text box (callsign, reg, type, country, altitude ft, speed kt, ADSB, signal dBFS, position age).

## 2. Layer inventory (Layers panel, all groups expanded; FREE = no badge)
Tabs in the panel: Live data / Imagery / Style. "ON NOW" chips with counts, "Turn all off".
- Traffic: Aircraft (ADS-B) FREE; Military Aircraft PLUS; Vessels (AIS) FREE; Sanctioned only PLUS; Trains PLUS; Transit PLUS; Traffic PLUS; Bikeshare PLUS; Fishing Vessels PLUS; Chokepoint traffic PLUS; Airport delays PLUS; Gliders (FLARM) PLUS.
- Live cameras: Live cameras PLUS; "Browse every camera".
- City safety ("Available in 23 cities"): Crime incidents, Live 911 fire & medical, 311 service requests, Road incidents & closures - all PLUS.
- Weather: Weather map FREE; Wind animation FREE; Weather Radar PLUS; Weather Alerts FREE; METAR stations PLUS; Lightning PLUS; Storm reports PLUS; Severe outlook PLUS; Storm tracks FREE; Satellite clouds FREE; Dust & aerosols FREE; DWD warnings PLUS; Rain & snow effect FREE.
- Earth & environment: Earthquakes FREE; Active Fires FREE; Fire perimeters PLUS; Volcanoes FREE; Natural Events FREE; Atmosphere (CAMS) FREE; Air Quality PLUS; Dust & smoke forecast PLUS; Community AQ PLUS; Ocean & Marine PLUS; Disaster Alerts FREE; Tsunamis FREE; River gauges, Rivers in flood, Flood forecast, Fire danger forecast, Deforestation alerts, Radiation (Safecast), Ocean buoys - PLUS.
- Earth from space: Night lights, Sea temperature, Marine heatwaves, Sea ice, Snow cover, Drought & soil moisture, Wildfire smoke, Aurora forecast, Methane plumes - all PLUS.
- Local life: Restaurant inspections, Building permits, House prices (UK), Census demographics, Tides - PLUS.
- Energy: Grid carbon & mix, EV chargers - PLUS.
- Space: Satellite Orbits FREE; Orbits live (every satellite) PLUS; Starlink swarm, ISS passes, Space Launches, Space Weather, Ground Stations, Weather balloons PLUS; Sat close approaches PRO.
- Places & infrastructure: Military Bases PRO; Mapped Installations PRO; Power Plants (WRI) PRO; Oil & Gas PRO; Power & Minerals PRO; Dams PLUS; Data Centers PRO; Internet & Cables PRO; Internet Exchanges PLUS; Power substations PRO; Internet blackouts PRO; GPS Jamming PLUS; US power outages PLUS; World ports PLUS; Travel advisories FREE.
- Aviation charts: Airports (worldwide) FREE; Runways PLUS; Navaids FREE; Airspace (worldwide) FREE; IFR High/Low (US), VFR Sectional (US), SIGMETs/G-AIRMETs & ash, Volcanic ash, Turbulence & pilot reports, TFRs - PLUS.
- Signals & media: Global News FREE; Geopolitical PRO; ALPR Cameras PRO; Internet Radio PLUS; Live TV PLUS; Police/Fire Scanners PRO; APRS Radio FREE; Meshtastic Mesh FREE; KiwiSDR radios PRO; Cyber Threats PRO; Ukraine Frontline PRO; Wikipedia nearby PLUS; Humanitarian PLUS; Social posts PLUS.
- Other: Markets & Crypto PLUS; Listed Businesses PLUS.
Counts: about 120 layers; about 25 free, the rest PLUS or PRO.

## 2b. Earthquakes layer (FREE) - observed
- Drawn on the 2D map (Map mode; 3D is Plus) as small orange/yellow glowing dots, size roughly by magnitude; no legend shown; dark basemap; 572 quakes in "Live now".
- Tap: a chip "earthquake / Watch (PLUS)" top left and a card inside the "Data" panel: Magnitude M4.3, Location "TURKEY-IRAN BORDER REGI..." (CAPS, cut off), Depth "-6.2 km" (negative sign: looks wrong), Time "12/7/2026, 7:24:34 AM (..." (cut off), Coordinates, "Source: EMSC". No felt reports, no link to the source page, no nearby cameras, no plain-words summary.
- Data panel (top right, "Data LIVE"): tabs Overview / Aircraft / Cameras / News / Alerts / More; "Live now" tiles Aircraft 13k, Vessels 6.0k, Quakes 572; "Off or empty" chips Military, Satellites, Fires, Events, News, Crypto.
- Our edge on this layer: felt reports (EMSC + USGS), road cameras near each quake, a source link, full place name, plain time ("4 days ago").

## 2c. How each FREE layer is drawn (Map mode, desktop, one layer at a time)
- Aircraft: white plane icons by heading, altitude colour bar; hover box with callsign/type/alt/speed. Vessels: icons (default on).
- Earthquakes: small orange-yellow glow dots, size ~ magnitude, no legend. Tap: floating card "EARTHQUAKE" with Mag, Place (CAPS), Depth (shown as -6.2 km), When ("3 h ago"), Watch (PLUS), Close.
- Active Fires (NASA FIRMS): dense orange dots (savanna belt solid orange at world zoom).
- Volcanoes (Smithsonian GVP): uniform orange dots, every volcano, no active/eruption distinction seen.
- Natural Events (NASA EONET): a few icons; Disaster Alerts (GDACS): green dots (green-level alerts). Tsunamis, Storm tracks, Airspace, Rain & snow: nothing visible at world view and NO empty-state message.
- Weather map / Wind animation: animated white wind streaks over the whole map (pretty), plus a "Wind" time card: model picker ECMWF / GFS / HRRR, play button, time slider over days, colour legend, credit "NOAA GFS (public domain)".
- Weather Alerts (NWS): filled yellow/pink polygons over the US.
- Satellite clouds (NASA GIBS / EUMETSAT): full grey-white cloud picture over the map.
- Dust & aerosols (NASA MERRA-2): orange-brown field with a card: tabs Dust / Aerosol / CO / Daily, month picker "Oct 2026", note "monthly mean, 37 days behind", µg/m3 legend, opacity, Saharan dust toggle.
- Satellite Orbits (CelesTrak): green satellite labels/markers.
- Travel advisories (US State Dept): countries filled red / amber / green.
- Global News (RSS): round coloured topic icons on cities. Meshtastic Mesh: cyan dots (dense in Europe/US).
- Any PLUS layer switch: popup "The deeper map is part of Plus." with feature list, "Unlock the map - $10.99/month", "Not now".

## 2d. Their public layer list with sources (text under the map, 115 layers, summarised)
Free 2D map: 30 minutes per visit. Plus $10.99/month or $99.99/year (no ads, 3D, cameras, alerts, 76+ layers). Pro tier for intel layers. Sources they name include: Aircraft OpenSky/adsb.lol; Vessels Digitraffic; Traffic TomTom; Fishing Global Fishing Watch; Chokepoints IMF PortWatch; Live cameras "Argus public catalog"; Weather radar RainViewer; Rain Open-Meteo; Earthquakes USGS; Fires NASA FIRMS; Volcanoes Smithsonian GVP; Natural events NASA EONET; Disaster alerts GDACS; Drought NASA SMAP / U.S. Drought Monitor; Aurora NOAA SWPC OVATION; Internet & cables TeleGeography/OSM; Data centers "DC Map"; Ukraine frontline DeepState; Social posts Mastodon/Bluesky.
Licence note for us (UNVERIFIED for them): several of these are sources we switched OFF after reading their terms (OpenSky, TomTom, Open-Meteo free API, IMF PortWatch, TeleGeography, Global Fishing Watch pending). Their use does not make them licensed for us.
Page pattern: one long marketing page under the map (hero, stats "~17,000 satellites, 100,000s cameras, 115 layers", sections Flights / Cameras / Space / Imagery / News / Layers / Popular searches / How it works / Plans / Apps / Who it is for / vs God's Eye View / FAQ). Layer list shows Free/Plus/Pro, name, source, group for all 115.

## 2e. Recording pass (motion + flows), 2026-12-07, free account, desktop
Recording: research-private/2026-12-07-godsviewai/godsviewai-free-2026-12-07.gif (50 frames, not in git).
- Load: "LOADING GODSVIEW..." splash, then the 2D map with aircraft + vessels on; positions barely move between 1 s frames (feeds refresh every few seconds).
- Popups on a return visit: a "New for Chrome" extension promo ("Check any address before you move"), app-download card, Plus rail; three interruptions before using the map.
- Layers panel: search box "Find a layer" (typing "wind" filters to one row); tabs Live data / Imagery / Style; remembers the last tab.
- Imagery tab: "NASA satellite imagery" (PLUS) date picker with Today / -7d / -30d / -90d / -1y and play; "Compare two dates" (PLUS swipe); groups Basemap, True Color, False Color, Nighttime.
- Style tab: looks Normal, CRT, NVG, FLIR, Anime, Noir, Snow; "On the map" toggles News cards and Alerts.
- Wind animation: thousands of fading white streaks flow continuously over the whole map, cyclones visible as swirls; a time card (model ECMWF / GFS / HRRR, "GFS 12z 7 Dec, updated 68 min ago", play, 10-day slider with day ticks, "Hover to inspect. Click empty map for the forecast there.", credit NOAA GFS / WAVEWATCH III public domain). Play steps the field forward hours/days (Tue 07:00 to Fri 11:00 in ~8 s); the swirls move.
- Click on the map: a point forecast card (lat/lon, temperature, gusts, humidity, sunrise-sunset, a meteogram chart of cloud layers and temperature over days, model tabs).
- Click on a plane: side card with a photo of that aircraft (credit shown), tabs Info / Route / History / News, callsign, hex, registration, type, altitudes, climb rate; buttons Track in 3D (PLUS), Ride along in 3D (PLUS), Watch (PLUS).
- Click on a ship: popup with MMSI, Watch (PLUS) / Follow / Close plus a Data-panel card (speed, course, heading, status, coordinates, Track in 3D PLUS).
- Watchlist click opens a checkout window "Watchlists are Premium": $10.99/month or $99.99/year ($8.33/month), Stripe checkout.
- Menus seen: Help (tour, what's new, flight replays, apps, Chrome extension, tutorials, blog, guides); Scenes (top events list: tropical cyclones, fire clusters); Data panel "More" (Seismic, Weather free; Hazards, Ocean, Space, Sentinel, Alerts, Missions, Timeline, Reports PLUS).
Lessons (ours, not theirs): every layer keeps a small live "time card" (source, model run, updated N min ago, play); clicking anywhere gives something useful (forecast at that point); item cards lead with a picture and tabs.

## 2f. How freshness is shown (traced 2026-12-07)
GodsView AI is closed source: no public repo (the "viralcode" GitHub repos are link pages with no code). Checked passively in the browser (their own page's requests, timestamp fields only; no code decompiled).
- Their server proxies every feed under /api/live/* (flights polled every few seconds, cut to the visible map: lat, lon, zoom, width, height). Flights answer: aircraft, count, visible_count, coasting_count (planes shown from an old position), timestamp (ms), source, stale (true/false); HTTP cache max-age=5 with stale-while-revalidate=15. Vessels answer: vessels, count, total, timestamp. Breaking news: developing, latest; cached 60 s.
- On screen: "Data LIVE" badge and "Live data connected"; wind card "GFS 12z 7 Dec, updated 68 min ago"; Scenes "Updated just now"; quake card "When 3 h ago"; dust card "monthly mean, 37 days behind".
- Basemap: dark vector tiles from OpenFreeMap. Also calls an ads endpoint (/api/ads/serve) and funnel tracking (/api/funnel/hit, /pv, /ping).
God's Eye View (open source, MIT, our gev/; README read first) does the same in code we can reuse as ideas:
- gev/src/data/feedState.js: one feed state per layer from its stats: ON, LOADING, STALE, PARTIAL, FALLBACK, DEGRADED, UNAVAILABLE (gev/src/ui/layerRowState.js labels).
- gev/src/ui/layerPanel.js (~line 940-1060): the row line reads "{source} · {N min ago}" (or "never"); on error "{STATE} · {source} · {error} · retry {N}s"; partial "{accepted} of {raw} records accepted"; fallback shows the fallback's coverage.
- gev/src/ui/contextTime.js contextAgeText: "{n} s ago / min ago / h ago / d ago".
- Per-layer stale limits, e.g. air quality 2 h (layers/airQuality/model.js), rail feed (layers/rail), radio directory 7 days (layers/radio/policy.js).
For God's Atlas: every globe layer gets a state chip (ON / STALE / UNAVAILABLE ...) and "source · checked N min ago"; data older than its layer's limit says STALE instead of vanishing; never hide an error, say it and when we retry.

## 3. What this means for God's Atlas (claims checked only against the panel above)
- Drought, aurora, air quality, dams, power plants, data centers, cameras, fire perimeters, US power outages: PAID or PRO there. If we show them free, that is a real "free, no account" advantage.
- Earthquakes, fires, volcanoes, natural events, disaster alerts, weather alerts, storm tracks, clouds: FREE there too; we must win on presentation (cameras nearby, plain words), not on access.
- Every layer is a switch on one globe; layer pages are not tables. Item detail is a hover/tap box on the globe.

## 4. Tours (their onboarding copy, summarised, not copied)
- "What's new" (17): every satellite live; camera projection onto 3D; Google 3D (premium); approach/landing, takeoff, runway, airport 3D; city safety; neighbourhood layers; Earth from space; dust/smoke/flood forecasts; GPS jamming and intel layers; NASA Saharan dust back to 1980; 10 m satellite photos; plant health/water/burn scars; radar through cloud; Landsat 40 years.
- "Welcome" (11): search anything; turn on layers ("80+ more"); click anything; Go 3D (Plus); alerts; live cameras; Ops Center; Explore; Boards and Fusion (Pro); help.

## 5. Lessons for God's Atlas (our decisions, not their claims)
1. Show layers ON the interactive globe, one switch each, never as page tables; page blocks link into the globe with the layer on.
2. Felt quakes: beat their card (full place name, correct depth, felt reports, source link, cameras near it).
3. Wind animation and cloud picture are their prettiest free layers; GEV already has wind - make it the hero visual.
4. Empty layers there show nothing and say nothing; ours must say "No active storms right now" etc.
5. Our free-for-all on drought, aurora, dams, power plants, data centers and cameras is the clearest edge; their equivalents cost $10.99/month.

## 6. Still not captured (UNVERIFIED)
Phone 390 px (Chrome window would not shrink); paid tiers; Imagery and Style tab contents; Data panel tabs beyond Overview; ads and the 30-minute limit in practice; cards for fire, volcano, news, ship; Atmosphere (CAMS) and Airports/Navaids rendering; 3D mode.

## 7. Refresh 2026-12-12 (Q16): real clicks, Claude in Chrome, 1536x695
Not done: 390 px phone again (resize_window 390x844 said success; two later screenshots still 1536x695); Argos (robots.txt, owner access only); paid tiers. No bot check met.
- GodsView plans (page article text): Free "30 minutes on the live map per visit"; Plus $10.99/month or $99.99/year; claims "115 live layers", "110,000+ people have signed up". Layer list now names a source per layer; counts Traffic 11, Live cameras 1, City safety 4, Weather 13, Earth & environment 19, Earth from space 9, Local life 5, Energy 2, Space 9, Places 15, Aviation 11, Signals & media 14, Other 2.
- Layers panel: "Find a layer" search (typed Earthquakes -> one row), ON NOW chips Aircraft 7,177 / Vessels 6,000. Earthquakes on: orange dots, layer count 2 -> 3, no legend.
- Quake tap: card Mag / Place / Depth / When "22 h" / Watch (PLUS); Data panel M4.3 "HINDU KUSH REGION, AFGH..." (CAPS, cut), Depth "-125 km" (sign bug still there), 12/11/2026 5:22:37 AM, "Source: EMSC" while the list says USGS. Still no felt reports, source link or nearby cameras. Data tiles: Quakes 567.
- Flight tap: card with aircraft photo + credit, tabs Info/Route/History/News, EVN -> DXB, airline, reg, type; Track in 3D, Ride along, Watch all PLUS. Their flight card is the bar for our rich cards.
- Red circles off Guinea and Somalia: hover label "Piracy" (default overlay).
- godseyeview.space ("Sentinel Eye"): fake terminal boot; "click to skip" opened a payhip.com ebook pop-under tab (closed). Globe with Aircraft 0 + "FEED FAULT: FLIGHTS", Seismic (USGS 24h) 226, Natural events 300, ISS; modes Space/Orbit/Street, optics Optical/NVG/Thermal/Noir; ebook ad rail.
- For us: quake card with full place, positive depth, linked source, felt reports, cameras; plain "not available yet" for dead feeds; no pop-unders or time limit.

## Argos Atlas homepage, 2026-12-13 04:15 UTC (390 px phone seen, Chrome DevTools mobile emulation)
Read from https://argosatlas.com/ on a 390 px phone view (no sideways scroll): title "200,000+ live cameras"; counters CAMERAS 234,052, FLIGHTS NOW 9,882, SHIPS NOW 19,789, VERIFIED EVENTS 1,561, AIRPORTS 47,927, PORTS 1,078, POWER PLANTS 34,936, COMPANIES 4,123, PEOPLE 1,594. "Free account in one click"; a paid sale banner. Their sources for 234,052 cameras: not checked (attributions page not read this run).
Ours 12-13: 29,411 traffic cameras (+ river, nature, buoy, park, volcano, Iceland cameras), airports 5,282 (large + medium only, ops/importers/layers.mjs airports), power plants 44,309, ports 3,809, ships Finland only. Gaps by size: cameras, airports (OurAirports small airports), ships.
