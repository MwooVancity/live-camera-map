# ChatGPT prompt packet: licence check of 106 data sources (2026-12-08)

## 0. FIRST, before you answer
Restate in 3 lines what you think I am really asking and what outcome I want. If the question is ambiguous or the goal conflicts with a constraint below, say so and say what you would ask the owner.

## 1. OWNER SAID (verbatim, copied, typos kept)
> "You're saying that we have already implemented all the gaps in our gaps JSON file that we did with ChatGPT and Gemini?" (2026-12-08)
> "Give me all the layers, but don't do index yet." (2026-12-08)
> "Why did you lie? We need hard rules in Claude MD for lying." (2026-12-08)

## 2. GOAL AND WHO IT SERVES
God's Atlas (godsatlas.com) is a free live-world atlas: every data layer as a switch on a glowing 3D globe, plus road cameras. It earns money from visitors (ads/affiliate later), so every source must allow COMMERCIAL reuse. A wrong "allowed" is a legal risk; a wrong "not allowed" only loses a layer.

## 3. SITUATION (facts, each with its source)
- data/gap-candidates.json holds 340 candidate layers/sources; 106 of them have no checked licence (commercial: "unknown"), listed in section 6. Source: the file, counted 2026-12-08.
- Already built today with quoted licences: NOAA tides, USGS volcano alerts, NWS alerts, NASA EONET, Smithsonian GVP (CC0), Safecast (CC0), PEGELONLINE (DL-DE Zero), DWD (CC BY 4.0), SondeHub (CC BY-SA 2.0), GMN meteors (CC BY 4.0), Wikidata (CC0), OurAirports (public domain), France fuel prices (Licence Ouverte 2.0), data.police.uk (OGL v3).
- Example of a trap found today: JPL's Image Use Policy covers images and video only, not JPL SSD/CNEOS API data, and JPL is Caltech-run, so "US federal = public domain" is not automatic.

## 4. CONSTRAINTS (verbatim from the project CLAUDE.md)
- "Licences: every source has a row in data/source-permissions.json quoting its terms; paid, non-commercial, no-reuse or unknown = OFF. Public is not licensed."
- "OFF needs proof: quote the restricting sentence + URL after reading the page and its publisher's policy (US federal = public domain)."
- "Never state a fact you did not check this session at its source."

## 5. WHAT I ALREADY DID
- Built 25+ layers today whose licence I read on the publisher's own page. The rows below are the ones nobody has checked.

## 6. EXACT EVIDENCE: the 106 rows (id | category | name | source | feed | licence URL on file | licence note on file)
| id | category | name | source | feed | licence URL on file | note on file |
|---|---|---|---|---|---|---|
| usgs-hivis | cameras | USGS HIVIS river/streamgage webcams | USGS | apps.usgs.gov/hivis; api.waterdata.usgs.gov/nims/v0/docs | https://api.waterdata.usgs.gov/docs/nims/hivis | for the most part, in the public domain |
| jma-volcano-cams | cameras | JMA volcano cameras (Japan) | Japan Meteorological Agency | https://www.data.jma.go.jp/vois/data/obs/volcam/volcam.php | https://www.jma.go.jp/jma/en/copyright.html | Public Data License v1.0, compatible with CC BY 4.0; cite JMA website |
| usgs-volcano-cams | cameras | USGS + AVO volcano webcams | USGS VHP, AVO | https://www.usgs.gov/programs/VHP/multimedia/webcams | https://avo.alaska.edu/webcam/ | no image licence on page |
| nps-webcams | cameras | US National Park webcams | NPS API | developer.nps.gov/api/v1/webcams | https://www.nps.gov/ | terms not found |
| noaa-suvi-sun | sky+space | NOAA GOES-19 SUVI sun images | NOAA NESDIS | https://www.star.nesdis.noaa.gov/goes/SUVI.php | - | no licence on page |
| nasa-sdo-sun | sky+space | NASA SDO latest sun images | NASA SDO | sdo.gsfc.nasa.gov | https://sdo.gsfc.nasa.gov/data/rules.php | not copyrighted unless explicitly noted |
| kiruna-allsky | sky+space | Kiruna IRF aurora all-sky camera | IRF Sweden | https://www.irf.se/allsky/data.html | - | terms not read |
| ndbc-buoycams | cameras | NOAA NDBC BuoyCAMs | NOAA NDBC | buoycam.php?station=ID | - | not read (403) |
| qldtraffic-cameras | cameras | QLDTraffic webcams (Queensland) | Queensland TMR | https://qldtraffic.qld.gov.au/more/Developers-and-Data/ | - | portal CC BY 4.0 vs spec CC BY-SA 3.0 AU (conflict); display authority case by case |
| hko-weather-photos | cameras | Hong Kong Observatory weather photos | HKO | https://www.hko.gov.hk/en/wxinfo/ts/index_webcam.htm | - | not read |
| cfht-maunakea-cams | cameras | Maunakea / CFHT observatory webcams | CFHT | https://www.cfht.hawaii.edu/en/gallery/webcams.php | - | not read |
| wa-coast-cam | cameras | Data WA Coast Cam | Data WA | https://catalogue.data.wa.gov.au/dataset/coast-camera-dot-032 | - | unknown |
| cornell-bird-cams | cameras | Cornell Lab bird cams | Cornell Lab | allaboutbirds.org/cams | - | no API, terms not read |
| tourist-panorama-vendors | cameras | Panomax / Roundshot / Feratel / SkylineWebcams tourist cams | vendors | - | - | terms not found; commercial vendors |
| faa-weathercams | cameras | FAA WeatherCams | FAA | weathercams.faa.gov/api/sites (unofficial) | - | FAA supplementary product; US federal likely PD (unchecked) |
| traffic-scotland | cameras | Traffic Scotland cameras | Transport Scotland | - | - | unknown |
| nz-nzta-cameras | cameras | NZTA cameras | NZTA | - | - | terms page empty; account conflict |
| mn-511 | cameras | Minnesota 511mn | MnDOT | - | - | unverified |
| colorado-cotrip | cameras | Colorado COtrip | CDOT | - | - | unverified; streams DRM |
| nebraska-511 | cameras | Nebraska 511 | NDOT | CARS-Hub | - | unverified |
| alberta-511 | cameras | Alberta 511 | Alberta Transportation | 511.alberta.ca/api/v2/get/cameras | https://511.alberta.ca/developers/doc | no terms on developer page |
| us-states-small-batch | cameras | SC, IN, SD, NV, MT, KS, MA, MO, HI 511 cameras | state DOTs | - | - | unverified |
| us-canada-unverified-batch | cameras | VA, NC, NJ, CT, OK, IL, MS, NY Thruway, MTA B&T, Santa Clara, Lubbock, SK, NS, Vancouver, Winnipeg, Edmonton, Halifax, Gatineau, Parks Canada, ALERTWildfire | various | - | - | unverified |
| ottawa-cameras | cameras | City of Ottawa cameras | City of Ottawa | Traffic Camera Images API | https://traffic.ottawa.ca/en/traffic-map-data-lists-and-resources/about-the-data | access certificate via city registration |
| michigan-mdot | cameras | Michigan Mi Drive | MDOT | MiLogin for Business | https://www.michigan.gov/mdot/travel/safety/efforts/its/its-data | no terms read |
| pennsylvania-511pa | cameras | 511PA | PennDOT | request form | https://www.pa.gov/services/penndot/request-access-to-transportation-related-data-feeds | no fee; Non-Exclusive Video Sharing License Agreement; acknowledge PennDOT (snippet) |
| ny-511 | cameras | 511NY (state) | NYSDOT | https://511ny.org/help/endpoint/cameras | - | not read |
| wi-511 | cameras | 511WI | WisDOT | https://511wi.gov/developers/doc | - | Developers Access Agreement (text not read) |
| la-511 | cameras | 511LA statewide | LaDOTD | https://511la.org/help/endpoint/cameras | - | not read |
| ca-small-511 | cameras | New Brunswick, PEI, Yukon 511 | provinces | 511.gnb.ca, 511.gov.pe.ca, 511yukon.ca | - | not read |
| camera-aggregators | cameras | Aggregators to mine for agencies (OpenTrafficCamMap, globescope, Ora, bzsasson, Road511) | GitHub/third party | https://github.com/AidanWelch/OpenTrafficCamMap | - | code MIT / CC BY 4.0 lists; camera images keep agency terms |
| lithuania-cameras | cameras | Via Lietuva road cameras | Via Lietuva / eismoinfo | eismoinfo.lt | https://eismoinfo.lt/eismoinfo-backend/content?id=44 | open-data statement; camera photo coverage unconfirmed |
| estonia-tarktee | cameras | Estonia road-weather cameras (Tarktee) | Transpordiamet | tarktee.transpordiamet.ee DATEX2 | - | Public Transpordiamet / Tarktee road camera data (no licence named) |
| warendorf-webcam | cameras | Stadt Warendorf webcam | Stadt Warendorf | config/cctv_sources.warendorf.json | - | Public municipal webcam data |
| avalanche-us | weather+earth | US avalanche danger | avalanche.org | api.avalanche.org/v2/public/products/map-layer | - | not stated |
| coral-reef-watch | weather+earth | Coral bleaching alerts | NOAA CRW | ERDDAP | - | NOAA public domain assumed, unverified |
| hubeau-rivers | weather+earth | France river levels (Hub'Eau) | Hub'Eau | hydrometrie API | - | not stated |
| usgs-river-gauges | weather+earth | US river gauges | USGS | api.waterdata.usgs.gov | - | unverified |
| ioc-sea-level | weather+earth | Global sea-level gauges | IOC / VLIZ | - | - | disclaimer not read |
| nasa-lhasa | weather+earth | Landslide nowcast (LHASA) | NASA | portal.nccs.nasa.gov | - | NASA policy page 403 |
| nohrsc-snow | weather+earth | US snow depth | NOAA NOHRSC | https://www.nohrsc.noaa.gov/ | - | NOAA PD assumed, unverified |
| wmo-swic | weather+earth | World severe weather warnings (WMO SWIC) | WMO / HKO | https://severeweather.wmo.int/ | - | disclaimer not read |
| nsidc-sea-ice | weather+earth | Sea ice extent | NSIDC | /data/G02135 | https://nsidc.org/data/g02135/versions/3 | cite as condition of use |
| glims-glaciers | weather+earth | Glacier outlines | GLIMS / NSIDC | https://www.glims.org/ | - | not stated |
| argo-floats | weather+earth | Argo ocean floats | Argo GDAC | https://argo.ucsd.edu/data/ | - | please cite the Argo DOI |
| jma-warnings | weather+earth | Japan warnings (JMA XML) | JMA | https://www.data.jma.go.jp/developer/index.html | - | terms PDF not read |
| air-quality | weather+earth | Air quality (OpenAQ stations) | OpenAQ | api.openaq.org v3 | https://docs.openaq.org/about/terms | Attribution to OpenAQ required; must not substantially duplicate or directly compete |
| global-forest-watch | weather+earth | Deforestation alerts (GFW) | WRI GFW | - | https://globalnaturewatch.org/terms/ | each dataset carries its own license |
| meteoalarm | weather+earth | Europe weather warnings (MeteoAlarm) | EUMETNET | Redistribution Hub | - | T&C not reached |
| glofas | weather+earth | Global flood forecasts (GloFAS) | Copernicus EMS | global-flood.emergency.copernicus.eu | - | unknown |
| fire-perimeters | weather+earth | US wildfire perimeters (NIFC WFIGS) | NIFC | /api/fire-perimeters | https://www.arcgis.com/sharing/rest/content/items/d1c32af3212341869b3c810f1a215824?f=json | ArcGIS item license "custom"; licenseInfo is only a disclaimer: "The National Interagency Fire Center shall not be held liable for improper  |
| aerial-imagery-library | weather+earth | State/national aerial photos (US states, IGN, swisstopo, PNOA, NRW, Bayern, GSI...) | many agencies | tiles | - | mixed: public domain, CC BY 4.0, Licence Ouverte, many local terms unread |
| reservoir-levels | weather+earth | Reservoir levels (ICESat-2) | NASA | - | - | unknown |
| no2-sentinel5p | weather+earth | NO2 pollution (Sentinel-5P) | ESA/Copernicus | - | - | unknown |
| wpac-cyclones-hko-jma | weather+earth | W. Pacific cyclones (HKO, JMA) | HKO, JMA | - | - | unknown |
| canada-emergency-alerts | weather+earth | Canada emergency alerts | Pelmorex NAAD | - | - | unknown |
| jpl-fireballs | sky+space | Fireballs (CNEOS) | NASA JPL | https://ssd-api.jpl.nasa.gov/fireball.api | https://www.nasa.gov/nasa-brand-center/images-and-media/ | NASA media generally are not subject to copyright |
| eclipse-paths | sky+space | Eclipse paths (2027-08-02) | NASA SVS | https://svs.gsfc.nasa.gov/5073 | - | credit NASA Scientific Visualization Studio |
| asteroid-close-approach | sky+space | Asteroid close approaches | NASA JPL | https://ssd-api.jpl.nasa.gov/cad.api | - | no terms on doc |
| reentry-predictions | sky+space | Re-entry predictions | Space-Track | - | https://www.space-track.org/documentation#/user_agree | blanket approval for basic SSA data incl. decay/reentry, with citation; general agreement says not to transfer |
| ll2-landings | sky+space | Booster landing sites | The Space Devs LL2 | https://ll.thespacedevs.com/2.3.0/landings/ | https://github.com/TheSpaceDevs/Tutorials/blob/main/faqs/faq_TSD.md#terms-of-use | data may be used and shared in any form; avoid forwarding without added value |
| swpc-drap | sky+space | HF radio blackout (D-RAP) | NOAA SWPC | https://services.swpc.noaa.gov/text/drap_global_frequencies.txt | - | NWS public domain (inferred) |
| swpc-solar-panel | sky+space | Sunspots, flare odds, Kp | NOAA SWPC | services.swpc.noaa.gov/json | - | NWS public domain (inferred) |
| celestrak-socrates | sky+space | Satellite close approaches | CelesTrak | https://celestrak.org/SOCRATES/ | - | no terms stated |
| satnogs | sky+space | SatNOGS ground stations | Libre Space | https://network.satnogs.org/api/ | - | network data licence not found |
| dscovr-epic | sky+space | Whole-Earth daily photo (EPIC) | NASA | https://epic.gsfc.nasa.gov/about/api | - | NASA media rule |
| observatories | sky+space | Observatories / radio telescopes | MPC / Wikidata | - | - | unverified |
| aurorasaurus | sky+space | Citizen aurora sightings | Aurorasaurus | - | - | terms not read; no API |
| imo-showers | sky+space | Meteor shower calendar | IMO | - | - | Using IMO data page 404 |
| glm-bolides | sky+space | GLM satellite bolides | NASA | https://neo-bolide.ndc.nasa.gov/ | - | unverified |
| ams-fireball-reports | sky+space | AMS fireball witness reports | AMS | https://www.amsmeteors.org/fireballs/viewer/ | - | terms not found |
| iss-live-video | sky+space | NASA ISS live video | NASA via YouTube embed | youtube-nocookie.com/embed/ROboUHfPUrU | https://www.nasa.gov/nasa-brand-center/images-and-media/ | NASA material "generally are not subject to copyright in the United States"; "NASA should be acknowledged as the source"; imagery "can be ge |
| iss-telemetry | sky+space | NASA ISSLive telemetry | NASA ISSLive | push.lightstreamer.com | - | No terms of use are published for the feed |
| vessels | transport | Live ships (AIS) | AISStream.io | wss://stream.aisstream.io | https://aisstream.io/ | Free, beta, no formal ToS; new sign-ups disabled; no direct browser connections |
| digitraffic-marine-ais | transport | Ships in Finnish/Baltic waters | Fintraffic Digitraffic | Marine AIS REST + MQTT | https://www.digitraffic.fi/en/terms-of-service/ | licence not on page; Digitraffic open data CC BY 4.0 |
| gnss-integrity | transport | GNSS integrity / GPS jamming | adsb.lol + GPSJAM method | adsb.lol point API | https://github.com/adsblol/api | ODbL 1.0 |
| cbp-border-waits | transport | US border wait times | US CBP | https://bwt.cbp.gov/api/bwtnew | - | terms not seen |
| open-charge-map | transport | EV chargers world (Open Charge Map) | Open Charge Map | https://openchargemap.org/site/develop/api | https://openchargemap.org/site/about/terms | user data CC BY 4.0; imported data copyright the original Data Provider |
| bnetza-chargers | transport | EV chargers Germany | Bundesnetzagentur | CSV | - | licence not stated |
| fuel-nsw | transport | Fuel prices NSW + Tasmania | NSW FuelCheck | - | https://api.nsw.gov.au/Product/Index/22 | terms not seen |
| transit | transport | Live buses, trams, ferries (GTFS-RT, 53 feeds) | MBTA, Entur, HSL, OVapi, TransLink, PID, ... (GEV transitFeeds) | per feed | https://github.com/bilawalsidhu/gods-eye-view | mixed: CC BY, NLOD, Licence Ouverte, ODbL; many feeds No licence stated |
| opentransportdata-swiss | transport | Live transit Switzerland | opentransportdata.swiss | - | https://opentransportdata.swiss/en/terms-of-use/ | freely available for anyone to use; must cite the source |
| bikeshare | transport | Bike share stations (GBFS) | GBFS operators; CityBikes | per feed; api.citybik.es/v2 | https://github.com/MobilityData/gbfs/blob/master/systems.csv | per-feed (attribution-only); several feeds publish no licence |
| ndw-netherlands | transport | Netherlands traffic speed + closures | NDW | https://opendata.ndw.nu/ | - | terms not read |
| mobility-database | transport | Mobility Database feed catalog | MobilityData | https://mobilitydatabase.org/ | - | per feed |
| network-rail | transport | UK train movements | Network Rail | - | https://www.networkrail.co.uk/who-we-are/transparency-and-ethics/transparency/open-data-feeds/ | own licence; no official claims; capped 1,000 users |
| airport-delays | transport | Airport delays / ground stops | FAA ASWS | - | - | unknown |
| canada-511-events | transport | Canada 511 road events | provincial 511 | - | - | unknown |
| local-adsb | transport | Local ADS-B receiver | visitor own SDR | WebUSB | - | visitor-received radio; no service |
| directions | transport | Directions (OSRM) | FOSSGIS OSRM | routing.openstreetmap.de | https://routing.openstreetmap.de/about.html | One request per second max; No scraping, no heavy usage |
| gem-power-plants | infrastructure | Power plants all fuels (GEM) | Global Energy Monitor | download form | - | CC BY 4.0 unless otherwise noted (snippet); page footer All Rights Reserved |
| us-wind-turbines | infrastructure | US wind turbines | USGS/LBNL | - | - | public domain (snippet; site 403) |
| entsoe | infrastructure | Europe live generation (ENTSO-E) | ENTSO-E | - | - | reuse terms not found |
| nga-ports | infrastructure | World ports (NGA WPI) | NGA | msi.nga.mil | - | US gov, likely PD, unverified |
| iaea-nuclear | infrastructure | Nuclear facilities | IAEA PRIS | - | - | unknown (page rendered empty) |
| internet-outages-ioda | infrastructure | Internet outages (IODA) | Georgia Tech IODA | - | https://github.com/InetIntel/ioda-api | API code academic-only; data terms not found |
| wildlife-sightings | people+nature | Wildlife sightings (iNaturalist + Acartia) | iNaturalist, Acartia | /api/inaturalist/observations | https://help.inaturalist.org/en/support/solutions/articles/151000173511 | observations default CC BY-NC; CC0/CC BY filter usable; Acartia CC BY 4.0 |
| gbif-occurrences | people+nature | All species heat map (GBIF) | GBIF | api.gbif.org maps | https://www.gbif.org/terms | records under CC0, CC BY or CC BY-NC |
| movebank-migration | people+nature | Animal migration tracks | Movebank | movebank.org/movebank/service/public/json | https://www.movebank.org/cms/movebank-content/general-movebank-terms-of-use | terms per study (CC0/CC BY/CC BY-NC) |
| radio-aporee | people+nature | Field-recording sound map | radio aporee | archive.org | https://aporee.org/maps/info/ | per-sound CC; asks not to mass-download |
| ticketmaster-events | people+nature | Events tonight | Ticketmaster Discovery | API | https://developer.ticketmaster.com/support/terms-of-use/ | no reselling; remove within 24 h on request; limited caching |
| ebird | people+nature | eBird bird sightings | Cornell eBird | - | - | API 403 without key; terms behind bot check |
| displacement | people+nature | Displacement (UNHCR/IOM/IDMC) | UNHCR, IOM, IDMC | - | - | unknown |
| cdc-ecdc-health | people+nature | CDC/ECDC health notices | CDC, ECDC | - | - | unknown |
| travel-advisories | people+nature | Travel advisories (US, AU, UK) | State Dept, Smartraveller, FCDO | - | - | unknown |
| sanctions | people+nature | Sanctions | unknown | - | - | unknown |

## 7. MY QUESTION
For EACH row: find the publisher's own terms/licence page for that data (not a blog, not a third-party list), quote the one sentence that decides commercial reuse, and give a verdict ALLOWED / NOT ALLOWED / NEEDS PERMISSION / COULD NOT VERIFY. Also say whether a key, account or attribution is required. My recommendation: treat anything without a clear sentence as COULD NOT VERIFY, never guess from "it is a government site".

## 8. WHAT I WANT BACK
One table, one line per id, same order: id | verdict | exact quote (max 40 words) | URL of the page the quote is on | key/account? | attribution required? Then a short list of the 10 rows most worth building first (value to a visitor of a live world atlas). Write "could not verify" instead of guessing.

## 9. GAP CHECK
GAP CHECK before you answer: list what is MISSING from my situation or this prompt that would change your answer (facts, numbers, files, constraints, risks, alternatives, and the questions an expert reviewer would ask me first), ranked by how much each would change your verdict. For each item say how I can check it (command, file, URL or person). Name the assumption in my prompt most likely to be wrong. If nothing is missing, say 'nothing missing' and list what you checked. Do not fill gaps with guesses.
