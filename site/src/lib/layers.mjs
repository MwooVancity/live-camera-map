// Globe layers the homepage may name. Only a layer SEEN drawing its data on the live map goes here (every row opened and looked at 2026-11-30);
// a layer that needs a server or a key we do not run (flights, ships, radar, transit, news, radio) is on /gods-eye-view/ as "not available", never here.
// Beats Argos by: each name opens the globe with that one layer on, no account.
export const SEEN = '2026-11-30';
export const LAYERS = [
  { id: 'earthquakes', token: 'e', name: 'Earthquake map', note: 'USGS, last 24 hours' },
  { id: 'local-firms', token: 'w', name: 'Active fire map', note: 'NASA FIRMS detections; can be hours old' },
  { id: 'wind', token: 'k', name: 'Wind map', note: 'forecast model wind speed' },
  { id: 'air-quality', token: '4', name: 'Air quality, Canada', note: 'AQHI by city', at: [56, -98, 5000000] },
  { id: 'satellites', token: 's', name: 'Satellite tracker', note: 'positions worked out from published orbits' },
  { id: 'rocket-launches', token: 'x', name: 'Rocket launches', note: 'missions with a launch site' },
  { id: 'drone-airspace', token: '8', name: 'Restricted airspace', note: 'United States; not for flight planning', at: [36, -115, 900000] },
  { id: 'military-installations', token: 'i', name: 'Military installations', note: 'as mapped in OpenStreetMap', at: [36, -115, 900000] },
  { id: 'local-datacenters', token: 'd', name: 'Data center map', note: 'OpenStreetMap' },
  { id: 'local-dams', token: 'q', name: 'Dam map', note: 'OpenStreetMap' },
  { id: 'shipwrecks', token: '01', name: 'Shipwreck map', note: 'EMODnet and Wikidata records' },
  { id: 'sea-marks', token: '6', name: 'Sea marks', note: 'OpenSeaMap; not for navigation', at: [51.95, 4.05, 12000] },
  { id: 'ski-pistes', token: '7', name: 'Ski pistes', note: 'OpenSnowMap; opens at Chamonix', at: [45.92, 6.87, 20000] },
  { id: 'street-level', token: '0', name: 'Street-level photo coverage', note: 'Mapillary lines; opens at Amsterdam', at: [52.37, 4.9, 3000] },
];
// same complete hash as map-params.mjs, with one layer instead of the cameras
export const layerHash = ({ token, at: [lat, lon, alt] = [35, -82.5, 23000000] }) => `#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&map=osm&l=${token}&sc=0`;
