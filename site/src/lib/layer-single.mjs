// One page per layer that answers its own search (owner 2026-12-08: "Make pages for that shit now." / "We need to be SEO optimized
// from the very beginning"). Each page: its own phrase in title/H1/meta, the globe with only that layer, and the list of what is on it.
// A layer is listed here only when it has a clear search intent and enough rows to be useful (the page builds only if it has >= MIN rows).
import { SILOS, GLOBE, globeOf, MAX_AGE_H, BUILD_NOW } from './layer-pages.mjs';

export const MIN = 10;
export const LAYER_PAGES = [
  { id: 'quakes', slug: 'earthquake-map', h1: 'Earthquake map: the last day', title: 'Live earthquake map: quakes in the last 24 hours', lead: 'Every earthquake of the past day on a 3D globe, with magnitude, depth, time and the number of road cameras nearby. From the USGS.', unit: 'earthquakes of magnitude 2.5 and above in the last day' },
  { id: 'gvp', slug: 'volcano-map', h1: 'Volcano map of the world', title: 'Volcano map: 1,200 volcanoes with photos and last eruption', lead: 'Every Holocene volcano on a 3D globe: type, country, last eruption, nearby road cameras and a photo where the Smithsonian has a public-domain one.' },
  { id: 'fires', slug: 'wildfire-map', h1: 'US wildfire map', title: 'US wildfire map: active fires, size and containment', lead: 'Active US wildfires on a 3D globe with their mapped outline, acres burned, containment and the road cameras closest to each fire.' },
  { id: 'launches', slug: 'rocket-launch-map', h1: 'Rocket launch map', title: 'Rocket launch map: recent launches and launch pads', lead: 'Recent rocket launches on a 3D globe at their launch pads: rocket, company, time, outcome and where the booster landed. From Launch Library 2.' },
  { id: 'bolides', slug: 'fireball-map', h1: 'Fireball map: meteors seen from orbit', title: 'Fireball map: bright meteors seen by weather satellites', lead: 'Bright meteors (bolides) caught by the GOES lightning mappers in the past 90 days, on a 3D globe with time and satellite. From NASA.' },
  { id: 'radio', slug: 'world-radio-map', h1: 'World radio map: listen live', title: 'World radio map: 750 live stations you can play', lead: 'Internet radio stations placed on a 3D globe. Tap a station to play it live, straight from the broadcaster, with its language and genre.' },
  { id: 'rivercams', slug: 'river-cameras', h1: 'Live river cameras (USGS)', title: 'Live river cameras: 950 USGS stream gauge webcams', lead: 'About 950 US Geological Survey cameras at rivers and streams, each with its newest picture and a link to the water level and flow.' },
  { id: 'phenocam', slug: 'nature-cameras', h1: 'Nature cameras: forests and fields live', title: 'Nature webcams: 470 PhenoCam forest and grassland cameras', lead: 'Research cameras photographing forests, grassland, farmland and tundra through the day, each with its latest picture. PhenoCam Network, CC BY 4.0.' },
  { id: 'buoycams', slug: 'ocean-buoy-cameras', h1: 'Ocean buoy cameras', title: 'Ocean buoy cameras: live views from NOAA buoys at sea', lead: 'Cameras on NOAA weather buoys far out at sea, each with its latest panorama, time and position.' },
  { id: 'npscams', slug: 'national-park-webcams', h1: 'US national park webcams', title: 'National park webcams: every NPS camera on one map', lead: 'Webcams in US national parks on a 3D globe, with the park, state, whether it streams video, and a picture where the park service gives one.' },
  { id: 'inat', slug: 'wildlife-sightings-map', h1: 'Wildlife sightings map', title: 'Wildlife sightings map: newest identified animals and plants', lead: 'The newest research-grade iNaturalist sightings with open licences: species, place, time, observer and photo, on a 3D globe.' },
  { id: 'evfr', slug: 'ev-charging-france', h1: 'EV charging map of France', title: 'EV charging map of France: stations per departement', lead: 'Public EV charging in France from the national IRVE file: stations, charge points, fast chargers and operators for each departement.' },
  { id: 'evde', slug: 'ev-charging-germany', h1: 'EV charging map of Germany', title: 'EV charging map of Germany: stations per district', lead: 'Public EV charging in Germany from the federal charging register: stations, charge points and fast chargers for each district.' },
  { id: 'powerplants', slug: 'power-plants-map', h1: 'Power plants map', title: 'Power plants map: 44,000 plants with capacity and source', lead: 'Every power plant in OpenStreetMap with a known output, on a 3D globe: capacity, energy source, operator and start year, from OpenStreetMap.' },
  { id: 'parks', slug: 'national-parks-map', h1: 'National parks and parks map', title: 'National parks map: 2,400 national parks and 85,000 parks', lead: 'Every national park and named park with a location in Wikidata, on a 3D globe, with its Wikipedia article and the road cameras nearby.' },
  { id: 'viewpoints', slug: 'viewpoint-map', h1: 'World viewpoint map', title: 'Viewpoint map: 90,000 scenic lookouts on a 3D globe', lead: 'Every named scenic viewpoint in OpenStreetMap, on a 3D globe, with its height, the way it looks and the road cameras nearby.' },
  { id: 'peaks', slug: 'mountain-height-map', h1: 'Mountain height map', title: 'Mountain height map: 87,000 peaks on a 3D globe', lead: 'Every mountain with a recorded height in Wikidata, on a 3D globe, in metres and feet, with its Wikipedia article and the road cameras nearby.' },
  { id: 'mines', slug: 'mining-map', h1: 'World mining map', title: 'World mining map: 44,929 mine sites seen from space', lead: 'Every mine footprint mapped from satellite images worldwide, on a 3D globe, with the country and the land it uses. Maus et al. 2022.' },
  { id: 'nuclear', slug: 'nuclear-power-plants-map', h1: 'Nuclear power plants map', title: 'Nuclear power plants map: status and capacity worldwide', lead: 'Nuclear power plants on a 3D globe with country, status (operating, shut down, under construction) and capacity in megawatts.' },
  { id: 'wrecks', slug: 'shipwreck-map', h1: 'Shipwreck map', title: 'Shipwreck map: recorded wrecks on a 3D globe', lead: 'Recorded shipwrecks on a 3D globe with what is known of each: name, date and depth where given.' },
  { id: 'cyclones', slug: 'hurricane-tracker', h1: 'Hurricane and cyclone tracker', title: 'Hurricane tracker: active storms and satellite photos', lead: 'Active hurricanes, typhoons and cyclones on a 3D globe with wind, pressure, track and NASA satellite photos of each storm.' },
];

// every other globe layer gets a page too (owner 2026-12-08 "Don't leave any layers out" / "site-wide"): text from the layer's own name
import { emptyReason } from './empty-reason.mjs';
// layers that are always this small (the Sun: 1 set of pictures; Iceland: 6 named webcams): never 'quiet'
const FIXED_SIZE = new Set(['sun', 'imocams']);
const slugify = (t) => t.toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hand = new Set(LAYER_PAGES.map((p) => p.id));
for (const [id, g] of Object.entries(GLOBE)) {
  if (hand.has(id) || !SILOS.some((s) => s.parts.includes(id))) continue;
  const base = g.name;
  LAYER_PAGES.push({ id, slug: slugify(base) + '-map', h1: base + ' map', title: (base + (MAX_AGE_H[id] === null ? ' map on a 3D globe' : ' map: live on a 3D globe')).slice(0, 70), lead: (g.overlay ? base + ': the latest picture laid on a 3D globe, with its date and what the colours mean. Free, no account.' : base + ' on a 3D globe: each one with its details, time and source, and the road cameras near it. Free, no account.'), auto: true });
}
const siloOf = (id) => SILOS.find((s) => s.parts.includes(id));
export const layerPageRoute = (p) => `/layers/${siloOf(p.id).slug}/${p.slug}/`;
export const layerPagesFor = (siloSlug) => LAYER_PAGES.filter((p) => GLOBE[p.id] && siloOf(p.id)?.slug === siloSlug);

// a quiet page (nothing or too little today) stays up for visitors but is noindex and out of the sitemap (12-15: the comment below promised it, nothing did it)
export const layerIndexable = (d) => Boolean(d && !d.quiet);

// what each page shows: its globe layer and a plain list of every item (title, first fact, source link)
export function layerPage(p, parts, cams, now = BUILD_NOW) {
  const silo = siloOf(p.id);
  if (!silo || !GLOBE[p.id]) return null;
  const globe = globeOf({ ...silo, parts: [p.id] }, parts, cams, now);
  // reference lists (no age limit) biggest first, so a page does not open on a cancelled or tiny item; live lists keep source order
  const items = MAX_AGE_H[p.id] === null ? [...(globe[0]?.items || [])].sort((x, y) => (y[2] || 0) - (x[2] || 0)) : globe[0]?.items || [];
  // owner 12-12 "keep them up": a quiet day (under MIN items, or nothing fresh) still gets its page, with the reason in
  // words; quiet pages are noindex and left out of the sitemap. Picture layers (overlay) have no dots and are never quiet.
  const quiet = !globe[0] || (!globe[0].overlay && !FIXED_SIZE.has(p.id) && items.length < MIN);
  return { silo, globe: globe[0] ? globe : [{ id: p.id }], quiet, why: items.length || globe[0]?.overlay ? null : emptyReason(p.id, parts, now),
    credit: globe[0]?.credit || '', checked: globe[0]?.checked || null, asof: globe[0]?.asof || null, rows: items.map((it) => ({ lat: it[0], lon: it[1], title: it[3], facts: it[4] || [], href: it[5] || null, hrefText: it[6] || 'Source' })) };
}
