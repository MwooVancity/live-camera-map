// The engine layers we walk and compare: engine id, share-link token, start camera, and who provides the data (/sources/).
// Read by /sources/, ops/reports/side-by-side.mjs, ops/reports/layer-walk.mjs, the browser-layers test and ops/harness/hook-truth.mjs (keep id before slug).
export const LAYERS = [
  { id: 'earthquakes', slug: 'earthquakes', token: 'e', name: 'Earthquake map', source: 'U.S. Geological Survey' },
  { id: 'local-firms', slug: 'active-fires', token: 'w', name: 'Active fire map', source: 'NASA FIRMS' },
  { id: 'fire-perimeters', slug: 'wildfire-outlines', token: '2', name: 'US wildfire outlines', source: 'NIFC WFIGS, with incident links from InciWeb', at: [39.5, -110, 4000000] },
  { id: 'wind', slug: 'wind', token: 'k', name: 'Wind map', source: 'NOAA GFS, or ECMWF IFS if you pick it' },
  { id: 'weather-radar', slug: 'rain-radar', token: 'v', name: 'Rain radar, US', source: 'NOAA nowCOAST', at: [38, -97, 6000000] },
  { id: 'weather-satellite', slug: 'satellite-clouds', token: 'o', name: 'Satellite clouds', source: 'NOAA nowCOAST (GOES satellites)', at: [38, -97, 6000000] },
  { id: 'weather-lightning', slug: 'lightning', token: 'l', name: 'Lightning map', source: 'NOAA nowCOAST', at: [25, -85, 9000000] },
  { id: 'weather-cyclones', slug: 'hurricanes', token: 'y', name: 'Hurricane and typhoon tracker', source: 'NOAA NHC and CPHC, and the Joint Typhoon Warning Center' },
  { id: 'flights', slug: 'flights', token: 'f', name: 'Live flight tracker', source: 'OpenSky Network, with adsb.lol' },
  { id: 'ais-live-vessels', slug: 'ships', token: 'a', name: 'Ship tracker', source: 'Open Waters AIS', at: [51, 1.5, 1500000] },
  { id: 'rail', slug: 'trains', token: '02', name: 'Live train map', source: 'the railways’ own open feeds', at: [60.5, 25, 900000] },
  { id: 'transit', slug: 'buses-and-trams', token: 'j', name: 'Live bus and tram map', source: 'the transit agencies’ own open feeds', at: [50.08, 14.43, 25000] },
  { id: 'bikeshare', slug: 'bike-share', token: 'b', name: 'Bike share map', source: 'the bike-share operators’ own open feeds', at: [40.72, -73.99, 15000] },
  { id: 'cctv', slug: 'traffic-cameras', token: 'c', name: 'Traffic cameras', source: 'public camera networks; the Sources page names each one', at: [22.32, 114.17, 60000] },
  { id: 'satellites', slug: 'satellites', token: 's', name: 'Satellite tracker', source: 'CelesTrak' },
  { id: 'rocket-launches', slug: 'rocket-launches', token: 'x', name: 'Rocket launches', source: 'Launch Library 2, The Space Devs' },
  { id: 'wildlife-sightings', slug: 'whales', token: '9', name: 'Whale sightings', source: 'Acartia', at: [48.5, -123.5, 600000] },
  { id: 'shipwrecks', slug: 'shipwrecks', token: '01', name: 'Shipwreck map', source: 'EMODnet and Wikidata' },
  { id: 'sea-marks', slug: 'sea-marks', token: '6', name: 'Sea marks', source: 'OpenSeaMap', at: [51.98, 4.08, 6000] },
  { id: 'ski-pistes', slug: 'ski-pistes', token: '7', name: 'Ski runs', source: 'OpenSnowMap', at: [45.92, 6.87, 20000] },
  { id: 'news', slug: 'news', token: '00', name: 'World news map', source: 'GDELT Project' },
  { id: 'radio', slug: 'radio', token: 'r', name: 'World radio map', source: 'Radio Browser' },
  { id: 'drone-airspace', slug: 'restricted-airspace', token: '8', name: 'Restricted airspace', source: 'Federal Aviation Administration', at: [36, -115, 900000] },
  { id: 'military-installations', slug: 'military-bases', token: 'i', name: 'Military bases', source: 'OpenStreetMap contributors', at: [36, -115, 900000] },
  { id: 'local-datacenters', slug: 'data-centers', token: 'd', name: 'Data center map', source: 'OpenStreetMap contributors' },
  { id: 'local-dams', slug: 'dams', token: 'q', name: 'Dam map', source: 'OpenStreetMap contributors' },
  { id: 'street-level', slug: 'street-photos', token: '0', name: 'Street photos', source: 'Mapillary, KartaView and Panoramax', at: [52.37, 4.9, 3000] },
];
// map= is needed: a link without it makes the engine ask for Google 3D and show "Needs GOOGLE_MAPS_API_KEY" (live, 12-20)
export const layerHash = ({ token, at: [lat, lon, alt] = [35, -82.5, 23000000] }) => `#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&map=esri-imagery&l=${token}&sc=0`;
// Start cameras for layers the list above has none for, or that draw nothing from space. Home page links and side-by-side pictures.
export const PLACES = { military: [36, -115, 900000], 'military-awareness': [36, -115, 900000], 'gnss-integrity': [55, 20, 1500000], 'alpr-cameras': [33.75, -84.39, 8000], traffic: [51.5074, -0.1278, 3000], shipwrecks: [51, 1.5, 500000], 'bhote-koshi-locator': [27.9, 85.95, 40000], 'recent-imagery': [49.28, -123.12, 30000] };
