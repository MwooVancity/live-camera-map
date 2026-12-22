# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)
From c2f42cc0b to 9b80995a5. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.

## Owner (0)
- nothing

## Claude (38)
- Claude: new engine source Amateur Optical Tracking (SeeSat-L) (`www.mmccants.org/tles/classfd.zip`, `www.mmccants.org/tles/inttles.zip`): licence row in data/source-permissions.json, then show it
- Claude: new engine source BA Ecobici (`buenosaires.publicbikesystem.net`, Buenos Aires): licence row in data/source-permissions.json, then show it
- Claude: new engine setting CCTV_ILLINOIS_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_ILLINOIS_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_LUXEMBOURG_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_LUXEMBOURG_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SINGAPORE_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SINGAPORE_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SPAIN_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SPAIN_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_SPAIN_URL: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_USGS_HIVIS_ENABLED: decide value in ops/deploy/docker-compose.yml
- Claude: new engine setting CCTV_USGS_HIVIS_MAX_SOURCES: decide value in ops/deploy/docker-compose.yml
- Claude: new engine source CITA, Administration des ponts et chaussées (Luxembourg): licence row in data/source-permissions.json, then show it
- Claude: new engine source Illinois DOT, Gateway Traveler Information System (Travel Midwest): licence row in data/source-permissions.json, then show it
- Claude: new engine source Land Transport Authority / data.gov.sg (`api.data.gov.sg`, frames `images.data.gov.sg`): licence row in data/source-permissions.json, then show it
- Claude: new engine source U.S. Geological Survey, HIVIS (catalog `api.waterdata.usgs.gov/nims/v0/cameras`, frames `usgs-nims-images.s3.amazonaws.com/720/`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Dirección General de Tráfico (DGT) (catalog `nap.dgt.es`, frames `etraffic.dgt.es/camarasEtraffic/`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Gamma dose rate, Germany (BfS ODL network) (`bfs-gamma-dose-rate`, `www.imis.bfs.de`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Digitale Orthophotos Brandenburg mit Berlin (DOP 20 cm) (`brandenburg-berlin-dop20`, `isk.geobasis-bb.de`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Wildfire burnt areas (Copernicus EFFIS) (`copernicus-effis-burnt-areas`, `maps.effis.emergency.copernicus.eu`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Lightning density, Germany (DWD) (`dwd-lightning-density`, `maps.dwd.de`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Rain radar, Germany (DWD) (`dwd-rain-radar`, `maps.dwd.de`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Weather warnings, Germany (DWD) (`dwd-weather-warnings`, `maps.dwd.de`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Ocean depths and land relief (GEBCO 2026) (`gebco-ocean-depths`, `wms.gebco.net`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Hamburg traffic camera positions (`hamburg-traffic-cameras`, `geodienste.hamburg.de`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Melbourne pedestrian counters (`melbourne-pedestrian-counters`, `data.melbourne.vic.gov.au`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Norway weather warnings (MET Norway) (`met-norway-alerts`, `api.met.no`): licence row in data/source-permissions.json, then show it
- Claude: new engine source US geologic maps, 1:24,000 detail (USGS NGMDB) (`ngmdb-mapview-detail`, `ngmdb.usgs.gov`): licence row in data/source-permissions.json, then show it
- Claude: new engine source US geologic maps, 1:500,000 overview (USGS NGMDB) (`ngmdb-mapview-overview`, `ngmdb.usgs.gov`): licence row in data/source-permissions.json, then show it
- Claude: new engine source US aviation G-AIRMET hazards (NOAA AWC) (`noaa-awc-gairmet`, `aviationweather.gov`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Global aviation SIGMET hazards (NOAA AWC) (`noaa-awc-isigmet`, `aviationweather.gov`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Global airport weather (NOAA METAR) (`noaa-awc-metars`, `aviationweather.gov`): licence row in data/source-permissions.json, then show it
- Claude: new engine source US nautical charts (NOAA) (`noaa-nautical-charts`, `gis.charttools.noaa.gov`): licence row in data/source-permissions.json, then show it
- Claude: new engine source Norway registered dams (NVE) (`nve-norway-dams`, `kart.nve.no`): licence row in data/source-permissions.json, then show it
- Claude: new engine source German waterway gauges, water levels (PEGELONLINE) (`pegelonline-water-levels`, `www.pegelonline.wsv.de`): licence row in data/source-permissions.json, then show it
- Claude: new engine source US severe storm outlook, today (NOAA SPC) (`spc-day1-convective-outlook`, `www.spc.noaa.gov`): licence row in data/source-permissions.json, then show it
- Claude: new engine source South Australia road incidents (Traffic SA) (`traffic-sa-road-events`, `dit-cms-prod.geohub.sa.gov.au`): licence row in data/source-permissions.json, then show it

## Engine change notes (33)
- 1623-spain-cctv: Spain's DGT road cameras join the CCTV mesh: the national DATEX II camera
- 1684-cctv-singapore: Add Singapore traffic cameras from the Land Transport Authority, through
- 1728-library-spc-day1-outlook: Add the NOAA Storm Prediction Center's Day 1 convective outlook to the Data
- 1784-library-germany-seas-earth-observation: Add 15 Data Library entries: German waterway gauges (PEGELONLINE), DWD
- 1924-library-noaa-awc-metars: Add NOAA Aviation Weather Center global airport METAR/SPECI observations
- 1925-library-vegagerdin-road-weather: Add Vegagerðin Iceland road weather stations (`vegagerdin-road-weather`) to
- 1979-fars-fatal-crashes: Add US fatal motor vehicle crashes, 2023 to the Data Library: every fatal
- 2139-pl-ortofotomapa-hd: Add GUGiK’s high-resolution Polish orthophoto (10 cm or finer) to the Data
- 2215-ngmdb-geology: USGS geologic maps come to the Data Library: National Geologic Map units
- 2358-library-unranked-lod: A Data Library dataset without `display.rank` now spreads its markers over a
- 2359-cctv-luxembourg: Add the Luxembourg motorway cameras (CITA, Administration des ponts et chaussées) to the CCTV Mesh: 94 keyless stills on the A1, A3, A4, A6, A7 and A13. The cam
- 2361-noaa-nautical-charts: Data Library: add US nautical charts from NOAA's Chart Display Service, drawn
- 2362-tectonic-plate-boundaries: Data Library: add the boundaries between tectonic plates, from Peter Bird's
- 2364-melbourne-pedestrian-counters: Data Library: add the City of Melbourne's pedestrian counting sensor
- 2365-cctv-illinois: Add the Illinois cameras from IDOT's Gateway Traveler Information System (Travel Midwest) to the CCTV Mesh: up to 500 of about 2,290 keyless stills from the IDO
- 2367-cctv-usgs-hivis: Add the USGS stream and river cameras (HIVIS) to the CCTV Mesh: up to 500 keyless stills from USGS streamgages across 45 states, DC, Puerto Rico and Guam, one s
- 2440-retired-layers-release-memory: Releasing Street Traffic's memory now also empties the shared cache of
- 2452-library-grid-format: Data Library: a `grid` dataset format for fields of values on a regular
- 2453-library-aurora-forecast: Data Library: NOAA SWPC's OVATION aurora forecast, the first `grid` entry.
- 2497-analyst-unknown-filter-values: Say when an analyst count leaves records out because a filtered value is
- 2499-ride-face-place-language: A card's entry button (Enter Cockpit, Orbital view, Bridge view, Cab view)
- 2547-undo-omnibar-ir-idle: Clearing or undoing many annotations, a closed Omnibar, infrared cloud
- 2548-rest-card-previews: A flight or vessel card's route preview stops drawing once it has settled
- 2552-icon-atlas-svg-ground-speed: GPU icon layers spend less time on the main thread. The icon atlas places an
- 2555-news-markers-ground-floor: News report markers stand on the ground floor the app already keeps for
- 2556-cctv-active-still-events: Camera feeds spend less time on the main thread. The active still camera is
- 2557-trim-hidden-tileset: A photoreal tileset hidden for two minutes (another map stack chosen) gives
- 2559-hidden-gizmo-no-pick: With ADJUST on and no camera to adjust, moving the mouse over the map no
- 2560-eye-ground-floor: Dragging the camera well clear of the ground over 3D tiles no longer reads
- 2561-prune-aged-cached-tiles: A long flight over photorealistic 3D tiles no longer grows memory without
- 2565-news-times-full-feed: News: the feed view's `timesFrom` no longer claims the whole window once the
- 2567-library-community-live-endpoints: Data Library: seven live-endpoint entries from community proposals —
- 2578-eye-ground-floor-reland: The ground-floor change of #2560 is back without its frame cost. While
