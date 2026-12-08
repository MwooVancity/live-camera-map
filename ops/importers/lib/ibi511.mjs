// Pure helpers for the IBI "511" camera API used by Idaho 511 and UDOT Traffic (Utah). No network here.
// Docs (public, read 2026-12-06): https://511.idaho.gov/help/endpoint/cameras and https://udottraffic.utah.gov/help/endpoint/cameras
//   GET /api/v2/get/cameras?key=KEY&format=json -> [{ Id, Source, SourceId, Roadway, Direction, Latitude, Longitude, Location, SortOrder, Views:[{ Id, Url, Status, Description }] }]
//   Throttle: ten calls every 60 seconds (we make one a run per state).
// NO TERMS OF USE FOUND for either list; shipped only under the owner's approval for each source id (data/owner-approvals.json, 2026-12-06, "Same as Georgia"): link-only.
// One row per Enabled view; the link is the agency's own /map/Cctv/<viewId> address for that view (same page type as Georgia's 511ga.org link). No picture is fetched, stored or shown.
// The developer key is only ever put in the request URL built by apiUrl(); every written URL is checked by keyLeaks().
export const IBI = {
  idaho: {
    sourceId: 'idaho-511', permId: 'idaho-511-cameras', envKey: 'IDAHO511_KEY', label: 'idaho',
    base: 'https://511.idaho.gov/api/v2/get/cameras', docsUrl: 'https://511.idaho.gov/developers/doc',
    LINK_RE: /^https:\/\/511\.idaho\.gov\/map\/Cctv\/([0-9]{1,9})$/,
    BOUNDS: { latMin: 41.8, latMax: 49.1, lonMin: -117.4, lonMax: -110.9 },
    region: { slug: 'idaho', name: 'Idaho' },
    attribution: 'Idaho Transportation Department (511 Idaho)',
    name: 'Idaho 511 traffic cameras (Idaho Transportation Department, 511.idaho.gov developer API)',
  },
  udot: {
    sourceId: 'udot-traffic', permId: 'udot-cameras', envKey: 'UDOT_KEY', label: 'udot',
    base: 'https://www.udottraffic.utah.gov/api/v2/get/cameras', docsUrl: 'https://udottraffic.utah.gov/developers/doc',
    LINK_RE: /^https:\/\/(?:www\.)?udottraffic\.utah\.gov\/map\/Cctv\/([0-9]{1,9})$/,
    BOUNDS: { latMin: 36.9, latMax: 42.1, lonMin: -114.2, lonMax: -108.9 },
    region: { slug: 'utah', name: 'Utah' },
    attribution: 'Utah Department of Transportation (UDOT Traffic)',
    name: 'UDOT Traffic cameras (Utah Department of Transportation, udottraffic.utah.gov developer API)',
  },
  arizona: {
    sourceId: 'az-511', permId: 'az-511-cameras', envKey: 'AZ511_KEY', label: 'arizona',
    base: 'https://az511.com/api/v2/get/cameras', docsUrl: 'https://az511.com/developers/doc',
    LINK_RE: /^https:\/\/az511\.com\/map\/Cctv\/([0-9]{1,9})$/,
    BOUNDS: { latMin: 31.2, latMax: 37.1, lonMin: -115, lonMax: -108.9 },
    region: { slug: 'arizona', name: 'Arizona' },
    attribution: 'Arizona Department of Transportation (AZ511)',
    name: 'Arizona 511 traffic cameras (Arizona Department of Transportation (AZ511), az511.com developer API)',
  },
  wisconsin: {
    sourceId: 'wi-511', permId: 'wi-511-cameras', envKey: 'WISCONSIN511_KEY', label: 'wisconsin',
    base: 'https://511wi.gov/api/v2/get/cameras', docsUrl: 'https://511wi.gov/developers/doc',
    LINK_RE: /^https:\/\/511wi\.gov\/map\/Cctv\/([0-9]{1,9})$/,
    BOUNDS: { latMin: 42.4, latMax: 47.4, lonMin: -93, lonMax: -86.2 },
    region: { slug: 'wisconsin', name: 'Wisconsin' },
    attribution: 'Wisconsin Department of Transportation (511WI)',
    name: 'Wisconsin 511 traffic cameras (Wisconsin Department of Transportation (511WI), 511wi.gov developer API)',
  },
  alaska: {
    sourceId: 'ak-511', permId: 'ak-511-cameras', envKey: 'ALASKA511_KEY', label: 'alaska',
    base: 'https://511.alaska.gov/api/v2/get/cameras', docsUrl: 'https://511.alaska.gov/developers/doc',
    LINK_RE: /^https:\/\/511\.alaska\.gov\/map\/Cctv\/([0-9]{1,9})$/,
    BOUNDS: { latMin: 51, latMax: 71.6, lonMin: -180, lonMax: -129.9 },
    region: { slug: 'alaska', name: 'Alaska' },
    attribution: 'Alaska Department of Transportation and Public Facilities (511 Alaska)',
    name: 'Alaska 511 traffic cameras (Alaska Department of Transportation and Public Facilities (511 Alaska), 511.alaska.gov developer API)',
  },
  manitoba: {
    sourceId: 'mb-511', permId: 'mb-511-cameras', envKey: 'MANITOBA511_KEY', label: 'manitoba',
    base: 'https://www.manitoba511.ca/api/v2/get/cameras', docsUrl: 'https://www.manitoba511.ca/developers/doc',
    LINK_RE: /^https:\/\/(?:www\.)?manitoba511\.ca\/map\/Cctv\/([0-9]{1,9})$/,
    BOUNDS: { latMin: 48.9, latMax: 60.1, lonMin: -102.2, lonMax: -88.9 },
    region: { slug: 'manitoba', name: 'Manitoba' },
    attribution: 'Manitoba Transportation and Infrastructure (Manitoba 511)',
    name: 'Manitoba 511 traffic cameras (Manitoba Transportation and Infrastructure (Manitoba 511), manitoba511.ca developer API)',
  },
  newbrunswick: {
    sourceId: 'nb-511', permId: 'nb-511-cameras', envKey: 'NEWBRUNSWICK511_KEY', label: 'newbrunswick',
    base: 'https://511.gnb.ca/api/v2/get/cameras', docsUrl: 'https://511.gnb.ca/developers/doc',
    LINK_RE: /^https:\/\/511\.gnb\.ca\/map\/Cctv\/([0-9]{1,9})$/,
    BOUNDS: { latMin: 44.5, latMax: 48.2, lonMin: -69.2, lonMax: -63.6 },
    region: { slug: 'new-brunswick', name: 'New Brunswick' },
    attribution: 'New Brunswick Department of Transportation and Infrastructure (511 New Brunswick)',
    name: 'New Brunswick 511 traffic cameras (New Brunswick Department of Transportation and Infrastructure (511 New Brunswick), 511.gnb.ca developer API)',
  },
};
export const US = { countryCode: 'US', countrySlug: 'united-states', countryName: 'United States' };
export const apiUrl = (cfg, key) => `${cfg.base}?key=${encodeURIComponent(key)}&format=json`;
// true when the key (raw or URL-encoded) appears anywhere in the text. A key under 6 characters is not a real key and is not searched (it would match ordinary text).
export const redact = (text, key) => (key ? String(text).split(key).join('[key]').split(encodeURIComponent(key)).join('[key]') : String(text));
export const keyLeaks = (text, key) => !!key && key.length >= 6 && (String(text).includes(key) || String(text).includes(encodeURIComponent(key)));

const s = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : typeof v === 'number' ? String(v) : '');

// Body text -> camera array. Throws on HTML, an error object, a cut-off body.
export function parseList(body) {
  if (typeof body !== 'string' || !/^\s*\[/.test(body)) throw new Error('not the camera list (no JSON array)');
  try { return JSON.parse(body); } catch (e) { throw new Error(`camera list cut off or invalid JSON (${e.message})`); }
}

// One camera -> camera rows (one per Enabled view with the agency link of the same view id). Drop reasons counted into `drop`.
export function normalizeIbi(cfg, r, lastSeen, drop = {}, seen = new Set()) {
  const bump = (k) => { drop[k] = (drop[k] || 0) + 1; return []; };
  if (!r || typeof r !== 'object' || !Array.isArray(r.Views)) return bump('malformed');
  const lat = r.Latitude, lon = r.Longitude, B = cfg.BOUNDS;
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon) || (lat === 0 && lon === 0)) return bump('badCoords');
  if (lat < B.latMin || lat > B.latMax || lon < B.lonMin || lon > B.lonMax) return bump('outOfBounds');
  const place = s(r.Location);
  if (!place) return bump('noName');
  const views = r.Views.filter((v) => v && s(v.Status) === 'Enabled');
  if (!views.length) return bump('notEnabled');
  const out = [];
  for (const v of views) {
    const m = cfg.LINK_RE.exec(s(v.Url));
    if (!m || m[1] !== s(v.Id)) { bump('noUrl'); continue; }
    const id = `${cfg.sourceId}-${m[1]}`;
    if (seen.has(id)) { bump('dupKey'); continue; }
    seen.add(id);
    const d = s(v.Description), dir = s(r.Direction);
    const text = dir && dir !== 'Unknown' ? `Direction: ${dir}.` : '';
    out.push({
      id, sourceId: cfg.sourceId,
      name: views.length > 1 && d ? `${place} (${d})` : place,
      road: s(r.Roadway), direction: '', city: null,
      regionSlug: cfg.region.slug, regionName: cfg.region.name,
      lat, lon, feedType: 'still',
      officialUrl: m[0], officialUrlLastVerified: null, lastSeen,
      ...(text ? { locationText: text } : {}),
    });
  }
  return out;
}
