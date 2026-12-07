# Gap hunt v3, PART 5 (infrastructure/built, world): Claude answer, 2026-12-06

Packet: `2026-12-06-master-gap-hunt-v3.md`. About 40 web fetches and searches, not the 60+ that were asked for, so treat this as a first pass. I did not open argosatlas.com. I stopped on every 403 (poweroutage.us, app.electricitymaps.com, energy.usgs.gov, mrdata.usgs.gov, earthdata.nasa.gov, radar.cloudflare.com, globalrenewableswatch.org). "SEEN" means I opened the page. "SEARCH" means the claim comes only from a search-engine summary, so it is UNVERIFIED until someone opens the page.

## A. Competitors and their layers (infrastructure)
| Product | Infrastructure layers | Original publisher | Evidence |
|---|---|---|---|
| Argos Atlas | UNKNOWN. A third-party review search found nothing about its infrastructure layers | n/a | SEARCH: no review hits |
| godseyeview.ai (upstream) | Cables, Military (13 layers named; the page claims 20) | Cables source not stated | SEEN https://godseyeview.ai/ |
| Open Infrastructure Map | Power, telecoms, oil/gas, water (all from OSM) | OpenStreetMap, ODbL | SEEN https://openinframap.org/about |
| Electricity Maps | Live carbon and energy mix by zone | Grid operators (ENTSO-E, EIA and others) | SEARCH: the free API is "non-commercial only"; historical CSVs are ODbL |
| Cloudflare Radar | Internet outages and traffic | Cloudflare | SEEN https://developers.cloudflare.com/radar/ ("CC BY-NC 4.0") |
| IODA (Georgia Tech) | Internet outages by country, region and network | IODA | Page opened, but no terms visible |
| World Bank Global Infrastructure Map | 55 layers, including power and nightlights | Several sources | SEARCH only |

## B. New sources ranked by user value (licence-OK first)
| # | Layer | Source / feed | Live? | Coverage seen | Key | Licence (quote + URL) | Commercial | Argos shows? |
|---|---|---|---|---|---|---|---|---|
| 1 | Power plants (all fuels, incl. nuclear, wind, solar, coal) | GEM Global Integrated Power Tracker | Static, Sep 2026 release | "180,000+ power facilities" (SEEN) | Download form, gating UNKNOWN | SEARCH: CC BY 4.0 "unless otherwise noted"; the tracker page itself shows only "All Rights Reserved" footer. UNVERIFIED, open the download sheet's licence tab | Likely yes (CC BY), plus a commercial-exemption route exists | Unknown |
| 2 | Power plants (fallback) | WRI Global Power Plant Database v1.3.0 | Static; "not currently maintained" since early 2022 | ~30,000 plants, 164 countries (SEEN wri.org) | None | "CC BY 4.0" (SEEN github.com/wri/global-power-plant-database) | Yes | Unknown |
| 3 | Grid lines, substations, pipelines, telecom masts | OpenStreetMap via Overpass/planet (Open Infrastructure Map style) | Daily | World | None | ODbL (SEEN openinframap.org/about) | Yes, with share-alike on the database | Unknown |
| 4 | Satellite imagery, daily, global (true colour, night lights, fires, snow) | NASA GIBS WMTS | Daily, near-real-time | World | None mentioned; "public standards-compliant web services" (SEEN) | "NASA promotes full and open sharing of data", acknowledgement requested (SEEN nasa-gibs.github.io/gibs-api-docs) | Yes | Unknown. Strongest "beats Argos" candidate |
| 5 | Airports (every runway and heliport) | OurAirports | Updated nightly | airports.csv 12.8 MB (count not stated) | None | "released to the Public Domain" (SEEN ourairports.com/data) | Yes | Unknown |
| 6 | 3D buildings worldwide | Overture Maps buildings | Monthly releases (UNVERIFIED) | World | None | Buildings theme "ODbL"; some sources CC BY 4.0 (SEEN docs.overturemaps.org/attribution) | Yes | Unknown |
| 7 | Building footprints | Microsoft GlobalMLBuildingFootprints | Static, 2014-2024 imagery | ~1.4B buildings (SEEN; the FAQ says 999M) | None | "CDLA Permissive 2.0" (SEEN github) | Yes | Unknown |
| 8 | Wind turbines (US) | USGS/LBNL US Wind Turbine Database | Quarterly | 77,839 turbines, Sep 2026 edition (SEARCH, LBNL memo) | None | "public domain" (SEARCH; energy.usgs.gov returned 403) | Yes | Unknown |
| 9 | Energy mix per country (yearly and monthly) | Ember API | Monthly | 200+ geographies yearly, 88 monthly (SEEN) | Free key, email signup | "CC-BY-4.0" (SEEN ember-energy.org/data) | Yes | Unknown |
| 10 | US hourly grid demand and generation; nuclear outages (daily) | EIA Open Data API | Hourly / daily | US balancing areas | Free key (register.php) | "public domain", cite EIA (SEEN eia.gov/about/copyrights_reuse.php) | Yes | Unknown |
| 11 | Europe live generation and load | ENTSO-E Transparency | Hourly | EU TSOs | Token (UNVERIFIED) | Reuse terms not found on the pages I opened, so UNKNOWN | Unknown | Unknown |
| 12 | US bridges and their condition | FHWA National Bridge Inventory (InfoBridge) | Yearly, 2025 submittal | 624,193 bridges (SEEN) | None; export limit per download | Has a T&C link, not read. US government data is likely public domain, but UNVERIFIED | Likely | Unknown |
| 13 | Mines (polygons) | Maus et al. global mining dataset (PANGAEA) | Static | 44,929 polygons, 101,583 km² (SEEN) | None | "CC-BY-SA-4.0" (SEEN doi.pangaea.de/10.1594/PANGAEA.942325) | Yes, share-alike | Unknown |
| 14 | Cell towers | OpenCelliD | Daily changes | "55M+" cells (SEEN) | Free account and token | "CC BY-SA 4.0, including API results" (SEEN docs.opencellid.org/docs/attribution) | Yes, share-alike | Unknown |
| 15 | Ports | NGA World Port Index | Static | UNVERIFIED (msi.nga.mil returned 503) | None | US government, likely public domain, UNVERIFIED | Likely | Unknown |
| 16 | Internet outages | IODA | Live | World | UNKNOWN | API code is academic-only per the copyright notices (SEEN github.com/InetIntel/ioda-api); data terms not found | UNKNOWN, keep OFF | Unknown |

### OFF (licence blocks commercial use)
| Layer | Source | Why OFF | URL |
|---|---|---|---|
| Internet outages and traffic | Cloudflare Radar | "CC BY-NC 4.0" | SEEN developers.cloudflare.com/radar |
| Live grid carbon/mix | Electricity Maps free API | "non-commercial" (SEARCH); historical CSVs are ODbL and usable | SEARCH electricitymaps.com/get-our-data |
| Mobile/fixed internet speed | Ookla Open Data | "CC BY-NC-SA 4.0" | SEEN github.com/teamookla/ookla-open-data |
| Sentinel-2 cloudless mosaic | EOX | Commercial use needs the "EOX Commercial Attribution-RestrictedUse" licence | SEEN cloudless.eox.at/documentation/license |
| US power outages | poweroutage.us | Site returned 403. SEARCH snippet says API terms are personal/noncommercial | not opened |
| Methane plumes | GEM / Carbon Mapper | "NonCommercial-ShareAlike" (SEARCH) | not opened |
| Undersea cables | TeleGeography | Blocked by project rule | n/a |

## C. Rows where Argos is better than us now
UNKNOWN. I could not see Argos's infrastructure layers without browsing its site, and no third-party review turned up.

## D. New evidence on blocked rows
None for DGT, Alaska or OpenSky. TeleGeography: godseyeview.ai upstream has a "Cables" layer (SEEN). Check that our GEV fork ships it OFF.

## E. Not checked and why
Refineries, LNG terminals and pipelines from the GEM sub-trackers (licence page 404). Hydro/solar from Global Renewables Watch (403). PRIS reactor list (the page rendered empty). Water and desalination plants, construction-permit feeds, and satellite change detection (Global Forest Watch, Dynamic World) are left for PART 2. Data centers and dams are already shipped. FCC broadband and national grid operators other than ENTSO-E and EIA were not checked. The fetch count was below 60.

## GAP CHECK
1. GEM's licence is the biggest swing factor, because it would be our main power-plant source: open the actual download file's licence tab (globalenergymonitor.org/.../download-data/).
2. Does our GEV fork already ship a Cables layer, and from which source? Check `gev/src` for "cable". TeleGeography must stay unreachable.
3. Overture/OSM ODbL share-alike: decide whether we publish a derived database. Showing tiles counts as a Produced Work, which is fine.
4. GIBS tile request volume and politeness limits were not checked.
5. The assumption most likely wrong: that Argos lacks these layers. Nobody has verified that.
