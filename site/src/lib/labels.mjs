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

// Caltrans RWIS readings (lib conditions.mjs): the CWWP RWIS documentation states no unit for these fields (checked 2026-11-27,
// cwwp2.dot.ca.gov/documentation/rwis/rwis.htm), so the raw number is shown with that said, never a guessed unit. Humidity keeps its % label.
// ponytail: unit note printed once under the list (marked *), not after every number
export const rwisVal = (v, label) => (v === null || v === undefined ? null : /%/.test(label) ? `${label.replace(' %', '')} ${v}%` : `${label} ${v}*`);
