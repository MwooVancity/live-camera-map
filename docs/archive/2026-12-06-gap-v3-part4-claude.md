# Gap hunt v3, PART 4 (transport/movement): Claude answer, 2026-12-06

Packet: 2026-12-06-master-gap-hunt-v3.md. About 45 pages and searches opened, not 60. Rows with no opened URL are marked UNVERIFIED. Three pages returned 403 and were not retried: transportation.gov WZDx, bus-data.dft.gov.uk, transit.land/terms. argosatlas.com was not browsed.
Repo state checked: layers.mjs already ships flights (adsb.lol), rail (Finland Digitraffic only) and bikes (GBFS/PBSC rows). Ships are listed "not available". source-permissions.json already has rows for aisstream-io, digitraffic-marine-ais and tomtom-traffic.

## A. Competitors
| Product | Transport layers | Original publisher | Evidence |
|---|---|---|---|
| Argos Atlas | UNKNOWN: two searches found no third-party review of its transport layers | n/a | WebSearch "argos atlas" (no relevant hits) |
| godseyeview.ai (our upstream) | Flights, military flights, ships (AIS), transit buses (Boston example), satellites, launches, cockpit view. No trains mentioned | Volunteer ADS-B receivers; AIS; probably MBTA for Boston (UNVERIFIED) | https://www.godseyeview.ai/ |
| ADS-B Exchange | Global live aircraft, including military. Paid annual subscriptions; Community API is "personal and non-commercial use" | Its own receivers | http://www.adsbexchange.com/data-products/ |
| airplanes.live | Live aircraft. API guide says "Non-Commercial Use", 1 request/s | Its own receivers | https://airplanes.live/api-guide (via search snippet) |
| Flightradar24, FlightAware | Flights. Commercial API on paid licence | Their own receivers | search results: support.fr24.com article 3000128176; flightaware.com AeroAPI licence PDFs (not opened) |
| MarineTraffic, VesselFinder | Ships. Paid | AIS | not opened: UNVERIFIED |
| SondeHub | Weather balloons (radiosondes) and amateur high-altitude balloons, chase cars | Volunteer receivers | https://sondehub.org/ |
| CityBikes | About 330+ bike-share networks seen (list truncated) | PyBikes scrapers / operators | https://api.citybik.es/v2/networks |

## B. New sources ranked by user value
Commercial column: Y = licence text allows it, N = forbidden, ? = not stated. Key: N = no key needed.
| # | Layer | Source / feed | Live? | Coverage seen | Key | Licence (quoted or summarised) + URL | Commercial | Argos? |
|---|---|---|---|---|---|---|---|---|
| 1 | Private/billionaire jets, military, helicopters, using existing flights data | adsb.lol (already used) plus a curated tail-number list from public registers | live | global volunteer | N (500/day/IP) | "license: ODbL 1.0" https://www.adsb.lol/docs/open-data/api/ | ? (ODbL allows it; commercial use not stated) | unknown |
| 2 | Ships worldwide | aisstream.io WebSocket | live | global; samples Suez, Singapore, Rotterdam | Y; **new sign-ups disabled**; "Direct browser connections are not permitted" (needs a server, which our rules forbid) | no licence text on page https://aisstream.io/ | ? | unknown |
| 3 | Ships in Finnish/Baltic waters | Digitraffic Marine AIS REST + MQTT wss | live | Finnish waterways | N (app name header) | licence not on this page; Digitraffic GTFS is CC BY 4.0 https://www.digitraffic.fi/en/marine-traffic/ | ? (row already exists) | unknown |
| 4 | US-Canada/Mexico border wait times | CBP JSON https://bwt.cbp.gov/api/bwtnew | live, hourly | 64+ ports (30 Canada, 34+ Mexico seen; truncated) | N | US federal work, terms not seen: UNVERIFIED | ? | unknown |
| 5 | EV chargers, US + Canada | AFDC / NLR alt-fuel stations API + CSV | daily | US, Canada; EV, H2, CNG, E85 | Y (free signup) | "may be used for any purpose whatsoever", no endorsement https://afdc.energy.gov/data_download | Y | unknown |
| 6 | EV chargers, world | Open Charge Map | near-live | global | ? | user data "CC BY 4.0"; imported data "copyright the original Data Provider" https://openchargemap.org/site/about/terms | partly (CC BY rows only) | unknown |
| 7 | EV chargers, Germany | Bundesnetzagentur Ladesäulenregister CSV | monthly | 160,376 normal + 57,737 fast points (1 Oct 2026) | N | licence not stated: UNVERIFIED https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/E-Mobilitaet/start.html | ? | unknown |
| 8 | EV chargers, France | data.gouv consolidated IRVE | daily-ish | France | N | Licence Ouverte; **moves to transport.data.gouv.fr, old URL removed 31 Dec 2026** https://www.data.gouv.fr/fr/datasets/fichier-consolide-des-bornes-de-recharge-pour-vehicules-electriques/ | Y | unknown |
| 9 | Fuel prices, France | roulez-eco instant feed | about 10 min | all France | N | Licence Ouverte / Etalab 2.0 https://www.prix-carburants.gouv.fr/rubrique/opendata/ | Y | unknown |
| 10 | Fuel prices, Germany | Tankerkoenig API (MTS-K) | live | 14,000+ stations | Y; **registration paused** | live "CC BY 4.0"; history BY-NC-SA; oil firms banned; 1 request/min https://creativecommons.tankerkoenig.de/ | Y for live, with limits | unknown |
| 11 | Fuel prices, UK | Fuel Finder (statutory; prices within 30 min of a change) | live | UK | ? | OGL v3 on guidance page; feed terms not seen https://www.gov.uk/guidance/access-fuel-price-data | ? | unknown |
| 12 | Fuel prices, NSW + Tasmania | FuelCheck API | live | 2,500+ NSW stations | Y; 2,500 calls/month free | terms not seen https://api.nsw.gov.au/Product/Index/22 | ? | unknown |
| 13 | Live buses/trains, Australia | TfNSW and Transport Victoria GTFS-RT vehicle positions | live | NSW all modes; Victoria metro + V/Line | Y | CC BY (catalogue listings, via search) | Y | unknown |
| 14 | Live trains/buses, Norway | Entur GTFS-RT / SIRI (whole Norway) | 15 s | Norway | not stated | licence not seen https://developer.entur.org/pages-real-time-intro | ? | unknown |
| 15 | Live trains, Finland GTFS-RT (alternative to current feed) | rata.digitraffic.fi gtfs-rt-locations | live | Finland | N | "Creative Commons Attribution 4.0" https://www.digitraffic.fi/en/railway-traffic/ | Y | unknown |
| 16 | Live transit, Switzerland | opentransportdata.swiss | live | Switzerland | Y for services, N for files | "freely available for anyone to use"; must cite the source https://opentransportdata.swiss/en/terms-of-use/ | Y probably (no commercial ban) | unknown |
| 17 | Live transit, Boston | MBTA V3 /vehicles | live | Boston | recommended (free) | MassDOT Developers License (PDF not read) https://www.mbta.com/developers/v3-api | ? | unknown |
| 18 | Weather balloons (radiosondes) | SondeHub API + MQTT | live | global volunteers | N | "Creative Commons BY-SA 2.0" https://github.com/projecthorus/sondehub-infra/wiki/API-(Beta) | Y (share-alike) | unknown |
| 19 | Bike share, world | CityBikes API; GBFS systems list (about 1,287 systems) | live | 330+ networks seen (truncated) | N | "free service", must credit and link https://api.citybik.es/v2/ ; https://github.com/MobilityData/gbfs/blob/master/systems.csv | ? | unknown |
| 20 | Traffic speed + closures, Netherlands | NDW open data (DATEX II) | live | NL motorways | N | terms on docs.ndw.nu not read https://opendata.ndw.nu/ | ? | unknown |
| 21 | Transit feed discovery (6,000+ GTFS/GTFS-RT/GBFS feeds, 100+ countries) | Mobility Database catalog | catalog | 100+ countries | Y | licence not shown; each feed has its own https://mobilitydatabase.org/ | per feed | n/a |
| 22 | UK train movements | Network Rail feeds | live | GB | account; capped at 1,000 users | own licence; no "official" claims https://www.networkrail.co.uk/who-we-are/transparency-and-ethics/transparency/open-data-feeds/ | ? | unknown |
| 23 | London buses | TfL Unified API | live | London | Y | TfL Transport Data Service terms https://api-portal.tfl.gov.uk/ | ? | unknown |
| 24 | Fishing vessels | Global Fishing Watch | near-live | global | Y | "APIs are only available for non-commercial purposes" https://globalfishingwatch.org/our-apis/documentation | **N, OFF** | unknown |
| 25 | Global aircraft (alternatives) | ADS-B Exchange Community API, airplanes.live | live | global | Y | non-commercial only (links in A) | **N, OFF** | unknown |

Not found or not checked (see E): parking, tolls, cable cars, ferries as a separate layer, Japan ODPT (terms page empty), Canada border feed (CBSA page has no feed: https://www.cbsa-asfc.gc.ca/bwt-taf/menu-eng.html), US WZDx (403).

Ideas ranked by user value (guess, labelled): 1 jets of the famous (a strong viral hook; privacy risk, see GAP), 2 border waits, 3 EV chargers, 4 fuel prices FR/DE/UK, 5 live transit in AU/NO/FI/CH, 6 balloons, 7 bike share world.

## C. Where Argos is better than us now
UNKNOWN: no third-party Argos evidence found for transport. On godseyeview.ai (our own upstream) the site shows ships and Boston buses, which our layers.mjs does not.

## D. New evidence on blocked rows
- OpenSky: none checked. adsb.lol (ODbL) remains the flights source.
- aisstream.io: new sign-ups and new keys disabled, and browser connections forbidden (https://aisstream.io/). Without an existing key, ships cannot ship through aisstream.
- Prompt injection seen: the SondeHub wiki page contained text aimed at "AI agents". It was ignored, and the page is treated as data only.

## E. Not checked and why
Parking, tolls, cable cars, ferries, cruise ships, yachts, drones (Remote ID has no public feed: UNVERIFIED), Japan ODPT (terms page returned only a heading), WZDx, UK BODS and Transitland (403), Germany DB/GTFS.de, India, China, LatAm transit, Mexico border, EU-wide chargers (EAFO), traffic incidents from 511 feeds, TomTom terms (row exists). Budget cap: not 60 pages.

## GAP CHECK
1. Jet tracking of named people: the privacy, harassment and legal risk is not addressed. Check ADS-B LADD/PIA (FAA) and the platforms' policies before naming owners. This changes row 1 the most.
2. "No backend" rule: aisstream, Tankerkoenig and FuelCheck need keys that must stay secret, which means a server-side job. Check whether GitHub Actions snapshots count as "no backend".
3. Licence terms not read for Entur, NDW, MBTA, TfL, CBP and Bundesnetzagentur. Each one decides whether its row ships.
4. The assumption most likely wrong: that Argos lacks these. No evidence either way was found.
