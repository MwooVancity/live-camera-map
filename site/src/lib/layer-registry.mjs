// One list of every layer the site may show (ChatGPT structure answer 2026-12-06, Release 0:
// docs/chatgpt-prompts/2026-12-06-home-silo-structure-answer.md). Built from data/gap-candidates.json, the one tracker:
// no second hand-kept list. Home cards, category hubs and /layers/ read this.
// Beats Argos by: every card says where its data comes from and whether it is on the globe now, no account.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LAYERS } from './layers.mjs';

export const CATEGORIES = [
  { id: 'cameras', name: 'Cameras', hub: '/cameras/' },
  { id: 'weather+earth', name: 'Weather + Earth', hub: '/layers/weather-earth/' },
  { id: 'sky+space', name: 'Sky + Space', hub: '/layers/sky-space/' },
  { id: 'transport', name: 'Transport', hub: '/layers/transport/' },
  { id: 'infrastructure', name: 'Infrastructure', hub: '/layers/infrastructure/' },
  { id: 'people+nature', name: 'People + Nature', hub: '/layers/people-nature/' },
];

// Many globe library entries are one thing to a visitor: 60+ aerial photo sets are "aerial photos", map styles are "topo maps".
const TOPO = /kartverket|usgs-topo|bkg-topplus|gsi-japan-map/;
const FOLD = { 'lib-epa-toxic-release-facilities': 'epa-sites', 'lib-usgs-hydrography': 'jrc-surface-water' };

const NAMES = {
  'aerial-imagery': 'Aerial photos', 'topo-maps': 'Topographic maps', 'library-cameras': 'More camera sets (Lithuania)',
  'nws-alerts': 'US weather warnings', gdacs: 'Disaster alerts (GDACS)', 'noaa-tides': 'Tide stations', 'nasa-eonet': 'Natural events (NASA)',
  'jrc-surface-water': 'Surface water', 'macrostrat-geology': 'Geology', 'terrain-relief-topo': 'Terrain relief', 'light-pollution': 'Night lights',
  'wri-power-plants': 'Power plants (world)', 'eia-power-plants': 'Power plants (US)', 'buildings-3d': 'US buildings', 'us-bridges': 'US bridges',
  'epa-sites': 'EPA sites', 'epc-england-wales': 'Home energy ratings (England, Wales)',
  'eccc-canada': 'Canada weather warnings', 'usgs-dyfi': 'Earthquake felt reports', 'aurora-ovation': 'Aurora forecast', 'news-gdelt': 'News events',
  'street-level-extra': 'Street photos (KartaView, Panoramax)', 'gvp-volcanoes': 'Volcanoes (Smithsonian)', 'usgs-volcano-alerts': 'US volcano alerts', 'tsunami-warnings': 'Tsunami messages', 'ea-flood-england': 'England flood warnings', 'day-night-line': 'Day and night line', ourairports: 'Airports', 'safecast-radiation': 'Radiation readings', pegelonline: 'Germany river levels', 'sondehub-balloons': 'Weather balloons', 'military-flights': 'Military aircraft', 'dwd-germany': 'Germany weather warnings', 'wikipedia-geosearch': 'What is here (Wikipedia)', 'visible-passes': 'Visible space station passes', 'wikidata-landmarks': 'World Heritage sites', 'nasa-gibs': 'Satellite photos (NASA)', 'fuel-france': 'Fuel prices (France)', 'gmn-meteors': 'Bright meteors', 'uk-crime': 'UK street crime (tap a spot)', 'wmo-swic': 'World weather warnings', 'usgs-river-gauges': 'US rivers in flood', 'coral-reef-watch': 'Coral bleaching heat stress', 'swpc-solar-panel': 'Space weather now', 'imo-iceland-webcams': 'Iceland weather webcams (IMO)', mines: 'Mining areas', 'wikidata-peaks': 'Mountains and peaks', 'osm-viewpoints': 'Viewpoints', 'osm-outdoors': 'Outdoors (viewpoints and parks)', 'wikidata-parks': 'Parks and national parks', 'jma-volcano-cams': 'Volcano cameras (Japan)', 'eia-grid': 'US nuclear plants out today', 'open-charge-map': 'EV chargers (world)', 'acartia-whales': 'Whale sightings (Salish Sea)', 'us-transit-mbta-septa': 'US buses and trolleys (Boston, Philadelphia)', 'notable-jets': 'Who flies the military aircraft', 'osm-energy-telecom': 'Power plants', 'usgs-hivis': 'River cameras (USGS)', phenocam: 'Nature cameras (PhenoCam)', 'nasa-sdo-sun': 'The Sun now (NASA SDO)', bikeshare: 'Bike share stations', 'irve-france': 'EV charging in France', 'wildlife-sightings': 'Wildlife sightings (iNaturalist)', 'nps-webcams': 'National park webcams (US)', 'iaea-nuclear': 'Nuclear power plants', 'nohrsc-snow': 'Snow depth (US stations)', 'gbif-occurrences': 'Wildlife records (GBIF)', 'nga-ports': 'World ports', 'nsidc-sea-ice': 'Sea ice (satellite)', 'no2-sentinel5p': 'NO2 pollution (satellite)', 'dscovr-epic': 'Whole Earth photos (DSCOVR)', 'ndbc-buoycams': 'Buoy cameras at sea', 'argo-floats': 'Ocean robot floats (Argo)', 'us-wind-turbines': 'US wind farms', 'glm-bolides': 'Fireballs seen from orbit', 'travel-advisories': 'Travel advisories (US)', 'airport-delays': 'US airport delays and closures', 'cbp-border-waits': 'US border wait times', 'fire-perimeters': 'Wildfire outlines (US)', 'jma-warnings': 'Japan weather warnings', 'bnetza-chargers': 'EV charging in Germany', 'digitraffic-marine-ais': 'Ships around Finland', 'aurora-ovation': 'Aurora forecast', 'iem-webcams': 'Iowa weather webcams',
  'us-drought': 'US drought map', 'emsc-lastquake': 'Felt earthquakes (EMSC)', 'fuel-uk': 'Fuel prices (UK)', 'tfl-buses': 'London buses', 'ucdp-conflict': 'Conflict events (UCDP)', hpwren: 'Wildfire cameras (San Diego)',
};

export const NOTES = {
  'nws-alerts': 'warnings in force now, US National Weather Service', gdacs: 'floods, cyclones, quakes rated by impact, GDACS', 'noaa-tides': 'tide gauge stations, NOAA',
  'nasa-eonet': 'storms, fires, volcanoes being tracked, NASA', 'jrc-surface-water': 'where water sits on land, EU JRC + USGS', 'macrostrat-geology': 'rock types under your feet, Macrostrat',
  'terrain-relief-topo': 'hills and valleys shaded in 3D', 'topo-maps': 'contour maps from national mapping agencies', 'light-pollution': 'lit cities at night, NASA Black Marble',
  'wri-power-plants': 'power plants by fuel, worldwide, WRI (no longer updated)', 'eia-power-plants': 'US power plants by fuel, US EIA', 'buildings-3d': 'building footprints, FEMA',
  'us-bridges': '624,193 US bridges, US DOT', 'epa-sites': 'Superfund and toxic-release sites, US EPA', 'epc-england-wales': 'home energy ratings, England and Wales',
  'aerial-imagery': 'sharp aerial photos from 60 state and national sets', 'gvp-volcanoes': 'volcanoes of the last ~11,700 years, Smithsonian', 'usgs-volcano-alerts': 'US volcanoes above normal, alert level and colour code, USGS', 'tsunami-warnings': 'tsunami warnings and statements, US warning centres', 'ea-flood-england': 'flood alerts and warnings in force, Environment Agency', 'day-night-line': 'where the sun is rising or setting now, on every layer globe', ourairports: 'large and medium airports worldwide, OurAirports', 'safecast-radiation': 'citizen radiation sensors, latest reading, Safecast', pegelonline: 'river gauges with level now and low, normal or high, PEGELONLINE', 'sondehub-balloons': 'radiosondes in the air now, height and temperature, SondeHub', 'military-flights': 'military aircraft broadcasting now, with emergency codes, adsb.lol', 'dwd-germany': 'weather warnings in force by county, Deutscher Wetterdienst', 'wikipedia-geosearch': 'tap an empty spot on a globe for the nearest Wikipedia articles', 'visible-passes': 'when the space station is visible from where you are', 'wikidata-landmarks': 'UNESCO World Heritage sites, Wikidata', 'nasa-gibs': 'NASA satellite photos on quake, fire and storm cards', 'fuel-france': 'the 1,500 cheapest diesel stations in France now, official feed', 'gmn-meteors': 'bright meteors seen yesterday, Global Meteor Network', 'uk-crime': 'street crime near a tapped spot, latest published month, data.police.uk', 'digitraffic-marine-ais': 'ships under way in Finnish and Baltic waters, Digitraffic', 'bnetza-chargers': 'public charging stations per district, fast ones counted, Bundesnetzagentur', 'jma-warnings': 'warnings and advisories in force by forecast area, Japan Meteorological Agency', 'cbp-border-waits': 'wait at US land border crossings for cars, trucks and walkers, CBP', 'fire-perimeters': 'mapped US wildfire outlines, NIFC', 'airport-delays': 'ground stops, delays and closures at US airports, FAA', 'travel-advisories': 'US State Department advisory level 1 to 4 per country', 'glm-bolides': 'meteors seen by weather satellites, last 90 days, NASA', 'us-wind-turbines': 'every US wind project with turbine count and capacity, US Wind Turbine Database', 'argo-floats': 'robot floats that surfaced this week, Argo programme', 'ndbc-buoycams': 'NOAA buoys with a camera, linked to the latest photos', 'dscovr-epic': 'the sunlit Earth photographed from a million miles, latest day, NASA EPIC', 'no2-sentinel5p': 'nitrogen dioxide pollution picture from Sentinel-5P, via NASA GIBS', 'nsidc-sea-ice': 'where the sea is frozen today, GHRSST MUR via NASA GIBS', 'nga-ports': 'about 3,800 ports with harbour size and depth, NGA World Port Index', 'gbif-occurrences': 'where plants and animals have been recorded, 3.9 billion records, GBIF', 'nohrsc-snow': 'snow on the ground at US weather stations today, NOAA NOHRSC', 'iaea-nuclear': 'nuclear power plants with status and capacity, Wikidata (CC0)', 'nps-webcams': 'about 280 webcams in US national parks, linked to the NPS page', 'wildlife-sightings': 'the newest identified wildlife sightings with open licences, observer credited, iNaturalist', 'irve-france': 'public charging stations per departement from the national IRVE file (data.gouv.fr)', bikeshare: 'city bike share docks with bikes and free spaces now', 'nasa-sdo-sun': 'the latest NASA SDO pictures of the Sun in three views', phenocam: 'about 470 research cameras watching forests, grassland and farmland, latest picture on each card', 'usgs-hivis': 'about 950 USGS cameras at river gauges, newest picture on each card', 'osm-energy-telecom': 'about 44,000 power plants with source and capacity, OpenStreetMap', 'notable-jets': 'operator and aircraft name on military, government and police aircraft cards (plane-alert-db)', 'acartia-whales': 'recent whale sightings around Seattle and Vancouver Island, Acartia', 'us-transit-mbta-septa': 'buses and trolleys moving now in Boston (MBTA) and Philadelphia (SEPTA)', 'open-charge-map': 'public EV charging locations worldwide with plug power, Open Charge Map open data', 'eia-grid': 'each US nuclear plant with megawatts offline today, NRC reactor status via EIA', 'jma-volcano-cams': '95 Japan Meteorological Agency volcano cameras, linked to their newest picture', 'wikidata-parks': 'about 87,500 parks and 2,400 national parks, Wikidata (CC0)', 'osm-viewpoints': 'about 90,000 named viewpoints, OpenStreetMap', 'osm-outdoors': 'viewpoints from OpenStreetMap and parks from Wikidata; trails left out', 'wikidata-peaks': 'about 87,000 mountains with their height, Wikidata (CC0)', mines: '44,929 mine footprints mapped from satellite images (Maus et al. 2022)', 'imo-iceland-webcams': 'the six Icelandic Met Office webcams with their newest photo', 'swpc-solar-panel': 'Kp index, solar wind, storm scales and flare odds, NOAA', 'coral-reef-watch': 'heat stress on coral reefs now, bleaching alert levels, NOAA Coral Reef Watch', 'usgs-river-gauges': 'US river gauges at or above action stage now, National Weather Service', 'wmo-swic': 'warnings in force by country, issued by each national weather service, via WMO', 'aurora-ovation': 'chance of aurora in the next hour, NOAA',
};

// Built on our own pages, not on the globe: the card links there and shows no Globe link.
export const PAGE_ONLY = { 'aurora-ovation': '/layers/space/#aurora' };

const cardId = (r) => {
  if (!r.id.startsWith('lib-')) return r.id.replace(/^layer-/, '');
  if (FOLD[r.id]) return FOLD[r.id];
  if (r.id === 'lib-cctv-lithuania') return 'library-cameras';
  if (TOPO.test(r.id)) return 'topo-maps';
  return 'aerial-imagery'; // ponytail: every other library entry on 2026-12-07 is an aerial photo set; a new non-photo entry needs a line above
};
const categoryOf = (r, id) => (id === 'street-level-extra' ? 'people+nature' : r.category !== 'library' ? r.category
  : id === 'library-cameras' ? 'cameras' : id === 'aerial-imagery' ? 'people+nature' : 'weather+earth');

export function buildRegistry(rows) {
  const cards = new Map();
  for (const r of rows) {
    if (r.status !== 'built' && r.status !== 'approved') continue;
    if (r.category === 'cameras' && r.id !== 'street-level-extra') continue; // camera feeds live in the camera directory, not as layer cards
    const id = cardId(r);
    const c = cards.get(id) || { id, name: NAMES[id] || LAYERS.find((l) => l.id === id)?.name || id, page: LAYERS.find((l) => l.id === id)?.page, category: categoryOf(r, id), status: r.status, members: [] };
    if (r.status === 'built') c.status = 'built';
    c.members.push(r.id);
    cards.set(id, c);
  }
  return [...cards.values()];
}

let cache;
export function layerRegistry() {
  cache ??= buildRegistry(JSON.parse(readFileSync(resolve(process.cwd(), process.cwd().endsWith('site') ? '../data/gap-candidates.json' : 'data/gap-candidates.json'), 'utf8')).rows);
  return cache;
}
