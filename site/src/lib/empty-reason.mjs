// S15: why a layer has nothing to show, in plain words. Shared by /map/ (engine-data) and the layer pages; kept out of
// pages/ so repo-root tests can import it without the camera list.
import { loadLayers, freshPart, BUILD_NOW } from './layer-pages.mjs';
import { CHARTS } from './engine-charts.mjs';

// same rows as the page globe (globeOf): fires only while burning and updated in the last 30 days
export const rowsOf = (id, p, now) => (p ? (p.pts || p.rows).filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon))
  .filter((r) => id !== 'fires' || (r.contained !== 100 && now - Date.parse(r.updated) < 30 * 864e5)) : []);
export const at = (t) => { const d = new Date(typeof t === 'number' ? t : Date.parse(t)); return Number.isFinite(+d) ? d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : 'time unknown'; }; // 12-18 review: an epoch-ms time printed as digits
// S15: why a layer's file has 0 features, in plain words for the map page; null when it has features
export function emptyReason(id, parts = loadLayers(), now = BUILD_NOW) {
  const raw = parts[id], p = freshPart(parts, id, now);
  if (CHARTS[id] ? p?.rows && CHARTS[id].features(p).length : rowsOf(id, p, now).length) return null;
  if (!raw || !Array.isArray(raw.rows)) return 'our scheduled job has not fetched this source yet.';
  const t = raw.asof || raw.fetchedAt;
  if (!p) return `no current data: this is a live layer and the source's last update${t ? ` (${at(t)})` : ''} is out of date, so we do not show it as current. It comes back with the source's next update.`;
  if (!raw.rows.length) return `the source listed nothing at our last check${t ? ` (${at(t)})` : ''}.`;
  return id === 'fires' ? 'no listed fire is still burning and updated in the last 30 days.' : 'the source gave no map positions at our last check.';
}

