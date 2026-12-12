# Gap hunt v3, PART 1 (cameras of every kind, world): fresh Claude answer

Date: 2026-12-06. Packet: docs/chatgpt-prompts/2026-12-06-master-gap-hunt-v3.md.
Honest scope: about 30 web searches and 30 page fetches (below the 60+ target). Several pages were 403 to our fetcher (faa.gov weathercams page, ndbc.noaa.gov buoycams page): stopped there, no workaround. argosatlas.com not browsed. Where a fact comes only from a search-engine summary and not from a page I opened, it is marked (search snippet) and counts as UNVERIFIED.
Already researched in data/world-coverage.json (79 road-camera country rows): not repeated unless new evidence.

## A. Competitors and their camera layers

| Product | Camera types it shows that we lack | Original publisher behind it | Evidence |
|---|---|---|---|
| Argos Atlas | "cameras and webcams", 200,000+ in 190+ countries (our own earlier note); per-category split UNKNOWN | UNKNOWN (not browsed) | docs/chatgpt-prompts/2026-12-06-argos-alternative-seo.md line 45 |
| Windy webcams | Tourist/landscape webcams worldwide | Windy's own uploaded network; API Professional EUR 9,990/yr, image tokens expire 10 min (free) / 24 h (pro), "redistributing Windy webcams ... forbidden" (staff, search snippet) | https://community.windy.com/topic/26260 , https://api.windy.com/webcams/terms (search snippets) |
| EarthCam | City/landmark/construction cams | EarthCam (proprietary licensing; commercial pass USD 299/yr per location, search snippet) | https://earthcam.com/faq.php (snippet) |
| SkylineWebcams, Webcamtaxi | Tourism webcams | Own/partner networks; terms not found | search snippet only |
| Panomax, Roundshot | 360 panorama cams (ski, tourism) | Vendors; Panomax "over 350 cameras", Roundshot "more than 1,000" (search snippets) | https://www.panomax.com/en/solutions/software/references-partner-customers.html (snippet) |
| OpenTrafficCamMap (GitHub, 68 stars, pushed 2026-12-06, MIT code) | US traffic cams, 10,339 cameras | Official DOT lists | https://github.com/AidanWelch/OpenTrafficCamMap (opened); stars via gh api |
| graphhopper/open-traffic-collection (462 stars) | Traffic data list, not cameras | various | gh api |
| AuroraX real-time viewer (UCalgary) | Aurora all-sky cameras (TREx RGB, SMILE ASI, REGO, AuroraMAX) and mosaics | University of Calgary | https://data.phys.ucalgary.ca/news/posts/2026-04-08-aurorax-realtime-viewer.html (opened) |
| USGS HIVIS dashboard | 1,000+ river/streamgage webcams | USGS | https://www.usgs.gov/mission-areas/water-resources/news/1000-cameras-and-counting (opened) |

## B. New camera sources ranked by user value (licence-clean first)

Commercial = can godsatlas.com (ad/affiliate site) use it. Argos column: UNKNOWN unless stated (Argos not browsed; it claims "webcams" broadly).

| # | Source | Type | Live? rate | Coverage seen | Feed / key | Licence quote + URL | Commercial | Argos |
|---|---|---|---|---|---|---|---|---|
| 1 | USGS HIVIS (NIMS) | river / flood / streamgage | live stills + timelapse | "more than 1,000 active webcams" (USGS, 2026-05-07) | apps.usgs.gov/hivis; NIMS API docs at api.waterdata.usgs.gov/nims/v0/docs (page did not render for me; endpoints UNVERIFIED); "Get an API Key" link, need not confirmed | "for the most part, in the public domain" but "may contain copyrighted materials as noted" https://api.waterdata.usgs.gov/docs/nims/hivis | likely yes (US federal, per-camera check) | UNKNOWN |
| 2 | JMA volcano monitoring cameras | volcano | live stills, hourly page shows "no image in last hour" at times | 95 cameras (Hokkaido 20, Tohoku 17, Kanto/Chubu 22, Izu/Ogasawara 9, Kyushu 27) | https://www.data.jma.go.jp/vois/data/obs/volcam/volcam.php , per-camera volcam.php?VC=<code>; no key | Public Data License v1.0, "compatible with CC BY 4.0"; must cite "Source: Japan Meteorological Agency website (URL)" https://www.jma.go.jp/jma/en/copyright.html | yes (CC BY-compatible; licence page does not name commercial use explicitly) | UNKNOWN |
| 3 | USGS volcano webcams (HVO, CVO, YVO) + AVO | volcano | live stills | USGS VHP list 41 items; AVO page 67 unique feeds (72 entries) | https://www.usgs.gov/programs/VHP/multimedia/webcams ; https://avo.alaska.edu/webcam/ (image URLs use /ashcam-api/, undocumented) | No image licence on either page; USGS works generally public domain (UNVERIFIED for these; AVO is USGS + UAF + ADGGS, so UAF-owned cams may differ) | likely yes for USGS cams; check AVO per camera | UNKNOWN |
| 4 | NPS webcams API | parks, wildlife, landmarks | streaming + stills | "hundreds of webcams" (nps.gov page) | developer.nps.gov/api/v1/webcams (endpoint named by third party jentic.com; free key, delivered "within an hour") | Terms not found on FAQ; many cams are partner (explore.org) streams, likely their copyright | UNKNOWN; link-out only until terms read | UNKNOWN |
| 5 | PhenoCam Network | nature / vegetation sky-facing cams | near real time | "over 500 sites" (EEA catalogue, 2020, dated) | phenocam.nau.edu | "made publicly available, without restriction, following the CC BY 4.0 license" https://phenocam.nau.edu/webcam/fairuse_statement | yes (CC BY 4.0, plus acknowledgement text) | UNKNOWN |
| 6 | Icelandic Met Office webcams | weather station | live stills | 7 listed (6 IMO + Bardarbunga external) | https://en.vedur.is/weather/observations/webcams | "no restrictions on the use of IMO data, neither for private nor commercial use"; cite IMO and date https://en.vedur.is/about-imo/the-web/conditions | yes | UNKNOWN |
| 7 | NOAA GOES-19 SUVI sun | space / solar camera | every ~4 min | 6 EUV bands | https://www.star.nesdis.noaa.gov/goes/SUVI.php | No licence on page (search); NOAA federal = public domain UNVERIFIED | likely yes | UNKNOWN |
| 8 | NASA SDO latest images | space / solar | near real time (rate not stated) | AIA/HMI | sdo.gsfc.nasa.gov | "not copyrighted unless explicitly noted"; credit "Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams" https://sdo.gsfc.nasa.gov/data/rules.php | likely yes (page encourages non-commercial, does not forbid commercial) | UNKNOWN |
| 9 | Kiruna IRF all-sky camera | aurora | 1 frame/min, latest image + keogram | 1 site | https://www.irf.se/allsky/data.html | terms not read: UNVERIFIED | UNKNOWN | UNKNOWN |
| 10 | NOAA NDBC BuoyCAMs | ocean / buoy | daylight, page refresh 15 min | count UNKNOWN (page 403 to us) | latest image pattern buoycam.php?station=ID (NDBC FAQ, search snippet) | not read; US federal UNVERIFIED | UNKNOWN | UNKNOWN |
| 11 | Ontario 511 cameras | road | live stills | count not read | 511on.ca/api/v2/get/cameras; token by request describing use and third parties; 10 calls/60 s | "provided under the Open Government License" https://511on.ca/developers/resources | yes once token granted (already in owner-approvals) | UNKNOWN |
| 12 | QLDTraffic webcams (Queensland) | road | live stills | count not stated | GeoJSON API spec v1.10 PDF; key UNKNOWN | portal says CC BY 4.0; spec footer links CC BY-SA 3.0 AU (conflict) (search snippets); Developers page names no licence https://qldtraffic.qld.gov.au/more/Developers-and-Data/ | UNCLEAR until licence settled | UNKNOWN |
| 13 | Hong Kong Observatory weather photos | weather / city | 24 h, about every 15 min (older release) | 26 sites (2017 release, search snippet) | https://www.hko.gov.hk/en/wxinfo/ts/index_webcam.htm | not read: UNVERIFIED | UNKNOWN | UNKNOWN |
| 14 | Maunakea / CFHT webcams and all-sky | observatory | live; StarCam on YouTube 24/7 | CFHT several cams | https://www.cfht.hawaii.edu/en/gallery/webcams.php | not read | UNKNOWN | UNKNOWN |
| 15 | Iowa Environmental Mesonet webcams GeoJSON | weather / TV / campus | 5 min archive | multi-network (KCRG TV, Iowa DOT RWIS, ISU) | https://mesonet.agron.iastate.edu/geojson/webcam.geojson (imgurl field) | footer "All rights reserved"; TV-station cams are third-party | NO unless per-network permission | UNKNOWN |
| 16 | Data WA "Coast Cam" | beach / coast | UNKNOWN | 1 catalogue record seen | https://catalogue.data.wa.gov.au/dataset/coast-camera-dot-032 (snippet, not opened) | UNKNOWN | UNKNOWN | UNKNOWN |
| 17 | Cornell Lab Bird Cams | wildlife / nests | live streams | "more than a dozen" | allaboutbirds.org/cams | no API, terms not read | link-out only | UNKNOWN |

Rejected (licence says no or paid): ALERTCalifornia 1,200+ PTZ fire cams ("non-commercial use with credit", https://alertcalifornia.org/faqs/); HPWREN (real-time commercial use needs a UC San Diego licence, https://hpwren.ucsd.edu/cc.html); AuroraX/AuroraMAX ("Commercial use ... only permitted under a signed licensing agreement", no redistribution, https://data.phys.ucalgary.ca/data/data_policy.html); Windy webcams (paid, no redistribution); EarthCam (licensed); ALERTWest Oregon (no licence given, search snippet); FAA WeatherCams (260+ FAA + 530+ hosted non-FAA sites per search snippet; faa.gov returned 403, no API found; 530 hosted cams are third-party).
Not found / none: Japan road cameras API (only JARTIC traffic-volume API), Thailand/Malaysia road feeds, NDW Netherlands camera images, Buenos Aires camera images, Slovenia camera API, Denmark (matches world-coverage). Ski resorts, surf, ports, airports, rail, construction: only commercial vendors (Panomax, Roundshot, Feratel, Surfline, EarthCam) found; no licensed open feed found in this run.

## C. Rows where Argos is better than us now

| Row | Why | Evidence |
|---|---|---|
| Total webcams + traffic cams | Argos claims 200,000+ "cameras and webcams" vs our 24,570 road/river cams | our earlier note (argos-alternative-seo.md) |
| Tourism/landmark/ski/beach webcams | We show none; Argos says it includes webcams (sources UNKNOWN) | same |

## D. New evidence on blocked rows

| Row | New evidence |
|---|---|
| Germany (Autobahn) | verkehr.autobahn.de/o/autobahn/A1/services/webcam returned {"webcam":[]} on 2026-12-06; PC-WELT 2022-03-15: Autobahn GmbH stopped images for "sicherheitspolitischen Entwicklungen" and Bavaria/BW stopped supplying ASFINAG. Still blocked. |
| Europe overall | data.europa.eu post (2026-10-14, author runs commercial NAPSPAN API): 7,587 cameras in 16 jurisdictions, 6,833 with stills; Scotland 415, Croatia 240, Poland 35, Netherlands 26, North Macedonia 21 publish locations with no image. Scotland 415 is new to our queue (UK row says built: check whether Traffic Scotland is included). |
| New Zealand | NZTA terms page returned empty to our fetcher; API hub says no account needed (search snippet) while camera PDF says "registered developers": still conflicting. |
| Spain DGT, Alaska, OpenSky, TeleGeography | nothing new found. |

## E. Not checked and why

- Feratel, SkylineWebcams, Webcamtaxi terms: not opened (time); assume commercial.
- INGV Etna cams, Italy Protezione Civile, Chile/Indonesia/Philippines volcano observatories (PHIVOLCS, PVMBG, SERNAGEOMIN): not searched.
- ESO Paranal/La Silla all-sky, Global Meteor Network live cams (GMN licence not found), Kjell Henriksen Observatory feeds: not confirmed live.
- Port/harbour authorities (Rotterdam, Hamburg, Singapore MPA), airport authority cams, border-crossing cams (CBSA, CBP), rail/level-crossing: not searched this run.
- Underwater: Ocean Networks Canada licence for live video not found; OOI/Interactive Oceans not checked.
- Explore.org: no API found; partner terms not read.
- 60+ page target not met: about 30 page fetches. A second round should start at E.

## GAP CHECK

1. Argos's actual webcam sources (biggest effect): if Argos already shows USGS/JMA volcano or HIVIS river cams, ranks 1-3 lose uniqueness. Check: a third-party video or review listing Argos layers, or the owner opening Argos.
2. Whether "link-out only" vs "show agency image" is allowed per source: HIVIS/JMA/USGS images are hotlink-shown only if source-permissions rules pass; read each image rule.
3. NIMS API endpoints and key requirement: open the Swagger in a browser (did not render in fetch).
4. NPS webcams terms and partner ownership: read nps.gov/aboutus/notices.htm and one webcams API response.
5. Assumption most likely wrong: that "public" government cams are free to reuse; several (FAA hosted, IEM, AVO-UAF, NPS partner) are third-party owned behind a government page.
