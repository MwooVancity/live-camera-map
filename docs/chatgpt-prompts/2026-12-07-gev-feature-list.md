# GEV feature list: have / missing / not allowed (2026-12-07)

Goal (owner): port all of God's Eye View (GEV) into God's Atlas. This lists every GEV feature or layer (near-duplicates grouped) and checks three things: is it on our own pages, is it allowed, and what to do next.

Sources read: graphify-out/.graphify_chunk_04, 13-18, 19, 20, 21, 22 (the GEV knowledge graph made from gev/*.md); data/source-permissions.json (340 rows, shown as `perm:<id>`); data/gap-candidates.json (`gap:<id>`); site/src/lib/layers.mjs, layer-pages.mjs, layer-registry.mjs; site/src/pages/**.

Key:
- GEV evidence: `CS` = gev/CURRENT-STATE.md, `CL` = gev/CHANGELOG.md, `RM` = gev/README.md, `CB` = gev/CODE-BOUNDARIES.md, with line.
- On our pages: `yes: <path>` = our own Astro page shows it; `home card` = a card on / that links into /map/ only (no page of our own); `only /map/` = only inside the vendored GEV globe; `no` = not reachable for visitors.
- Allowed: licence from perm row. `owner-approved` = row says "owner approval 2026-11-24 ... licence was unclear in the doc". GEV's own code is MIT (RM L19), so UI/code features are allowed as code; the name/logo is not.
- UNKNOWN = no row or no quote found. Not guessed.

## A. Not on our own pages, and allowed (build candidates)

| Feature | GEV evidence | On our pages? | Allowed? | Next step |
|---|---|---|---|---|
| News events (GDELT Conflicts, 24 h hotspots) | CS L8979-8986; RM L450 | home card only (layer-registry.mjs L28 'news-gdelt'); gap:news-gdelt built, onSite undefined | yes: perm:gdelt-project-doc-2-0 quotes "unlimited and unrestricted use for any academic, commercial..." | Own page /layers/news/ with "reported mentions" wording (gap note) |
| Recent Imagery (HLS Sentinel-2/Landsat, VIIRS, swipe compare) | CS L9025-9040; CL L1599 | home card only (aerial-imagery); gap:nasa-gibs candidate | yes: perm:nasa-gibs-wmts-tiles-worldview-snapshots-and-nasa- "doc names a permissive licence" | gap note calls it "strongest beats-Argos candidate": build page with before/after |
| Bike Share (GBFS stations, many cities) | CS L3966-3980, L6565; CL L2825 | no (globe/index.astro L30: some operators only) ; gap:bikeshare candidate | partly: perm:ambici-nextbike-gbfs allowed_per_doc; perm:gbfs-lyft-bcycle-social-bicycles-pbsc owner-approved | Pick per-city feeds with rows; page /layers/bike-share/ |
| Transit vehicles (GTFS-RT, 50-53 feeds) | CS L7148-7296, L6563; CL L1912 | no (only Finland trains); gap:transit candidate | per feed: e.g. perm:metro-transit-metropolitan-council owner-approved; others UNKNOWN until each row checked | gap says "pick licensed feeds only" |
| Rail beyond Finland (30 feeds) | CS L7414-7671, L6564 | partly: yes /layers/trains/ (Finland only) | per feed: perm:mbta-rail, perm:septa-regional-rail owner-approved; CS L7450-7478 says 5 feeds unlicensed = NO for those | Add licensed feeds to trains page |
| Wildlife: Acartia Salish Sea whales | CS L6581; CS chunk13 "Acartia" | no (globe/index.astro L33 "except Salish Sea whales" only on /map/) | yes: perm:acartia-acartia-io-api-v1-sightings-current "doc names a permissive licence" | Small page or section on sea-and-outdoors |
| Fire Perimeters (NIFC WFIGS + InciWeb) | CS L6577; CL L1757 | no; gap:fire-perimeters candidate | yes: perm:nifc-wfigs-wildland-fire-interagency-geospatial-se permissive; gap note: "no licence text on the item" | Confirm US-federal page quote, then add to /layers/hazards/ |
| Air quality stations (OpenAQ, US AQI) on globe | CS L10261-10310, L6557 | partly: yes /layers/air-quality/ (5 cities table, layers: [] in layer-pages.mjs L18) | owner-approved: perm:openaq-api-openaq-org-v3; gap says "per-provider licences apply" | Add globe layer; keep per-network credit |
| Air quality model field (CAMS) | CS L10411 | no; gap:cams-dust-smoke candidate | UNKNOWN (no perm row found for CAMS) | Find Copernicus licence row first |
| Satellite passes (next_satellite_pass, visible passes) | CL L1935; CS L4255-4277 | no; gap:visible-passes candidate | owner-approved: perm:celestrak | "Next ISS pass over you" on /layers/space/ |
| Launch landings / mission replay | CS L6073, L9743 | partly: yes /layers/space/ (launch list); replay only /map/ | owner-approved: perm:the-space-devs-launch-library-2-v2-3 | gap:ll2-landings candidate |
| ISS live telemetry | CS L2384 | no; gap:iss-telemetry candidate | perm:nasa-isslive-telemetry-push-lightstreamer "permissive"; GEV has it off by default (CS L2384) | Low priority |
| Wind extra fields (temperature, pressure, ECMWF) | CL L1742, L2033 | partly: yes /layers/weather/ (wind) | yes: perm:ecmwf-ifs-wind-data, perm:noaa-gfs-wind permissive | gap:ecmwf-fields candidate |
| NWS alerts / GDACS / tides / EONET / volcanoes / JRC water / geology / power plants / bridges / EPA / EPC / topo / aerial sets (Data Library) | CS chunk13 "Library seeds", "Aerial imagery set (60 entries)" | home card only (layer-registry.mjs L23-39); NWS alerts also in /layers/weather/ table | yes per row (gap rows "enabled in source-permissions"); GDACS owner-approved but gap note "names no reuse licence" | gap notes: "needs home card/page decision (6b)"; pick the 3 with most search value |
| Shipwreck / sea marks / ski / street-level photos | CS L6575, L6579 | yes /layers/sea-and-outdoors/ | yes | done (listed for completeness, see C) |
| Directions (OSRM, turn list) | CS L7044-7147; CL L2370 | no own page (roads/[road].astro mentions directions: link out); gap:directions candidate | yes: perm:osrm-on-the-fossgis-routing-servers permissive; gap: "fair-use servers; public site load risk" | Keep inside /map/; no page |
| Place search (Photon, coordinates) | CS L8724-8825; CL L2580 | no (our pages have own search) | yes: perm:photon-komoot permissive | Nothing: our search covers it |
| Shared observed weather history / world timeline (Play/Live) | CS L2748-2825, L10136; CL L1701 | only /map/ | yes (MIT code) | Layer history JSON snapshots plan (CLAUDE.md) |
| Import own GeoJSON/KML/GPX | CS L9012; CL L1275 | only /map/ | yes (MIT code) | Mention on /globe/ |
| Draw tool / whiteboard | CS L8956; CL L2053 | only /map/ | yes (MIT code) | none |
| Share links (camera/layers in URL) | CS L4561, L6988, L9323 | yes: our layer links use tokens (layers.mjs `token`) | yes (MIT) | done |
| Visual styles CRT/NVG/FLIR, scope, detection overlay, HUD, Sonar | CS L5398, L4832, L9098 | only /map/ | yes (MIT code) | none (not a page) |
| Cockpit views (aircraft, ship, orbital) | CS L2544, L2944, L3024-3243 | only /map/ | yes (MIT code) | none |
| 3D fleet models, sprites, ISS/Tiangong models | CS L9049-9061, L2240-2408 | only /map/ | perm:project-model-public-models-tiangong-glb permissive; others UNKNOWN | none |
| Starry sky (Yale BSC) | CS L3623-3641; CL L468 | only /map/ | yes: perm:yale-bright-star-catalogue permissive | none |
| Phone layout, keyboard a11y, installable web app | CS L3879-3925, L4115; CL L2485 | only /map/ | yes (MIT code) | none |
| Data credits panel / stale-never-live rules / feed health chips | CS L5662, L6596, L7995 | only /map/ (our /status/ and /sources/ pages do our own version) | yes (MIT code) | none |
| Map Source switcher: Esri, OSM, Bing | CS L8878-8884 | only /map/ | Esri owner-approved (perm:esri-world-imagery-arcgis-online-tile-service); Bing UNKNOWN (no row) | none |
| Mapped military installations | CS L4614-4658, L10225 | yes /layers/infrastructure/ | yes: perm:openstreetmap permissive | done |

## B. Not allowed (NO), or UNKNOWN licence

| Feature | GEV evidence | On our pages? | Allowed? | Next step |
|---|---|---|---|---|
| Civil flights via OpenSky | CS L2632, L6552; RM L443 | no (we use adsb.lol: layers.mjs L17) | NO: perm:opensky-network "Commercial or for-profit entities: Any use by a for-profit or commercial entity" needs written agreement; CLAUDE.md "OpenSky OFF until written yes" | Wait for written yes |
| Submarine cables (TeleGeography) | CS L10021; chunk04 "TeleGeography bundled but NonCommercial" | no (layer-pages.mjs L13 says not shown) | NO: perm:telegeography mustNotShip "never ships ... CC BY-NC-SA"; CLAUDE.md | Never |
| S2 GhostMaps | CS L8989-8994, L6574 | no | NO: perm:s2-underground-ghostmaps "BY-NC-SA 4.0" | Never unless relicensed |
| Liveuamap news | CS L8986 | no | NO: perm:liveuamap "Paid product ... Total Licenses at a Price" | Buy once revenue starts |
| World News API (local news) | CS L8986 | no | NO: perm:world-news-api "Prices in US dollars per month" | Buy once revenue starts |
| Cockpit Regional News (Google News RSS) | CS L9274 | no | NO: perm:google-news-rss "personal use" | Use GDELT instead |
| Wildlife: iNaturalist | CS L6581 | no | NO: perm:inaturalist-api "non-commercial by default"; gap: "must filter to CC0/CC BY" | Filtered build only |
| GBIF occurrence density | gap:gbif-occurrences | no | NO: perm:biodiversity-records-gbif "comply with ... licence selected by each Data Publisher" | Filter license=CC0/CC BY |
| Street Traffic congestion (TomTom flow) | CS L9517-9532, L8262 | no | NO: perm:tomtom-traffic-api "Paid product (billing account required)" | Buy once revenue starts; sim vehicles never (gap:traffic-sim "not real data") |
| Google Street View fallback / Street Level Google | CS L2134, L6636; CL L1182 | no | NO: perm:google-street-view-maps-javascript-api "Paid product" | Buy later |
| Google Photorealistic 3D tiles | CS L4340-4355 | no | NO: perm:google-map-tiles-api-photorealistic-3d-tiles "Paid product" | Buy later |
| Inspector weather (Open-Meteo) | CS chunk13 "Inspector ... Open-Meteo" | no | NO: perm:open-meteo "only use the free API services for non-commercial purposes" | Use NOAA/ECMWF instead |
| IMF PortWatch chokepoints/disruptions | CS chunk13 "Library seeds ... PortWatch" | no | NO: perm:maritime-chokepoints-imf-portwatch "email copyright@imf.org to request permission" | Permission email |
| CCTV packs: FL511, NYC DOT, Houston TranStar | CL L789, L957; CS L3447, L3531 | no | NO: perm:fl511-florida-dot "not available for re-sale or re-use without ... consent"; perm:nyc-dot "must sign a data-sharing agreement"; perm:houston-transtar "framing or linking ... prohibited" | Permission emails |
| Nepal flood scene (Vantor imagery) | CS L1881-1913; CL L1903 | no | NO: perm:bhote-koshi-event-pack mustNotShip "CC BY-NC 4.0" | Never |
| Live AIS vessels (AISStream, world) | CS L2587, L8401; RM L447 | partly: yes /layers/ships/ (Finland via perm:digitraffic-marine-ais CC BY 4.0) | owner-approved perm:aisstream-io, but gap:vessels "needs existing key" + server | Key/server is owner item |
| Military flights (adsb.lol /v2/mil) | CS L2610, L6553 | no (flights page: "Military aircraft are left out") | perm:adsb-lol permissive; gap:military-flights "500/day keyless cannot cover server polling" | Blocked by quota, not licence |
| Mapped ALPR cameras (OSM/DeFlock) | CS L2041-2118, L10210; RM L454 | no | UNKNOWN: no perm row found for ALPR/DeFlock (openstreetmap row covers OSM, ODbL); gap:alpr "sensitive" | Add perm row, then decide |
| GNSS Integrity (jamming-style hex map) | CS L6573; CL L1284 | no | perm:adsb-lol permissive; gap:gnss-integrity "sensitive; anomalies != jamming" | Wording decision |
| Voice agent / typed chat (OpenAI, Gemini) | CS L8419-8472; RM L372 | no (globe/index.astro L34 "Needs your own keys") | UNKNOWN: no perm row for OpenAI/Gemini; costs money per use | Not for public site |
| MCP server / embed mode | CS chunk13; CL L1408-1417 | no | yes (MIT code) but local-only tool | Not for public site |
| Local ADS-B / RTL-SDR (WebUSB) | CS L9868-9916; CL L1645 | no | yes (MIT; visitor's own radio); gap:local-adsb "only for visitors with their own SDR" | Not worth a page |
| Overpass map features / Nominatim geocoding | CS L1879, L8765-8825 | no | UNKNOWN: no perm row for Nominatim or Overpass found | gap:osm-places "needs our own Overpass" |
| ISS live video (NASA YouTube) | CS L2310 | no | gap:iss-live-video "editorial use OK, commercial limited" = UNKNOWN for us | Leave |
| Bundled Giroc/Webcam Romania, Lithuania packs | CS L3421, L3486 | home card (Lithuania library-cameras) | perm rows owner-approved, but CS L3421 says Giroc "no reuse licence"; gap:webcam-romania-giroc off | Keep Giroc off |
| Shinjuku CCTV pack, CCTV ground heights | perm rows | no | OFF in perm (allowed_per_owner but enabled false) | Leave |

## C. Already on our own pages

| Feature | GEV evidence | Our page | Allowed? |
|---|---|---|---|
| CCTV cameras (~23 packs: Caltrans, WSDOT, TfL, DriveBC, TxDOT, Fintraffic, NSW, Vegvesen, Taiwan, HK, Quebec, Toronto, Calgary, King Co., DelDOT, Tallinn, Austin...) | CS L6561, L8028-8155; CL L2172-2188 | yes /cameras/** (gap rows built, onSite=true) | yes per perm row (mix of allowed_per_doc and owner-approved) |
| Earthquakes (USGS) + felt reports | CS L2475-2511 | yes /layers/hazards/ | yes perm:usgs |
| Active fires (NASA FIRMS) | CS L4513-4612 | yes /layers/hazards/ | yes perm:nasa-firms-active-fires |
| Wind, rain radar, satellite clouds, lightning | CS L10127-10131, L6572 | yes /layers/weather/ | yes (NOAA perm rows) |
| Cyclones (NHC/CPHC/JTWC) | CL L1730; CS chunk13 | yes /layers/cyclones/ | yes perm:noaa-nhc-cphc; JTWC owner-approved |
| Satellites + launches | CS L8018-8027, L8157 | yes /layers/space/ | celestrak, LL2 owner-approved |
| Radio (Radio Browser) | CS L9818 | yes /layers/radio/ | owner-approved perm:radio-browser |
| Flights (adsb.lol) | CS L9146 | yes /layers/flights/ | yes perm:adsb-lol |
| Restricted airspace (FAA SUA) | CS L6578 | yes /layers/airspace/ | yes perm:faa-special-use-airspace |
| Data centers, dams, military sites | CS L6567, L10225 | yes /layers/infrastructure/ | yes perm:openstreetmap |
| Shipwrecks, sea marks, ski pistes, street-level coverage | CS L6575, L6579, L6636 | yes /layers/sea-and-outdoors/ | yes (EMODnet, Wikidata, OpenSeaMap, OpenSnowMap, Mapillary rows) |
| Finland trains / ships | CS L7414; RM L447 | yes /layers/trains/, /layers/ships/ | yes (Digitraffic CC BY 4.0) |
| Air quality (5 cities) | CS L6557 | yes /layers/air-quality/ | owner-approved perm:openaq |

## Counts (rows above, grouped)

| Bucket | Rows |
|---|---|
| A. Missing from our pages and allowed: 29 rows, of which 3 are actually done (shipwrecks, share links, military sites), 1 is UNKNOWN (CAMS), 5 are partial, 10 are UI/code features that only make sense inside /map/ | 29 (25 real gaps) |
| B. NO (licence/paid/never-ship) | 16 |
| B. UNKNOWN licence or blocked by key/quota/sensitivity | 9 |
| C. Already on our own pages | 13 |
| Total | 67 |

## Top 10 missing-and-allowed (worth a page or section)

1. News events (GDELT) - own page.
2. Recent Imagery (NASA GIBS/HLS before/after).
3. Bike share (licensed GBFS cities only).
4. Transit vehicles (licensed GTFS-RT feeds only).
5. Rail beyond Finland (licensed feeds only).
6. Fire perimeters (after federal licence quote).
7. Satellite passes over you (CelesTrak).
8. Data Library layers to real pages (NWS alerts, tides, volcanoes, EONET; GDACS needs licence fix).
9. Acartia whale sightings.
10. Air quality as a globe layer (OpenAQ, per-network credit).

## Not checked

- Did not re-read every GEV CCTV pack row against perm one by one; per-pack status taken from gap-candidates.json.
- "Allowed" for owner-approved rows rests on the 2026-11-24 blanket approval, not a quoted licence.
- No live page was opened; "on our pages" comes from source files only.
