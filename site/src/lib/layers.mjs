// THE layer list: the engine's own layers that run on our map, one page each. Owner 2026-12-20: "We just need to literally host the engine."
// token = the engine's share-link token (src/data/layerState.js in the engine; tests/registry/layer-links-engine.test.mjs checks every one).
// Left out 12-20 after looking at the live globe: air-quality (one or two dots after 20 s: our key reads a few stations at a time) and
// recent-imagery (the frame has no day picker, so it shows the plain map); military aircraft (adsb.lol never answers the engine's client
// name, EDGE-CASES.md). All three are still in the full globe's own layer list.
// source = who provides the data, as the engine's DATA_SOURCES.md names it. No data is copied here: the engine fetches it.
export const TOPICS = ['Earth and hazards', 'Weather and air', 'Transport', 'Space', 'Sea and nature', 'Places and news'];
const [EARTH, WEATHER, MOVE, SPACE, SEA, PLACES] = TOPICS;
export const LAYERS = [
  { id: 'earthquakes', slug: 'earthquakes', topic: EARTH, token: 'e', name: 'Earthquake map', words: 'earthquakes earthquake quakes seismic', note: 'magnitude 2.5 and above, last 24 hours', source: 'U.S. Geological Survey',
    lead: 'Earthquakes of magnitude 2.5 and above in the last 24 hours, on a 3D globe.', not: 'Smaller quakes are left out. Follow your local emergency service, not this page.' },
  { id: 'local-firms', slug: 'active-fires', topic: EARTH, token: 'w', name: 'Active fire map', words: 'fires wildfires wildfire hotspots', note: 'NASA FIRMS detections', source: 'NASA FIRMS',
    lead: 'Places where satellites detected heat from fires in the last 24 hours, on a 3D globe.', not: 'A detection is a hot spot seen from space: it can be hours old, it is not always a wildfire, and a map with no dots near you is not an all-clear. In danger, call your local emergency number and follow local officials.' },
  { id: 'fire-perimeters', slug: 'wildfire-outlines', topic: EARTH, token: '2', name: 'US wildfire outlines', words: 'fire perimeters burn area containment', note: 'current US fire perimeters', source: 'NIFC WFIGS, with incident links from InciWeb', at: [39.5, -110, 4000000],
    lead: 'Mapped outlines of current US wildfires, with size and containment.', not: 'United States only. A fire with no mapped outline is not shown. Outlines are redrawn when agencies map a fire again, so a fire can be larger than shown.' },
  { id: 'wind', slug: 'wind', topic: WEATHER, token: 'k', name: 'Wind map', words: 'weather winds gusts', note: 'forecast model wind', source: 'NOAA GFS, or ECMWF IFS if you pick it',
    lead: 'Wind across the whole world, 10 metres above the ground, flowing over a 3D globe.', not: 'This is a forecast model run four times a day, not a measurement.' },
  { id: 'weather-radar', slug: 'rain-radar', topic: WEATHER, token: 'v', name: 'Rain radar, US', words: 'weather radar precipitation storm', note: 'contiguous United States', source: 'NOAA nowCOAST', at: [38, -97, 6000000],
    lead: 'Rain and storms over the contiguous United States, updated about every four minutes at the source.', not: 'Contiguous United States only. A gap is not proof of dry weather.' },
  { id: 'weather-satellite', slug: 'satellite-clouds', topic: WEATHER, token: 'o', name: 'Satellite clouds', words: 'clouds infrared satellite weather', note: 'cloud pictures from space', source: 'NOAA nowCOAST (GOES satellites)', at: [38, -97, 6000000],
    lead: 'Clouds seen from space in infrared, day and night, on a 3D globe.', not: 'Sharpest over North America. The worldwide picture covers 60°S to 60°N and is 2 to 3 hours old. Square edges can show where pictures meet.' },
  { id: 'weather-lightning', slug: 'lightning', topic: WEATHER, token: 'l', name: 'Lightning map', words: 'lightning strikes thunderstorm', note: '15 minutes of strikes, Americas and Pacific', source: 'NOAA nowCOAST', at: [25, -85, 9000000],
    lead: 'Where lightning struck in the last 15 minutes of data, over the Americas and the Pacific.', not: 'It covers 110°E eastward across the Pacific and the Americas to 0°, from 25°S to 80°N. Nothing is shown outside that area. This is a density picture on a grid of about 8 km, not single strikes. Never use it to decide you are safe outdoors.' },
  { id: 'weather-cyclones', slug: 'hurricanes', topic: WEATHER, token: 'y', name: 'Hurricane and typhoon tracker', words: 'hurricane typhoon cyclone tropical storm', note: 'current storm advisories', source: 'NOAA NHC and CPHC, and the Joint Typhoon Warning Center',
    lead: 'Tropical storms with a current advisory: where they are and where they are forecast to go.', not: 'When no storm has an advisory, the globe shows none. Follow your national weather service, not this page.' },
  { id: 'flights', slug: 'flights', topic: MOVE, token: 'f', name: 'Live flight tracker', words: 'flight tracker planes aircraft', note: 'aircraft worldwide', source: 'OpenSky Network, with adsb.lol',
    lead: 'Aircraft in the air worldwide. Pick one to see its height and speed.', not: 'Positions come from each aircraft’s own radio, picked up by volunteers; some aircraft are not received. Not for navigation.' },
  { id: 'ais-live-vessels', slug: 'ships', topic: MOVE, token: 'a', name: 'Ship tracker', words: 'ships vessels boats marine traffic ais', note: 'ships in 14 busy-water areas', source: 'Open Waters AIS', credit: 'openwaters-ais', at: [51, 1.5, 1500000],
    lead: 'Ships broadcasting their position in 14 busy-water areas, among them the English Channel, Singapore and New York.', not: 'The open ocean is not covered, and some ships switch their radio off. Not for navigation.' },
  { id: 'rail', slug: 'trains', topic: MOVE, token: '02', name: 'Live train map', words: 'trains railway rail', note: 'trains in Finland, Norway, Spain and the US', source: 'the railways’ own open feeds', at: [60.5, 25, 900000],
    lead: 'Trains moving now, in Finland, Norway, Spain and parts of the United States.', not: 'Only railways that publish open positions are shown, so most countries are missing. For timetables use the operator.' },
  { id: 'transit', slug: 'buses-and-trams', topic: MOVE, token: 'j', name: 'Live bus and tram map', words: 'bus buses tram metro transit', note: 'city vehicles; opens at Prague', source: 'the transit agencies’ own open feeds', at: [50.08, 14.43, 25000],
    lead: 'City buses and trams moving now, from Prague and Helsinki to Boston, Toronto and Rio de Janeiro. Opens over Prague.', not: 'Only cities that publish open positions are shown. For timetables use the operator.' },
  { id: 'bikeshare', slug: 'bike-share', topic: MOVE, token: 'b', name: 'Bike share map', words: 'bike share bicycle bikes docks stations citi bike', note: 'stations with bikes and free docks; opens over New York', source: 'the bike-share operators’ own open feeds', at: [40.72, -73.99, 15000],
    lead: 'Bike-share stations with the number of bikes and free docks each one reported last, in New York and other cities whose operators publish open data. Opens over New York.', not: 'Only operators that publish open data are shown, so many cities are missing. Counts are what the operator last reported and can be a minute or more old. Not for planning a rescue.' },
  { id: 'cctv', slug: 'traffic-cameras', topic: MOVE, token: 'c', name: 'Traffic cameras', words: 'traffic cameras cctv road cams webcam', note: 'public road cameras', source: 'public camera networks; the Sources page names each one', at: [22.32, 114.17, 60000],
    lead: 'Public road cameras, placed on a 3D globe. Opens over Hong Kong.', not: 'Pictures show for Hong Kong and Iceland only; the others show where the camera is. Large networks are shortened. Do not use this map while driving.' },
  { id: 'satellites', slug: 'satellites', topic: SPACE, token: 's', name: 'Satellite tracker', words: 'satellites iss space station starlink', note: 'positions from published orbits', source: 'CelesTrak',
    lead: 'Satellites and space stations circling a 3D globe. Pick one to follow it.', not: 'Positions are calculated from published orbits; nobody here tracks the satellites. Not every satellite is shown.' },
  { id: 'rocket-launches', slug: 'rocket-launches', topic: SPACE, token: 'x', name: 'Rocket launches', words: 'rocket launch space missions', note: 'past 30 days', source: 'Launch Library 2, The Space Devs',
    lead: 'Rocket launches of the past 30 days, each at its launch site with its mission.', not: 'Planned launches are not shown. Details can change after a flight.' },
  { id: 'wildlife-sightings', slug: 'whales', topic: SEA, token: '9', name: 'Whale sightings', words: 'whale orca dolphin wildlife', note: 'Salish Sea reports', source: 'Acartia', at: [48.5, -123.5, 600000],
    lead: 'Whales and other sea mammals reported in recent days around Seattle and Vancouver Island.', not: 'Reports come from people, and places are rounded. Give whales room.' },
  { id: 'shipwrecks', slug: 'shipwrecks', topic: SEA, token: '01', name: 'Shipwreck map', words: 'shipwreck wrecks sunken ships', note: 'recorded wrecks', source: 'EMODnet and Wikidata',
    lead: 'Recorded shipwrecks: about 7,000 in European waters, and famous wrecks worldwide.', not: 'Not for navigation or diving plans.' },
  { id: 'sea-marks', slug: 'sea-marks', topic: SEA, token: '6', name: 'Sea marks', words: 'buoys harbour harbor lights nautical', note: 'buoys and lights; opens at Rotterdam', source: 'OpenSeaMap', at: [51.98, 4.08, 6000],
    lead: 'Buoys, lights and harbour marks, drawn over the map.', not: 'Not for navigation.' },
  { id: 'ski-pistes', slug: 'ski-pistes', topic: SEA, token: '7', name: 'Ski runs', words: 'ski pistes slopes skiing', note: 'opens at Chamonix', source: 'OpenSnowMap', at: [45.92, 6.87, 20000],
    lead: 'Ski runs drawn on the mountains in 3D. Opens at Chamonix.', not: 'Runs are mapped by volunteers; the map does not say which are open.' },
  { id: 'news', slug: 'news', topic: PLACES, token: '00', name: 'World news map', words: 'news headlines conflict world', note: 'reports of the last 24 hours', source: 'GDELT Project',
    lead: 'Conflict news of the last 24 hours, placed where it happened, each linked to its publisher.', not: 'Places are worked out by computer and can be wrong. Open the story to read it.' },
  { id: 'radio', slug: 'radio', topic: PLACES, token: 'r', name: 'World radio map', words: 'radio stations live radio music', note: 'live stations by place', source: 'Radio Browser',
    lead: 'Internet radio stations placed on a globe. Pick one and it plays straight from its broadcaster.', not: 'Station details come from a community directory, and a station can stop at any time.' },
  { id: 'drone-airspace', slug: 'restricted-airspace', topic: PLACES, token: '8', name: 'Restricted airspace', words: 'airspace prohibited restricted drone', note: 'United States', source: 'Federal Aviation Administration', at: [36, -115, 900000],
    lead: 'Prohibited and restricted airspace over the United States, with heights and times.', not: 'Not for flight planning: temporary restrictions are not shown.' },
  { id: 'military-installations', slug: 'military-bases', topic: PLACES, token: 'i', name: 'Military bases', words: 'military installations base', note: 'as mapped in OpenStreetMap', source: 'OpenStreetMap contributors', at: [36, -115, 900000],
    lead: 'Military sites around the world, as mapped in OpenStreetMap.', not: 'Mapped by volunteers: these are mapped sites, not all sites.' },
  { id: 'local-datacenters', slug: 'data-centers', topic: PLACES, token: 'd', name: 'Data center map', words: 'data centers datacenters server farm', note: 'by operator', source: 'OpenStreetMap contributors',
    lead: 'Data centers around the world, with the operator where it is known.', not: 'Mapped by volunteers: these are mapped sites, not all sites.' },
  { id: 'local-dams', slug: 'dams', topic: PLACES, token: 'q', name: 'Dam map', words: 'dams reservoir hydro', note: 'by operator', source: 'OpenStreetMap contributors',
    lead: 'About 700 dams around the world, with the operator where it is known.', not: 'Mapped by volunteers: these are mapped dams, not all dams.' },
  { id: 'street-level', slug: 'street-photos', topic: PLACES, token: '0', name: 'Street photos', words: 'street view level mapillary photos', note: 'opens at Amsterdam', source: 'Mapillary, KartaView and Panoramax', at: [52.37, 4.9, 3000],
    lead: 'Streets that have photos taken from the ground. Zoom in, then pick a street.', not: 'Photos are taken by volunteers; many streets have none.' },
];
export const layerPage = (l) => `/layers/${l.slug}/`;
// /map/?layer=<id>: only an id in the list above; anything else is no layer
export const layerOf = (search) => LAYERS.find((l) => l.id === new URLSearchParams(search).get('layer')) || null;
export const layerUrl = (l) => `/map/?layer=${l.id}`;
// same complete hash as map-params.mjs, with one layer. map= is needed: a link without it makes the engine ask for Google 3D and show "Needs GOOGLE_MAPS_API_KEY" (live, 12-20)
export const layerHash = ({ token, at: [lat, lon, alt] = [35, -82.5, 23000000] }) => `#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&map=esri-imagery&l=${token}&sc=0`;
// the eight most asked for: home page, and the fill on pages with few neighbours
export const TOP = ['earthquakes', 'flights', 'ais-live-vessels', 'weather-radar', 'weather-cyclones', 'satellites', 'local-firms', 'cctv'].map((id) => LAYERS.find((l) => l.id === id));
