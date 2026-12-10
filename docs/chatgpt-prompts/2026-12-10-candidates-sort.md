# Packet 2026-12-10: which of 92 unbuilt data sources can God's Atlas build, legally, for free?

## 0. FIRST
Restate in 3 lines what you think I am asking. If anything conflicts with a constraint below, say so.

## 1. OWNER SAID (verbatim)
> 2026-12-10: "talk to me about the 95 sources you said that still needs to be tested or whatever. Do that. Tell me what we can and can't build with ChatGPT."
> 2026-12-10: "We're not spending any more money."

## 2. GOAL
godsatlas.com: free live-world atlas on a 3D globe plus official road cameras. Earns money later (ads), so every source must allow COMMERCIAL reuse. Static site on Cloudflare (free), importers on GitHub Actions, one small server (1 vCPU, 1.9 GB RAM). Solo non-coder owner.

## 3. CONSTRAINTS (verbatim)
- "Licences: every source has a row ... quoting its terms; paid, non-commercial, no-reuse or unknown = OFF. Public is not licensed."
- "OFF needs proof: quote the restricting sentence + URL after reading the page and its publisher's policy (US federal = public domain)."
- Camera pictures: shown only if the source allows image display; otherwise link-only markers.
- No new spending. Keys: free sign-ups are OK (owner does them).
- No public Overpass (our IP is banned there).

## 4. THE 92 ROWS (id | name | publisher | feed | needs a key | licence on our file)
- jma-volcano-cams | JMA volcano cameras (Japan) | Japan Meteorological Agency | https://www.data.jma.go.jp/vois/data/obs/volcam/volcam.php | key:no | licence on file: unknown
- usgs-volcano-cams | USGS + AVO volcano webcams | USGS VHP, AVO | https://www.usgs.gov/programs/VHP/multimedia/webcams | key:no | licence on file: unknown
- noaa-suvi-sun | NOAA GOES-19 SUVI sun images | NOAA NESDIS | https://www.star.nesdis.noaa.gov/goes/SUVI.php | key:no | licence on file: unknown
- kiruna-allsky | Kiruna IRF aurora all-sky camera | IRF Sweden | https://www.irf.se/allsky/data.html | key:no | licence on file: unknown
- ontario-511-cameras | Ontario 511 cameras | Ontario MTO | 511on.ca/api/v2/get/cameras | key:yes | licence on file: allowed
- qldtraffic-cameras | QLDTraffic webcams (Queensland) | Queensland TMR | https://qldtraffic.qld.gov.au/more/Developers-and-Data/ | key:yes | licence on file: unknown
- cfht-maunakea-cams | Maunakea / CFHT observatory webcams | CFHT | https://www.cfht.hawaii.edu/en/gallery/webcams.php | key:no | licence on file: unknown
- wa-coast-cam | Data WA Coast Cam | Data WA | https://catalogue.data.wa.gov.au/dataset/coast-camera-dot-03 | key:no | licence on file: unknown
- cornell-bird-cams | Cornell Lab bird cams | Cornell Lab | allaboutbirds.org/cams | key:no | licence on file: unknown
- tourist-panorama-vendors | Panomax / Roundshot / Feratel / SkylineWebcams tourist cams | vendors |  | key:no | licence on file: unknown
- faa-weathercams | FAA WeatherCams | FAA | weathercams.faa.gov/api/sites (unofficial) | key:no | licence on file: allowed
- traffic-scotland | Traffic Scotland cameras | Transport Scotland |  | key:no | licence on file: unknown
- nz-nzta-cameras | NZTA cameras | NZTA |  | key:no | licence on file: unknown
- mn-511 | Minnesota 511mn | MnDOT |  | key:no | licence on file: unknown
- colorado-cotrip | Colorado COtrip | CDOT |  | key:no | licence on file: unknown
- nebraska-511 | Nebraska 511 | NDOT | CARS-Hub | key:no | licence on file: unknown
- alberta-511 | Alberta 511 | Alberta Transportation | 511.alberta.ca/api/v2/get/cameras | key:yes | licence on file: unknown
- us-states-small-batch | SC, IN, SD, NV, MT, KS, MA, MO, HI 511 cameras | state DOTs |  | key:no | licence on file: unknown
- us-canada-unverified-batch | VA, NC, NJ, CT, OK, IL, MS, NY Thruway, MTA B&T, Santa Clara, Lubbock, SK, NS, Vancouver, Winnipeg, Edmonton, Halifax, Gatineau, Parks Canada, ALERTWildfire | various |  | key:no | licence on file: unknown
- ottawa-cameras | City of Ottawa cameras | City of Ottawa | Traffic Camera Images API | key:yes | licence on file: unknown
- michigan-mdot | Michigan Mi Drive | MDOT | MiLogin for Business | key:yes | licence on file: unknown
- pennsylvania-511pa | 511PA | PennDOT | request form | key:yes | licence on file: unknown
- ny-511 | 511NY (state) | NYSDOT | https://511ny.org/help/endpoint/cameras | key:yes | licence on file: unknown
- wi-511 | 511WI | WisDOT | https://511wi.gov/developers/doc | key:yes | licence on file: unknown
- la-511 | 511LA statewide | LaDOTD | https://511la.org/help/endpoint/cameras | key:yes | licence on file: unknown
- ca-small-511 | New Brunswick, PEI, Yukon 511 | provinces | 511.gnb.ca, 511.gov.pe.ca, 511yukon.ca | key:yes | licence on file: unknown
- camera-aggregators | Aggregators to mine for agencies (OpenTrafficCamMap, globescope, Ora, bzsasson, Road511) | GitHub/third party | https://github.com/AidanWelch/OpenTrafficCamMap | key:no | licence on file: unknown
- lithuania-cameras | Via Lietuva road cameras | Via Lietuva / eismoinfo | eismoinfo.lt | key:no | licence on file: unknown
- estonia-tarktee | Estonia road-weather cameras (Tarktee) | Transpordiamet | tarktee.transpordiamet.ee DATEX2 | key:no | licence on file: unknown
- warendorf-webcam | Stadt Warendorf webcam | Stadt Warendorf | config/cctv_sources.warendorf.json | key:no | licence on file: unknown
- alpr | Mapped ALPR cameras | OpenStreetMap | community hourly extract | key:no | licence on file: allowed
- ecmwf-fields | Temperature + pressure colour fields on Wind | ECMWF / NOAA GFS | data.ecmwf.int/forecasts | key:no | licence on file: allowed
- cmems-ocean | Sea temperature, currents, waves (CMEMS) | Copernicus Marine |  | key:yes | licence on file: allowed
- avalanche-us | US avalanche danger | avalanche.org | api.avalanche.org/v2/public/products/map-layer | key:no | licence on file: unknown
- hubeau-rivers | France river levels (Hub'Eau) | Hub'Eau | hydrometrie API | key:no | licence on file: unknown
- ioc-sea-level | Global sea-level gauges | IOC / VLIZ |  | key:no | licence on file: unknown
- nasa-lhasa | Landslide nowcast (LHASA) | NASA | portal.nccs.nasa.gov | key:no | licence on file: unknown
- glims-glaciers | Glacier outlines | GLIMS / NSIDC | https://www.glims.org/ | key:no | licence on file: unknown
- air-quality | Air quality (OpenAQ stations) | OpenAQ | api.openaq.org v3 | key:yes | licence on file: unknown
- global-forest-watch | Deforestation alerts (GFW) | WRI GFW |  | key:no | licence on file: unknown
- meteoalarm | Europe weather warnings (MeteoAlarm) | EUMETNET | Redistribution Hub | key:no | licence on file: unknown
- glofas | Global flood forecasts (GloFAS) | Copernicus EMS | global-flood.emergency.copernicus.eu | key:no | licence on file: unknown
- cams-dust-smoke | Dust/smoke forecast (CAMS) | Copernicus CAMS | ads.atmosphere.copernicus.eu | key:yes | licence on file: allowed
- aerial-imagery-library | State/national aerial photos (US states, IGN, swisstopo, PNOA, NRW, Bayern, GSI...) | many agencies | tiles | key:no | licence on file: unknown
- reservoir-levels | Reservoir levels (ICESat-2) | NASA |  | key:no | licence on file: unknown
- wpac-cyclones-hko-jma | W. Pacific cyclones (HKO, JMA) | HKO, JMA |  | key:no | licence on file: unknown
- canada-emergency-alerts | Canada emergency alerts | Pelmorex NAAD |  | key:no | licence on file: unknown
- jpl-fireballs | Fireballs (CNEOS) | NASA JPL | https://ssd-api.jpl.nasa.gov/fireball.api | key:no | licence on file: unknown
- eclipse-paths | Eclipse paths (2027-08-02) | NASA SVS | https://svs.gsfc.nasa.gov/5073 | key:no | licence on file: unknown
- asteroid-close-approach | Asteroid close approaches | NASA JPL | https://ssd-api.jpl.nasa.gov/cad.api | key:no | licence on file: unknown
- reentry-predictions | Re-entry predictions | Space-Track |  | key:yes | licence on file: unknown
- ll2-landings | Booster landing sites | The Space Devs LL2 | https://ll.thespacedevs.com/2.3.0/landings/ | key:no | licence on file: unknown
- swpc-drap | HF radio blackout (D-RAP) | NOAA SWPC | https://services.swpc.noaa.gov/text/drap_global_frequencies. | key:no | licence on file: unknown
- celestrak-socrates | Satellite close approaches | CelesTrak | https://celestrak.org/SOCRATES/ | key:no | licence on file: unknown
- satnogs | SatNOGS ground stations | Libre Space | https://network.satnogs.org/api/ | key:no | licence on file: unknown
- observatories | Observatories / radio telescopes | MPC / Wikidata |  | key:no | licence on file: unknown
- aurorasaurus | Citizen aurora sightings | Aurorasaurus |  | key:no | licence on file: unknown
- imo-showers | Meteor shower calendar | IMO |  | key:no | licence on file: unknown
- ams-fireball-reports | AMS fireball witness reports | AMS | https://www.amsmeteors.org/fireballs/viewer/ | key:no | licence on file: unknown
- iss-live-video | NASA ISS live video | NASA via YouTube embed | youtube-nocookie.com/embed/ROboUHfPUrU | key:no | licence on file: unknown
- iss-telemetry | NASA ISSLive telemetry | NASA ISSLive | push.lightstreamer.com | key:no | licence on file: unknown
- vessels | Live ships (AIS) | AISStream.io | wss://stream.aisstream.io | key:yes | licence on file: unknown
- gnss-integrity | GNSS integrity / GPS jamming | adsb.lol + GPSJAM method | adsb.lol point API | key:no | licence on file: unknown
- afdc-ev-chargers | EV chargers US + Canada (AFDC) | NREL/AFDC | afdc.energy.gov API | key:yes | licence on file: allowed
- open-charge-map | EV chargers world (Open Charge Map) | Open Charge Map | https://openchargemap.org/site/develop/api | key:yes | licence on file: unknown
- fuel-germany | Fuel prices Germany (Tankerkoenig) | Tankerkoenig MTS-K |  | key:yes | licence on file: allowed
- fuel-nsw | Fuel prices NSW + Tasmania | NSW FuelCheck |  | key:yes | licence on file: unknown
- transit | Live buses, trams, ferries (GTFS-RT, 53 feeds) | MBTA, Entur, HSL, OVapi, TransLink, PID, ... (GEV transitFeeds) | per feed | key:no | licence on file: unknown
- transit-australia-nsw-vic | Live transit NSW + Victoria | TfNSW, Transport Victoria | GTFS-RT | key:yes | licence on file: allowed
- opentransportdata-swiss | Live transit Switzerland | opentransportdata.swiss |  | key:yes | licence on file: unknown
- ndw-netherlands | Netherlands traffic speed + closures | NDW | https://opendata.ndw.nu/ | key:no | licence on file: unknown
- mobility-database | Mobility Database feed catalog | MobilityData | https://mobilitydatabase.org/ | key:yes | licence on file: unknown
- network-rail | UK train movements | Network Rail |  | key:yes | licence on file: unknown
- canada-511-events | Canada 511 road events | provincial 511 |  | key:no | licence on file: unknown
- local-adsb | Local ADS-B receiver | visitor own SDR | WebUSB | key:no | licence on file: unknown
- directions | Directions (OSRM) | FOSSGIS OSRM | routing.openstreetmap.de | key:no | licence on file: unknown
- gem-power-plants | Power plants all fuels (GEM) | Global Energy Monitor | download form | key:no | licence on file: unknown
- ember-energy | Energy mix by country (Ember) | Ember | API | key:yes | licence on file: allowed
- eia-grid | US hourly grid + nuclear outages (EIA) | EIA | EIA Open Data API | key:yes | licence on file: allowed
- entsoe | Europe live generation (ENTSO-E) | ENTSO-E |  | key:yes | licence on file: unknown
- opencellid | Cell towers | OpenCelliD | API | key:yes | licence on file: allowed
- internet-outages-ioda | Internet outages (IODA) | Georgia Tech IODA |  | key:no | licence on file: unknown
- kontur-population | Population density hexagons | Kontur | HDX downloads | key:no | licence on file: allowed
- movebank-migration | Animal migration tracks | Movebank | movebank.org/movebank/service/public/json | key:no | licence on file: unknown
- radio-aporee | Field-recording sound map | radio aporee | archive.org | key:no | licence on file: unknown
- natural-earth | Borders + populated places base | Natural Earth | downloads | key:no | licence on file: allowed
- ticketmaster-events | Events tonight | Ticketmaster Discovery | API | key:yes | licence on file: unknown
- ebird | eBird bird sightings | Cornell eBird |  | key:yes | licence on file: unknown
- displacement | Displacement (UNHCR/IOM/IDMC) | UNHCR, IOM, IDMC |  | key:no | licence on file: unknown
- demographics | Demographics (UN WPP, World Bank) | UN, World Bank |  | key:no | licence on file: allowed
- cdc-ecdc-health | CDC/ECDC health notices | CDC, ECDC |  | key:no | licence on file: unknown
- sanctions | Sanctions | unknown |  | key:no | licence on file: unknown

## 5. MY QUESTION
For each row, sort into:
A) BUILD NOW: licence allows commercial reuse, no key, free. Give the exact licence sentence and its URL.
B) BUILD AFTER A FREE KEY: licence OK, owner signs up (say where).
C) ASK PERMISSION: terms silent or unclear; say who to email.
D) CAN'T: non-commercial, paid, no-reuse, privacy problem, or needs more than our server can do; quote the blocking sentence and URL.
E) DON'T KNOW: say what page to read.
Do not guess a licence. If you did not open the page in this answer, put the row in E.

## 6. WHAT I WANT BACK
One table: id | group A-E | licence quote or blocker (short) | URL | what the owner must do (if anything). Then a 5-line summary: counts per group and the 10 best rows to build first for visitor value.

## 7. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.

## REPLY (ChatGPT temporary chat 2026-12-10, read in full)
A build now (3): natural-earth ("You may use the maps in any manner ... commercial purposes", naturalearthdata.com terms); jma-volcano-cams ("Commercial use of Content is also permitted", JMA legal notice; skip third-party material); kiruna-allsky (current IRF page: CC BY 4.0, older KAGO text said commercial needs permission: ChatGPT moved it A).
B after a free key (4): eia-grid, opencellid (CC BY-SA 4.0), open-charge-map (opendata=true rows only), opentransportdata-swiss (open datasets only, not ASTRA TDP).
C ask (4): usgs-volcano-cams, traffic-scotland (no direct image hotlinks), ottawa-cameras, pennsylvania-511pa (separate video licence).
D can't (1): cornell-bird-cams ("not reproduce, distribute ... re-post on another site ... without specific written authorization").
E unknown (80): everything else, incl. batch rows that must be split per publisher.
Checks: NOT VERIFIED by us yet; each A/B row must have its licence page opened by us before a licence row is written (CLAUDE.md "public is not licensed").
