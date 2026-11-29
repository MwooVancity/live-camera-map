// Mountain pass pages. One pilot (owner 2026-11-29, ChatGPT: measure Donner before adding another). Pure, no network.
// Beats Argos by: one road's cameras in order over the summit with the side each is on, the widest gap, and the agency's chain controls and closures above them.
export const PASSES = [
  { slug: 'donner-pass', name: 'Donner Pass', road: 'I-80', roadSlug: 'i-80', region: 'california', west: -120.72, east: -120.0, summit: -120.3477, sides: ['West side, Sacramento approach', 'East side, Truckee and Reno approach'], official: ['Caltrans QuickMap', 'https://quickmap.dot.ca.gov/'], road2: ['Caltrans I-80 road report', 'https://roads.dot.ca.gov/?roadnumber=80'] },
];
// Only cameras the agency itself files under this road: 19 cameras within 25 km was not 19 cameras on I-80.
export const passCams = (p, cams) => cams.filter((c) => c.regionSlug === p.region && c.road === p.road && c.lon >= p.west && c.lon <= p.east).sort((a, b) => a.lon - b.lon || a.id.localeCompare(b.id));
// Views on one pole are one place.
export function stations(list) {
  const m = new Map();
  for (const c of list) { const k = c.lat.toFixed(4) + ',' + c.lon.toFixed(4); (m.get(k) || m.set(k, []).get(k)).push(c); }
  return [...m.values()];
}
export const side = (p, c) => (c.lon <= p.summit ? 0 : 1);
