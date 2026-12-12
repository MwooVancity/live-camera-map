# Gap hunt v3, PART 6 (people / society / nature / fun, world) - Claude answer 2026-12-06

Packet: `2026-12-06-master-gap-hunt-v3.md`. Researcher: fresh Claude subagent. ~45 pages/endpoints opened (short of the 60 asked; see E). argosatlas.com NOT browsed. 403s stopped on, listed in E. "UNVERIFIED" = no page opened that proves it.

## GAP CHECK (first)
1. **Argos's actual PART-6 layers are unknown.** One search ("Argos Atlas review layers news conflict events map") found no third-party review. Every "Argos shows it" cell below is UNKNOWN. Check: a human watches a dated YouTube review, or Mike looks at the site and lists its layer menu. Biggest effect on ranking.
2. **Assumption most likely wrong: "a free open feed exists for the big crowd-pleasers."** Conflict (ACLED), birds (eBird), fishing (GFW), protected areas (WDPA), disease text (WHO) are all non-commercial or paid. The God's Atlas site has ads/money goals, so "commercial" applies (ACLED EULA defines it broadly). Check: decide in `data/source-permissions.json` whether the site counts as commercial (it does if it earns money).
3. Server cost/quota of GDELT, iNaturalist, GBIF tile load at scale: not measured.
4. Whether owner wants conflict/crime layers at all (brand/trust risk, sensitive). Owner decision.
5. Wikipedia CC BY-SA share-alike on extracts: legal reading needed if we store text.

## A. Competitors (PART 6 layers) and original publishers
| Product | PART-6 layers seen | Original publishers | Evidence |
|---|---|---|---|
| World Monitor (koala73/worldmonitor, 91,557 stars, pushed 2026-12-06, AGPL-3.0 via `gh api`) | News feeds, Telegram OSINT, live TV + webcam grid, UCDP conflict, GDELT protests (0.1 deg grid), CDC/ECDC/WHO health, GDACS, EONET, FIRMS, UNHCR/IOM/IDMC displacement, WPP population, travel advisories, OREF sirens | UCDP, GDELT, ACLED (self-host only, "worldmonitor.app holds no ACLED data"), WHO, CDC, ECDC, GDACS, NASA, UNHCR, IOM | https://www.worldmonitor.app/docs/data-sources ; repo readme |
| GDELT Global Dashboard | Protest + conflict events by city, 180-day animation | GDELT | https://www.gdeltproject.org/globaldashboard/ (search result, not opened) |
| Janes Map (paid) | Events, news, bases, nuclear sites | Janes | https://i.janes.com/migrated/help/map-layers (search result) |
| Atlas.co | ACLED layer | ACLED | search result only |
| Argos Atlas | UNKNOWN (no review found) | - | search above |
| Liveuamap, Radio Garden, eBird maps, iNaturalist, Movebank, Old Maps Online | not opened this run | - | see E |

## B. New sources ranked by user value (best first)
Columns: live? / update / coverage seen / feed / key / licence quote+URL / commercial / Argos.

| # | Layer | Source | Live/update | Coverage SEEN | Feed | Key | Licence (opened) | Commercial | Argos |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Global disaster alerts (quake, cyclone, flood, wildfire, volcano, drought) colour-coded Green/Orange/Red | GDACS (EU JRC + UN OCHA) | live, minutes | 100 events in feed today: FL 3, EQ 31, TC 1, WF 65 (curl 2026-12-06) | `https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?alertlevel=Green;Orange;Red` (GeoJSON) | no | gdacs.org disclaimer: data "as is", not for decisions without confirmation. Site links EC notice: "reuse is allowed, provided appropriate credit is given" CC BY 4.0 https://commission.europa.eu/legal-notice_en | LIKELY yes (CC BY 4.0 for EU content); gdacs ToU page itself had no reuse clause -> confirm | UNKNOWN |
| 2 | "What's on this spot" Wikipedia pins (landmarks, history, everything) | Wikipedia GeoData `list=geosearch` | static, edits live | worldwide; radius 10-10,000 m, 500/request | MediaWiki API | no | CC BY-SA 4.0, link-back attribution https://en.wikipedia.org/wiki/Wikipedia:Copyrights | yes with attribution + share-alike | UNKNOWN |
| 3 | Felt reports ("did you feel it") on quakes | USGS DYFI | live | 716 M2.5+ quakes past week, 60 with felt counts (curl) | `felt`/`cdi` fields in USGS GeoJSON we already load | no | "USGS-authored ... data ... U.S. Public Domain" https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits | yes | UNKNOWN. Cheapest win: we already have the feed. |
| 4 | Natural events (volcanoes 32, sea/lake ice 34, storms 2, wildfires 7,198 open) | NASA EONET v3 | live | 7,266 open events (curl 2026-12-06) | `https://eonet.gsfc.nasa.gov/api/v3/events/geojson` | no | docs name no licence; "subject to our disclaimer" https://eonet.gsfc.nasa.gov/docs/v3 ; NASA licence page timed out -> UNVERIFIED | UNKNOWN (likely public domain, UNVERIFIED) | UNKNOWN. Volcano layer is the new part (fires we have). |
| 5 | Disease outbreaks (WHO Disease Outbreak News) | WHO | ~weekly | latest: "Ebola disease caused by Bundibugyo virus - DRC" 2026-12-04 | `https://www.who.int/api/news/diseaseoutbreaknews` (OData JSON, no coords: geocode country) | no | "CC BY-NC-SA 3.0 IGO ... Permission from WHO is required for commercial use" https://www.who.int/about/policies/publishing/copyright | NO for text; show title+link+country pin only (facts) - owner/legal call | UNKNOWN |
| 6 | Wildlife and plant sightings (research grade) | iNaturalist API v1 | live | 31,591,237 research-grade obs licensed CC0/CC BY (curl) | `api.inaturalist.org/v1/observations?license=cc0,cc-by` | no | default CC BY-NC; filter by licence possible https://help.inaturalist.org/en/support/solutions/articles/151000173511 (search summary) | yes ONLY for CC0/CC-BY filtered records | UNKNOWN |
| 7 | All species occurrences heat map | GBIF | daily | 3,916,536,657 occurrences (curl `api.gbif.org/v1/occurrence/search?limit=0`) | GBIF maps API tiles (doc page 403) | no | per-dataset CC0/CC BY/CC BY-NC; users of NC asked "in good faith" (search summary of gbif.org/terms; page itself 403) | MIXED: filter `license=CC0_1_0,CC_BY_4_0` | UNKNOWN |
| 8 | News/protest heat by place | GDELT DOC/GEO 2.0 | 15 min | worldwide, 65+ languages UNVERIFIED; artlist returned protest articles 2026-12-01 (curl) | `api.gdeltproject.org/api/v2/doc/doc` (GEO endpoint 404 on my URL) | no | "unlimited and unrestricted use for any academic, commercial, or governmental use ... without fee"; cite + link https://www.gdeltproject.org/about.html | YES | UNKNOWN; World Monitor has it |
| 9 | Population density (H3 hexagons) | Kontur Population | static (yearly) | global, 400 m / 3 km / 22 km | HDX downloads | no | "CC BY ... for any purpose, including commercially" https://www.kontur.io/datasets/population-dataset/ | YES | UNKNOWN |
| 10 | Radiation (citizen Geiger readings) | Safecast | live uploads | global, CSV dump + API | https://api.safecast.org/system/measurements.csv | no | data "CC0 ... public domain designation" https://safecast.org/data/ | YES | UNKNOWN; unique, fun |
| 11 | Animal migration tracks (birds, whales, etc.) | Movebank | per-study | public JSON API returned 200 (empty for test id) | `movebank.org/movebank/service/public/json` | no for public studies | "follow the terms defined in the License Type ... for each study" (CC0/CC BY/CC BY-NC) https://www.movebank.org/cms/movebank-content/general-movebank-terms-of-use | per study; curate CC0/CC BY studies only | UNKNOWN |
| 12 | Landmarks, peaks, heritage sites as structured pins | Wikidata (SPARQL) | live | worldwide UNVERIFIED count | query.wikidata.org | no | "released into the public domain under Creative Commons Zero" https://www.wikidata.org/wiki/Wikidata:Licensing | YES | UNKNOWN. Covers UNESCO sites (whc.unesco.org 403) via Wikidata P757. |
| 13 | Parks, trails, viewpoints, peaks | OpenStreetMap (Overpass / own extract) | live edits | worldwide | own extract on Hetzner (OSM tile policy forbids free-riding) | no | ODbL, "credit OpenStreetMap and its contributors"; share-alike on derived DB https://www.openstreetmap.org/copyright | YES with attribution | UNKNOWN |
| 14 | Field recordings sound map | radio aporee (via archive.org collection) | static | count not stated | archive.org API, "no public API so far" | no | per-sound CC chosen by uploader; "asks not to run scripts for mass downloading" https://aporee.org/maps/info/ | per sound; skip NC | UNKNOWN; fun |
| 15 | Crime (UK) | data.police.uk | monthly | England, Wales, NI; Oct 2023-Sep 2026 | JSON API + CSV | no | Open Government Licence v3.0 https://data.police.uk/about/ | YES | UNKNOWN; sensitive, regional only |
| 16 | Country/admin borders + populated places base | Natural Earth | static | global | downloads | no | "in the public domain" https://www.naturalearthdata.com/about/terms-of-use/ | YES | n/a (base layer) |
| 17 | Conflict events | UCDP GED Candidate (monthly) | monthly | global | API, header `x-ucdp-access-token`, 5,000 req/day, token by email | YES (email request) | licence not stated on API page https://ucdp.uu.se/apidocs/ -> UNKNOWN | UNKNOWN -> OFF until licence row | UNKNOWN |
| 18 | Events/concerts tonight | Ticketmaster Discovery API | live | not measured | API | YES | no reselling API; remove content within 24 h on request; limited caching https://developer.ticketmaster.com/support/terms-of-use/ | partly (affiliate-style); commercial clause unclear | UNKNOWN |

## C. Rows where Argos is better than us now
UNKNOWN for all PART-6 rows: no third-party evidence of Argos's PART-6 layers found. World Monitor (not Argos) is ahead of us on news, conflict, health, disasters, displacement.

## D. New evidence on blocked/OFF candidates (this part)
| Source | Verdict | Quote + URL |
|---|---|---|
| ACLED (conflict, protests) | OFF | "Commercial entities may not access or use the Content ... without first obtaining a corporate license"; free grant "for non-commercial purposes" https://acleddata.com/eula/ |
| WDPA / Protected Planet (parks) | OFF; use OSM/Wikidata parks instead | commercial includes "use by any individual or non-profit entity for the purposes of revenue generation"; "go to the IBAT website" https://www.protectedplanet.net/en/legal (fetch summary garbled "may be put" - re-read before citing) |
| Global Fishing Watch | OFF | "APIs are only available for non-commercial purposes" https://globalfishingwatch.org/our-apis/documentation |
| Freesound | OFF (negotiate) | "commercial use of the API will be negotiated on a case by case basis" https://freesound.org/help/tos_api/ |
| WHO DON text | Title+link only | CC BY-NC-SA 3.0 IGO, commercial needs permission (URL in B5) |
| eBird | UNKNOWN, likely OFF | API returns 403 without key (curl); terms pages behind bot check (Anubis) - stopped |
| iNaturalist default records | NC by default; CC0/CC-BY filter usable | B6 |

## E. Not checked and why
- 403/stopped: gbif.org/terms + maps docs, inaturalist.org API practices, reliefweb terms + API, whc.unesco.org, iucnredlist.org, volcano.si.edu, hapi.humdata.org, oldmapsonline.org, ebird.org (bot check).
- 404/timeouts: worldpop licence page, davidrumsey terms, radio.garden terms, waymarkedtrails legal, NOAA NCEI hazards page, data.nasa.gov (timeout), GDELT GEO endpoint.
- Not searched (time): Liveuamap terms, elections (IFES/IDEA), festivals/sports open data, live music (Songkick/Bandsintown), NUFORC/meteorite landings, time-lapse (Google Earth Engine Timelapse terms), historical maps (Library of Congress, public domain likely), Mapillary-like event webcams, national crime portals beyond UK (US city open-data portals), CDC/ECDC feeds, UNHCR API, HDX HAPI terms, IUCN ranges.
- Radio stations: already shipped, skipped.
