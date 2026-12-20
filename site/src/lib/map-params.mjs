export const MAP_ZOOM = 11;
export const mapUrl = (lat, lon, z = MAP_ZOOM) => `/map/?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}&z=${z}`;
// /map/?lat=&lon=&z= helpers. Pure, browser-safe. Beats Argos by: a search result for a town with no page opens the map at that position, and with no map
// engine deployed the page still names the position and the nearest city and road pages (Argos has no such fallback list).

// Strictly validated: anything not a plain number in range returns null (never passed on to the embed).
export function parseMapParams(search) {
  const q = new URLSearchParams(search), num = (k) => (/^-?\d{1,3}(\.\d{1,6})?$/.test(q.get(k) ?? '') ? Number(q.get(k)) : NaN);
  const lat = num('lat'), lon = num('lon'), z = q.has('z') ? num('z') : 11;
  if (!(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180) || !(z >= 1 && z <= 20)) return null;
  return { lat, lon, z: Math.round(z) };
}

// Camera altitude in metres for a web-map zoom: a 1,000 px wide view at zoom z spans about 1000 * 156543 * cos(lat) / 2^z metres; with a 60 degree
// field of view the camera stands half that width / tan(30 degrees) up. APPROXIMATION, not checked in the GEV viewer (only the hash FORMAT is verified).
export const altFromZoom = (lat, z) => Math.max(200, Math.round(((1000 * 156543 * Math.cos(lat * Math.PI / 180)) / 2 ** z / 2) / Math.tan(Math.PI / 6)));

// The GEV share-hash form, verified in gev/scripts/qa-stories.mjs ('v=2&lat=20&lon=10&alt=2500000&...') and gev/src/share/viewCodec.js (fields lat, lon, alt).
// The engine only honours map=osm when the share hash is complete (checked in a browser 2026-11-24); a partial hash falls back to its default Esri imagery, whose use terms are unknown.
// sc=0: GEV's round scope mask off, it hid the corners of the map (human-testing finding 6; looked at 2026-11-28)
// No l=c (every camera) since 12-20: the engine's loading screen waits for each layer in the link, 11.7 s with cameras against 6.5 s without (median of 3).
const BASEMAP = 'heading=360&pitch=-90&roll=0&style=normal&map=esri-imagery&sc=0'; // owner 12-18: engine default imagery (Esri), no map=osm. Named since 12-20, see layerHash in layers.mjs
// an=: the engine's own pin at the asked place (gev/src/view/index.js ANNOTATION_PARAM, type 'pin'), so the visitor sees exactly where they asked for.
// pin: false for an area view (a camera page's middle point is not a place the visitor asked for)
export const GLOBE_START = '?welcome=0'; // the engine's own start (its default live layers) without its welcome card (owner 12-13: no pop-ups). Never name layers here: the loading screen waits for them
export const gevHash = ({ lat, lon, z, pin = true }) => `#v=2&lat=${lat}&lon=${lon}&alt=${altFromZoom(lat, z)}&${BASEMAP}${pin ? `&an=${encodeURIComponent(JSON.stringify([{ type: 'pin', latitude: lat, longitude: lon }]))}` : ''}`;

