# Gap hunt v3 PART 2 (earth/weather/ocean): fresh Claude answer, 2026-12-06

Method: ~55 web fetches/searches plus `gh api`. 403s (stopped, not retried): ndbc.noaa.gov, volcano.si.edu, nhc.noaa.gov/gis, earthdata.nasa.gov, ospo.noaa.gov HMS, bom.gov.au, ventusky.com, volcanoes.usgs.gov HANS API. Reddit blocked. argosatlas.com not browsed.
Argos layers: NO third-party review found (search "Argos Atlas map layers weather earthquakes review" returned nothing about Argos). So the "Argos has it" column is UNKNOWN for every row. Earlier repo note (2026-11-24-gev-vs-argos-round-a.md) says Argos adds geopolitics/finance/VIP/risk zones, i.e. no sign of an earth/ocean focus: UNVERIFIED for PART 2 rows.

## A. Competitors and their PART-2 layers (original publisher)
| Product | Layers we lack | Original publishers | Evidence |
|---|---|---|---|
| earth.nullschool.net (cambecc/earth, 6,636 stars, last push 2022-10-01, MIT: gh api) | ocean currents, SST + anomaly, waves, coral bleaching, aerosols/chemistry, UV | OSCAR v2 / CMEMS; NOAA OISST, OSTIA; WAVEWATCH III; NOAA Coral Reef Watch; NASA GEOS-5, CAMS; NOAA CPC UV | https://earth.nullschool.net/about.html |
| Zoom Earth | precipitation, temperature, pressure forecasts; fire incidents; storm tracks (we have some) | ICON, GFS; NIFC, CIFFC, EFFIS, GDACS, FIRMS; NHC, JTWC, IBTrACS | https://zoom.earth/ |
| Windy | page text not readable (JS) | UNVERIFIED | https://www.windy.com/ |
| Ventusky | 403 | UNVERIFIED | - |
| GitHub wind-layer libs | mapbox/webgl-wind 1,114 stars (ISC, push 2026-08-06); sakitam-fdd/wind-layer 713 stars (push 2026-12-05) | rendering only | gh api |

## B. New sources ranked by user value (keyless + licence clear first)
| # | Layer | Source / feed | Live? rate | Coverage seen | Key | Licence (quote/URL) | Commercial |
|---|---|---|---|---|---|---|---|
| 1 | Official weather warnings USA | api.weather.gov /alerts/active, GeoJSON | live | USA | none; User-Agent required | "public domain, unless specifically noted otherwise" https://www.weather.gov/disclaimer ; API doc https://www.weather.gov/documentation/services-web-api | yes |
| 2 | Global multi-hazard alerts (quake, cyclone, flood, volcano, drought, fire) | GDACS RSS/KML/CAP: gdacs.org/xml/rss.xml, xml/gdacs.kml, xml/gdacs_cap.xml | live | world | none | EC legal notice linked from https://www.gdacs.org/ ; termofuse page 404 | UNKNOWN |
| 3 | Tsunami warnings | NTWC + PTWC Atom and CAP, https://www.tsunami.gov/ | live | Pacific/Atlantic | none | NWS public domain (row 1) | yes |
| 4 | Forecast wind/temp/rain/waves/cyclone tracks (world) | ECMWF open data IFS + AIFS, 4 runs/day, 0.25 deg (0.1 deg from 2026-10-20), 15 days | 6-hourly | world | none | "CC-BY-4.0 ... and the ECMWF Terms of Use" https://www.ecmwf.int/en/forecasts/datasets/open-data | yes, attribution |
| 5 | Sea temperature, currents, waves, sea ice (model) | Copernicus Marine (CMEMS) | daily | world ocean | free account | "for any purpose", credit "clearly visible" https://marine.copernicus.eu/user-corner/service-commitments-and-licence | yes |
| 6 | Avalanche danger USA | api.avalanche.org/v2/public/products/map-layer GeoJSON (danger, danger_level, link) | daily | 15+ US centres seen (truncated) | none | not stated: UNKNOWN | UNKNOWN |
| 7 | Coral bleaching alerts | NOAA Coral Reef Watch 5km v3.1, NetCDF/PNG, ERDDAP | daily | world reefs | none | NOAA: assume public domain UNVERIFIED | likely |
| 8 | River levels + flood warnings England | EA flood-monitoring API, "several thousand" stations, ~15 min | live | England | none | OGL v3, https://environment.data.gov.uk/flood-monitoring/doc/reference | yes |
| 9 | River levels Germany | PEGELONLINE REST | live | federal waterways | not stated | "DL-DE->Zero-2.0" https://www.pegelonline.wsv.de/webservice/ueberblick | yes |
| 10 | River levels France | Hub'Eau hydrometrie, ~5,000 stations | live | France | none in examples | not stated (CGU not read): UNKNOWN | UNKNOWN |
| 11 | Tides / water levels / currents USA | NOAA CO-OPS API (6-min levels, predictions, currents, met) | live | US coasts | none; throttled | no terms on page; NOAA PD assumed UNVERIFIED | likely |
| 12 | River gauges USA | USGS Instantaneous Values; old service SHUTS 2027-02-22, use api.waterdata.usgs.gov | live | USA | not stated | UNVERIFIED | likely |
| 13 | Global sea-level gauges | IOC Sea Level Monitoring (VLIZ), 1-min values every 5 min, 183 providers | live | world | UNKNOWN | disclaimer not read | UNKNOWN |
| 14 | Canada weather alerts + data | ECCC MSC open data | live | Canada | none | "including for commercial purposes"; alerts must not be altered https://eccc-msc.github.io/open-data/licence/readme_en/ | yes |
| 15 | Germany weather/warnings/radar | DWD opendata | live | Germany | none | HVD "CC BY 4.0" https://www.dwd.de/EN/service/legal_notice/legal_notice_node.html | yes |
| 16 | Landslide nowcast + catalogue | NASA LHASA fcast/nrt on portal.nccs.nasa.gov; Global Landslide Catalog | NRT, rate not stated | world | none | NASA policy page 403: UNVERIFIED | likely |
| 17 | US volcano alert levels | USGS VHP (3 elevated seen: Kilauea yellow, Great Sitkin orange, Ahyi yellow) https://www.usgs.gov/programs/VHP/volcano-updates | live | US | API 403 | USGS PD assumed UNVERIFIED | likely |
| 18 | US drought | US Drought Monitor KMZ/SHP/GeoJSON/WMS https://droughtmonitor.unl.edu/DmData/GISData.aspx | weekly (not stated on page) | USA | none | "cite NDMC, USDA, NOAA"; permission page not read | UNKNOWN |
| 19 | US snow depth/SWE | NOAA NOHRSC, 1 km, daily snow cover; model run seen 2026-12-06 https://www.nohrsc.noaa.gov/ | daily | USA | none | NOAA PD assumed UNVERIFIED | likely |
| 20 | World severe-weather CAP map | WMO SWIC (run by HK Observatory) https://severeweather.wmo.int/ | live | many members | feed URLs not listed | disclaimer not read | UNKNOWN |
| 21 | Sea ice extent | NSIDC Sea Ice Index v3 retired; v4 at /data/G02135; "Basic" service, may not update https://nsidc.org/data/g02135/versions/3 | daily | poles | Earthdata login | cite as condition of use | likely |
| 22 | Glacier outlines (static) | GLIMS via NSIDC-0272 https://www.glims.org/ | static | world | - | not stated | UNKNOWN |
| 23 | Ocean floats | Argo GDAC (NetCDF, ERDDAP) https://argo.ucsd.edu/data/ | daily | world ocean | none | "please cite the Argo DOI" | likely |
| 24 | Japan warnings | JMA disaster XML (PULL, no registration) https://www.data.jma.go.jp/developer/index.html | live | Japan | none | terms PDF not read | UNKNOWN |
| 25 | Felt earthquake reports | EMSC LastQuake https://www.emsc-csem.org/ | live | world | - | no terms seen | UNKNOWN |
| 26 | Satellite-derived SST/snow/smoke/NDVI/soil moisture tiles | NASA GIBS WMTS (catalog failed to load) https://nasa-gibs.github.io/gibs-api-docs/available-visualizations/ | daily | world | not stated | NASA policy 403 | likely |

NOT usable / OFF:
- Open-Meteo: data CC BY 4.0 but "The free API is for non-commercial use" https://open-meteo.com/en/pricing -> paid plan needed (prices not listed).
- Google Pollen API: 65+ countries, heatmap tiles https://developers.google.com/maps/documentation/pollen/overview ; billing not stated on page, Google Maps Platform normally paid (UNVERIFIED) -> OFF until checked.
- WAQI: we already show air quality; "data are unvalidated" https://www.waqi.info/ ; no change.
- Global Forest Watch / Global Nature Watch: "each dataset carries its own license" https://globalnaturewatch.org/terms/ -> check GLAD/RADD metadata before use.
- MeteoAlarm (Europe warnings): has a "Redistribution Hub" and T&C; terms text not reached in 400k-char page -> UNKNOWN, check terms page directly.
- GloFAS (global floods): moved to global-flood.emergency.copernicus.eu; data page content empty -> UNKNOWN.
- CAMS dust/smoke forecasts: ADS licence not on page https://atmosphere.copernicus.eu/data -> UNKNOWN.

## C. Where Argos is better than us now
None found: no third-party Argos layer info exists. UNKNOWN.

## D. New evidence on blocked rows
None in PART 2 (DGT, Alaska, OpenSky, TeleGeography are not PART 2 rows).

## E. Not checked / failed
Pollen in Europe (EAN), UV live tiles (CPC page dated 2007), deforestation alert licences, soil moisture (SMAP), dust (NOAA/NASA), NDBC buoys (403), Smithsonian GVP weekly reports (403), NHC surge/probabilities (403), BoM (403), China/India/Brazil warnings, Copernicus EFAS, heat/cold alert sources outside US/CA/DE, Windy and Ventusky layer lists (JS / 403), Argos itself (rule). Completeness critic round not repeated: budget.

## GAP CHECK
1. Whether Argos already shows any row (biggest effect on "unique"). Check: owner opens Argos once, or a dated third-party video.
2. GDACS commercial terms (term-of-use URL 404). Check: EC legal notice copyright section; email not allowed, so read only.
3. MeteoAlarm terms (biggest Europe warnings source). Check: open its Terms and Conditions page in a browser.
4. Whether our GEV globe can render gridded fields (ECMWF GRIB, CMEMS NetCDF) or only points/GeoJSON; decides effort for rows 4, 5, 26. Check: gev/src layer code.
5. Assumption most likely wrong: "keyless = easiest". Gridded forecast layers need a processing job (GRIB->tiles) and CI minutes; point feeds (alerts, gauges, avalanche) are the cheap wins.
