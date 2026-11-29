// Clean display label for a camera: ONE pure function, used by every list and link. The source name stays as the link's title attribute.
// Caltrans names carry codes ("TV138 -- ", "(C020)", "I-405 : (231) ", "SR-133 (284): ", "S/O"); we drop the codes and the road prefix
// (the road is shown beside the link anyway), spell out the compass shorthand and append the town. Other sources keep their own name.
const COMPASS = { n: 'North', s: 'South', e: 'East', w: 'West' };
const ROADISH = /^(?:[A-Z]{1,3}\s?-?\d{1,3}[A-Z]?)$/;

const isShouting = (s) => s === s.toUpperCase() && /[A-Z]{2}/.test(s);
const titleCase = (s) => s.split(' ').map((w) => (/\d.*-|-.*\d/.test(w) || ROADISH.test(w) ? w : /^\d+(ST|ND|RD|TH)$/i.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join(' ');

// Rows of one source with the same name, direction and place (about 10 m) but different links are separate views, not duplicates
// (558 on 2026-11-28, e.g. Iowa RWIS 53-00, 53-01): number them so a visitor can tell them apart. Order = camera id, stable.
export function addViews(cams) {
  const groups = new Map();
  for (const c of cams) { const k = [c.sourceId, c.name, c.direction, c.lat.toFixed(4), c.lon.toFixed(4)].join('|'); groups.has(k) ? groups.get(k).push(c) : groups.set(k, [c]); }
  const view = new Map();
  for (const g of groups.values()) if (g.length > 1) [...g].sort((a, b) => (a.id < b.id ? -1 : 1)).forEach((c, i) => view.set(c.id, `view ${i + 1} of ${g.length}`));
  const urls = new Map();
  for (const c of cams) urls.set(c.officialUrl, (urls.get(c.officialUrl) || 0) + 1);
  // a link shared by several cameras is the agency's own map or list, not this camera (TxDOT 574, DelDOT 366 on 2026-11-28)
  return cams.map((c) => ({ ...c, ...(view.has(c.id) && { view: view.get(c.id) }), ...(c.officialUrl && urls.get(c.officialUrl) > 1 && { sharedLink: true }) }));
}
export const SHARED_LINK_NOTE = 'opens the agency map; find this camera there by name';
export const cleanLabel = (c) => (c.view ? `${baseLabel(c)} (${c.view})` : baseLabel(c));
function baseLabel(c) {
  const name = String(c.name || '').trim();
  if (c.sourceId === 'digitraffic') return name.replace(/_/g, ' ').replace(/\s+/g, ' ').trim(); // Fintraffic station names use underscores (kt51_Inkoo)
  if (c.sourceId && c.sourceId !== 'caltrans') return name;
  let s = name
    .replace(/^T[A-Z0-9]{2,6}\s*--\s*/, '') // Caltrans video-system code (TV138, T259E, TVH15)
    .replace(/^\(C\d+\)\s*/, '') // leading camera code
    .replace(/^[A-Z]{2,4}-\d{1,3}-\s*/, '') // county code "FRE-99-"
    .replace(/^[A-Z]{1,3}\s?-?\s?\d{1,3}[A-Z]?\s*(?:\(\d+\))?\s*:\s*/, '') // "I-405 : ", "SR-133 (284): ", "I -10 : ", "SR37 : "
    .replace(/^\(\d+\)\s*/, '') // "(231) "
    .replace(/\s*\(C\d+\)$/, '') // trailing camera code
    .replace(/\s+/g, ' ').trim();
  const shout = isShouting(s);
  s = s.replace(/\b([NSEW])\/O\b/gi, (_, d) => `${COMPASS[d.toLowerCase()]} of`);
  if (shout) s = titleCase(s);
  if (s.length < 2) s = name;
  const city = c.city && String(c.city).trim();
  return city && !s.toLowerCase().endsWith(city.toLowerCase()) ? `${s}, ${city}` : s;
}

// Caltrans RWIS readings. Caltrans names each field by its NTCIP 1204 object id; that standard gives the units: tenths of a degree Celsius,
// tenths of a metre per second, decimetres of visibility (read 2026-11-29 in NTCIP 1204 v04, ite.org). Checked the same day: 41 stations against the
// nearest National Weather Service station, median difference 1.1 C (21 C if read as Fahrenheit); Selma visibility 28160 against 2,816 m.
// Some sensors stop at 2 km, so exactly 20000 is "2 km or more". A road surface of exactly 0 beside air above 5 C is an idle sensor: dropped.
export const rwisVal = (v, label, item = {}) => {
  if (v === null || v === undefined) return null;
  if (/%/.test(label)) return `${label.replace(' %', '')} ${v}%`;
  if (/temperature/.test(label)) { if (/surface/.test(label) && v === 0 && item.airTemp > 50) return null; return `${label} ${(v / 10).toFixed(1)} °C (${Math.round(v * 0.18 + 32)} °F)`; }
  if (/visibility/.test(label)) return `${label} ${v >= 100000 ? '10 km or more' : v === 20000 ? '2 km or more' : v < 10000 ? `${Math.round(v / 100) * 10} m` : `${(v / 10000).toFixed(1)} km`}`;
  return `${label} ${Math.round(v * 0.36)} km/h (${Math.round(v * 0.2237)} mph)`;
};
