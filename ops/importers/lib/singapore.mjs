// Pure helpers for Singapore: Land Transport Authority (LTA) traffic cameras from data.gov.sg ("Traffic Images", Singapore Open Data Licence v1.0). No network here.
// Feed: GET https://api.data.gov.sg/v1/transport/traffic-images answers { items:[{ timestamp, cameras:[{ camera_id "2701", image, location:{latitude,longitude} }] }], api_info:{status} }.
// The feed's image address is a new UUID file every minute, so it is never kept. The stable link a visitor can open is LTA's own OneMotoring traffic-cameras page, which shows
// every camera of this list with its name (read 2026-12-05: the same 8 ids, 2701..4799). One shared link for every camera; the camera id stays in the row id and the text.
// Beats Argos by: every Singapore checkpoint and Sentosa Gateway camera LTA publishes, with its LTA camera number, the Singapore Open Data Licence sentences re-read in code before every run, and the credit line the licence asks for.
import { robotsAllows, pageText } from './iceland.mjs';
export { robotsAllows, pageText };

export const BOUNDS = { latMin: 1.15, latMax: 1.48, lonMin: 103.6, lonMax: 104.1 }; // Singapore main island plus Sentosa and a margin; sanity box only
export const FEED_URL = 'https://api.data.gov.sg/v1/transport/traffic-images';
export const ROBOTS_URL = 'https://api.data.gov.sg/robots.txt'; // answers 403 {"message":"Forbidden"} (read 2026-12-05): no rules readable, treated as no robots file
export const TERMS_URL = 'https://data.gov.sg/open-data-licence'; // data.gov.sg/robots.txt: "User-agent: * Allow: /"
export const OFFICIAL_URL = 'https://onemotoring.lta.gov.sg/content/onemotoring/home/driving/traffic_information/traffic-cameras.html';
// All must still be in the licence page text (read 2026-12-05, tags removed, spaces collapsed).
export const LICENCE_PHRASES = [
  'whether commercially or non-commercially',
  'a conspicuous notice acknowledging the source of the datasets and including a link to the most recent version of this Licence',
  'Singapore Open Data Licence',
];
export const ATTRIBUTION = 'Contains information from Traffic Images (Land Transport Authority) accessed from data.gov.sg, made available under the Singapore Open Data Licence version 1.0.';
// Names as LTA's OneMotoring page labels each camera (read 2026-12-05). ponytail: hand table, 8 rows; an id not in it is named by its number until the table is updated.
export const NAMES = {
  2701: 'Woodlands Causeway (towards Johor)',
  2702: 'Woodlands Checkpoint (towards BKE)',
  2704: 'Woodlands Flyover (towards Checkpoint)',
  4703: 'Second Link at Tuas',
  4712: 'After Tuas West Road',
  4713: 'Tuas Checkpoint',
  4798: 'Sentosa Gateway (towards Telok Blangah)',
  4799: 'Sentosa Gateway (towards Sentosa)',
};
export const SG_REGION = { slug: 'singapore', name: 'Singapore' };
export const SG_COUNTRY = { countryCode: 'SG', countrySlug: 'singapore', countryName: 'Singapore' };

// JSON text -> camera rows. Throws when the body is not the camera list (HTML, an error body, a cut-off body).
export function parseFeed(body) {
  if (typeof body !== 'string' || !/^\s*\{/.test(body)) throw new Error('not the camera list (no JSON object)');
  let v;
  try { v = JSON.parse(body); } catch (e) { throw new Error(`camera list cut off or invalid JSON (${e.message})`); }
  const cams = v && Array.isArray(v.items) && v.items[0] && v.items[0].cameras;
  if (!Array.isArray(cams)) throw new Error('not the camera list (no items[0].cameras array)');
  return cams;
}

// Returns a camera or null; drop reasons are counted into `drop`. `seen` (a Set) drops a repeated id.
export function normalizeSg(r, lastSeen, drop = {}, seen = new Set()) {
  const bump = (k) => { drop[k] = (drop[k] || 0) + 1; return null; };
  if (!r || typeof r !== 'object') return bump('malformed');
  const num = typeof r.camera_id === 'string' ? r.camera_id.trim() : '';
  if (!/^\d{3,5}$/.test(num)) return bump('noId');
  const lat = r.location?.latitude, lon = r.location?.longitude;
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) return bump('badCoords');
  if (lat < BOUNDS.latMin || lat > BOUNDS.latMax || lon < BOUNDS.lonMin || lon > BOUNDS.lonMax) return bump('outOfBounds');
  const id = `singapore-lta-${num}`;
  if (seen.has(id)) return bump('dupKey');
  seen.add(id);
  const label = NAMES[num] || `LTA traffic camera ${num}`; // the feed has no road field: road stays empty rather than guessed
  return {
    id, sourceId: 'singapore-lta', name: `${label} [${num}]`, road: '', direction: '', city: null,
    regionSlug: SG_REGION.slug, regionName: SG_REGION.name,
    lat, lon, feedType: 'still', officialUrl: OFFICIAL_URL, officialUrlLastVerified: null, lastSeen,
    locationText: `LTA camera ${num}. The link opens LTA's OneMotoring traffic camera page, which shows every camera in this list.`,
  };
}
