// Globe layers the homepage may name. Only a layer SEEN drawing its data on the live map goes here (every row opened and looked at 2026-11-30);
// flights seen drawing live 2026-12-06 (plan.md 2c). A layer that needs a server or a key we do not run (ships) is on /globe/ as "not available", never here.
// Beats Argos by: each name opens the globe with that one layer on, no account.
export const SEEN = '2026-11-30';
export const LAYERS = [
  { id: 'earthquakes', page: '/layers/hazards/', words: 'earthquakes earthquake map quakes', token: 'e', name: 'Earthquake map', note: 'USGS, last 24 hours' },
  { id: 'local-firms', page: '/layers/hazards/', words: 'fires wildfires wildfire active fire map', token: 'w', name: 'Active fire map', note: 'NASA FIRMS detections; can be hours old' },
  { id: 'wind', page: '/layers/weather/', words: 'wind map weather winds', token: 'k', name: 'Wind map', note: 'forecast model wind speed' },
  { id: 'weather-radar', page: '/layers/weather/', words: 'rain radar weather radar precipitation', token: 'v', name: 'Rain radar, US', note: 'NOAA; contiguous United States', at: [38, -97, 6000000] },
  { id: 'weather-satellite', page: '/layers/weather/', words: 'clouds satellite cloud map', token: 'o', name: 'Satellite clouds', note: 'cloud cover from NOAA satellites, best over North America', at: [38, -97, 6000000] },
  { id: 'weather-lightning', page: '/layers/weather/', words: 'lightning map strikes thunderstorm', token: 'l', name: 'Lightning density', note: 'NOAA; 15 minutes of strikes, Americas and Pacific', at: [25, -85, 9000000] },
  { id: 'satellites', page: '/layers/space/', words: 'satellites satellite tracker iss space station', token: 's', name: 'Satellite tracker', note: 'positions worked out from published orbits' },
  { id: 'rocket-launches', page: '/layers/space/', words: 'rocket launches launch rockets', token: 'x', name: 'Rocket launches', note: 'missions with a launch site' },
  { id: 'weather-cyclones', page: '/layers/cyclones/', words: 'hurricane tracker typhoon cyclone tropical storm', token: 'y', name: 'Hurricane and typhoon tracker', note: 'NHC, CPHC and JTWC advisories' },
  { id: 'radio', page: '/layers/radio/', words: 'radio stations world radio map live radio', token: 'r', name: 'World radio map', note: 'Radio Browser directory; plays from the broadcaster' },
  { id: 'military', page: '/layers/flights/', words: 'military aircraft planes map', token: 'm', name: 'Military aircraft', note: 'aircraft broadcasting their position (engine military layer)', at: [38.9, -77.0, 3000000] },
  { id: 'fire-perimeters', page: '/layers/hazards/', words: 'fire perimeters outlines burn area', token: '2', name: 'Wildfire outlines', note: 'US current fire perimeters (engine layer)', at: [39.5, -110, 4000000] },
  { id: 'wildlife-sightings', page: '/layers/sea-and-outdoors/', words: 'whale sightings orca map', token: '9', name: 'Whale sightings', note: 'Acartia sightings (engine wildlife layer)', at: [48.5, -123.5, 600000] },
  { id: 'transit', page: '/layers/trains/', words: 'bus map live buses transit tram metro', token: 'j', name: 'Live transit map', note: 'buses and trams from 53 city feeds (engine transit layer)', at: [42.36, -71.06, 60000] },
  { id: 'rail', page: '/layers/trains/', words: 'train map live trains railway rail', token: '02', name: 'Live train map', note: 'Finland: Digitraffic GPS positions', at: [60.5, 25, 900000] },
  { id: 'flights', page: '/layers/flights/', words: 'flight tracker flights planes aircraft live flights', token: 'f', name: 'Live flight tracker', note: 'adsb.lol volunteer receivers', limit: 'Few planes show at whole-world view: the worldwide flight feed (OpenSky) is for non-commercial use, and a licence costs money this free site does not have yet. Zoom in on a region to see its live planes.' /* 12-14 owner: say why */ },
  { id: 'drone-airspace', page: '/layers/airspace/', words: 'airspace restricted prohibited drone', token: '8', name: 'Restricted airspace', note: 'United States; not for flight planning', at: [36, -115, 900000] },
  { id: 'military-installations', page: '/layers/infrastructure/', words: 'military bases installations', token: 'i', name: 'Military installations', note: 'as mapped in OpenStreetMap', at: [36, -115, 900000] },
  { id: 'local-datacenters', page: '/layers/infrastructure/', words: 'data centers data center map datacenters', token: 'd', name: 'Data center map', note: 'data centers by operator, OpenStreetMap' },
  { id: 'local-dams', page: '/layers/infrastructure/', words: 'dams dam map', token: 'q', name: 'Dam map', note: 'dams by operator, OpenStreetMap' },
  { id: 'shipwrecks', page: '/layers/sea-and-outdoors/', words: 'shipwrecks shipwreck map wrecks', token: '01', name: 'Shipwreck map', note: 'EMODnet and Wikidata records' },
  { id: 'sea-marks', page: '/layers/sea-and-outdoors/', words: 'sea marks harbour harbor buoys', token: '6', name: 'Sea marks', note: 'OpenSeaMap; not for navigation', at: [51.95, 4.05, 12000] },
  { id: 'ski-pistes', page: '/layers/sea-and-outdoors/', words: 'ski pistes ski runs skiing', token: '7', name: 'Ski pistes', note: 'OpenSnowMap; opens at Chamonix', at: [45.92, 6.87, 20000] },
  { id: 'street-level', page: '/layers/sea-and-outdoors/', words: 'street level photos street photos mapillary', token: '0', name: 'Street-level photo coverage', note: 'Mapillary lines; opens at Amsterdam', at: [52.37, 4.9, 3000] },
];
// /map/?layer=<id>: only an id in the list above; anything else is no layer
// /map/?lib=<2-char token>: one of our layers in the engine's Data Library (ops/deploy/engine-entries.json)
export const layerOf = (search) => {
  const q = new URLSearchParams(search), lib = q.get('lib');
  if (lib && /^[0-9a-z]{2}$/.test(lib)) return { id: 'lib', token: '', lib, name: (q.get('name') || 'Map').slice(0, 80) };
  return LAYERS.find((l) => l.id === q.get('layer')) || null;
};
export const layerUrl = (l) => `/map/?layer=${l.id}`;
// same complete hash as map-params.mjs, with one layer instead of the cameras
export const layerHash = ({ token, lib, at: [lat, lon, alt] = [35, -82.5, 23000000] }) => `#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&map=osm&l=${token}&sc=0${lib ? '&lib=' + lib : ''}`;
