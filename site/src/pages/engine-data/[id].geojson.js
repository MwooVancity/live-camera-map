// One GeoJSON file per layer the 3D engine has no built-in layer for. The engine's Data Library reads it
// (entries made by ops/deploy/engine-layers.mjs). Same rows and card text as the layer pages.
import { GLOBE, loadLayers, freshPart, BUILD_NOW } from '../../lib/layer-pages.mjs';
import { cameras } from '../../lib/data.mjs';
import { ENGINE } from '../../lib/layer-looks.mjs';
import { CHARTS } from '../../lib/engine-charts.mjs';

export const MAX = 20000; // engine limit per dataset (gev/src/library/manifest.js MAX_MAX_FEATURES)
// card text is HTML on our pages (ruby readings, spans); the engine shows plain text
const text = (s) => String(s).replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
// flat [lon, lat, lon, lat, ...] -> closed GeoJSON ring
const line = (flat) => { const pts = []; for (let i = 0; i + 1 < flat.length; i += 2) pts.push([+flat[i].toFixed(5), +flat[i + 1].toFixed(5)]); return pts; };
export const ring = (flat) => { const pts = line(flat); if (pts.length && pts[0].join() !== pts.at(-1).join()) pts.push(pts[0]); return pts; };
// Q10: every feature carries a source time for its card: the row's own time, else the time the source stamped on the whole file.
// Unparseable times fall through, never "Invalid Date"; nothing at all = "Unknown" (CLAUDE.md: missing = "Unknown").
const iso = (t) => { const ms = typeof t === 'string' ? Date.parse(t) : NaN; return Number.isFinite(ms) ? new Date(ms).toISOString() : ''; };
// an item's own time first; else say it is when we checked the list, not a time of the item (walkthrough 12-13)
export const timeOf = (r, p) => { const own = [r.time, r.updated, r.at, r.obs].map(iso).find(Boolean); if (own) return at(own); const t = [p?.asof, p?.fetchedAt].map(iso).find(Boolean); return t ? 'list checked ' + at(t) : 'Unknown'; };
// A1 data-integrity: how many map rows the source gave vs how many we kept; a cut is said on every card, never silent
export const integrity = (sourceCount, keptCount) => ({ sourceCount, keptCount, capped: keptCount < sourceCount,
  ...(keptCount < sourceCount ? { note: `Showing ${keptCount.toLocaleString('en-US')} of ${sourceCount.toLocaleString('en-US')}, spread across the globe (map limit)` } : {}) });
// 12-12 (owner: decide what is best for the user): over the engine's 20,000 limit, keep points spread over the whole globe:
// rows go into 2-degree cells, each cell ranked by size, and cells take turns (round robin) until the limit. The old
// "biggest first" cut could leave whole regions empty (parks: 62,960 in the Americas). Test: tests/registry/data-integrity.test.mjs.
export function spread(items, max, cellOf) {
  if (items.length <= max) return items;
  const cells = new Map();
  for (const it of items) { const k = cellOf(it); (cells.get(k) || cells.set(k, []).get(k)).push(it); }
  const queues = [...cells.values()].map((q) => q.sort((a, b) => b[0][2] - a[0][2]));
  const out = [];
  for (let round = 0; out.length < max; round++) {
    let took = false;
    for (const q of queues) { if (round < q.length) { out.push(q[round]); took = true; if (out.length >= max) break; } }
    if (!took) break;
  }
  return out;
}
// 12-12 whole-engine read: the engine card shows only the first 2 display fields (gev library formats.js
// presentLibraryProperties) but renders a 'description' paragraph (up to 1,000 chars) and a 'website' link
// (gev data/entityContext.js recordDescription, recordLinks). So info lines go into description, the link into website.
export const forCard = (f) => {
  const pr = f.properties || {}, info = ['info1', 'info2', 'info3'].map((k) => pr[k]).filter(Boolean);
  // the engine's full card lists every property as a fact except __gev* names (gev/src/data/entityContext.js:367):
  // internal fields move under __gev so a visitor never sees "Level: High", "Rank: 612" or the info lines three times
  const { level, rank, link, info1, info2, info3, ...shown } = pr;
  return { ...f, properties: { ...shown, ...(level !== undefined ? { __gevLevel: level } : {}), ...(rank !== undefined ? { __gevRank: rank } : {}), ...(info.length ? { description: info.join('. ').replace(/\.\./g, '.'), facts: info.slice(0, 2).join(' · ') } : {}), ...(/^https?:\/\//.test(link || '') ? { website: link } : {}) } };
};
export const level =(s) => (s >= 0.5 ? 'high' : s >= 0.25 ? 'mid' : 'low');

export function getStaticPaths() {
  return [...Object.keys(GLOBE).filter((id) => !(id in ENGINE) && GLOBE[id].item), ...Object.keys(CHARTS)].map((id) => ({ params: { id } }));
}

import { emptyReason, rowsOf, at } from '../../lib/empty-reason.mjs';
export { emptyReason };

export function GET({ params }) {
  const g = GLOBE[params.id], p = freshPart(loadLayers(), params.id);
  // one-reading layers (engine-charts.mjs): stale or missing = 0 features, same as the rest
  if (CHARTS[params.id]) return new Response(JSON.stringify({ type: 'FeatureCollection', features: p?.rows ? CHARTS[params.id].features(p).map((f) => ({ ...f, properties: { time: timeOf({}, p), ...f.properties } })).map(forCard) : [] /* 12-14: dated data stays shown, so chart points carry the data time too */ }), { headers: { 'Content-Type': 'application/geo+json' } });
  const { gate, features } = layerFeatures(params.id, MAX, p, g);
  return new Response(JSON.stringify({ type: 'FeatureCollection', sourceCount: gate.sourceCount, keptCount: features.length, capped: gate.capped, features }), { headers: { 'Content-Type': 'application/geo+json' } });
}

// one layer's features, at most max (the engine limit for the spread file; Infinity for the zoom-in GeoParquet file)
export function layerFeatures(id, max = MAX, p = freshPart(loadLayers(), id), g = GLOBE[id]) {
  const cams = cameras.filter((c) => !c.regionSlug.endsWith('-rivers'));
  const now = BUILD_NOW;
  const rows = rowsOf(id, p, now);
  const kept = Math.min(rows.length, max), gate = integrity(rows.length, kept);
  const features0 = rows.map((r) => [g.item(r, cams, now), r])
    .sort((a, b) => b[0][2] - a[0][2])
  const picked = spread(features0, max, ([[lat, lon]]) => Math.floor(lat / 2) + ':' + Math.floor(lon / 2));
  const features = picked
    .map(([[lat, lon, size, title, lines = [], href, , media], r]) => ({
      // keep the real shape (fire outlines: flat [lon,lat,...] rings) instead of a dot (ChatGPT review 12-10)
      type: 'Feature', geometry: r.line?.length >= 4 ? { type: 'LineString', coordinates: line(r.line) } : r.rings?.length === 1 ? { type: 'Polygon', coordinates: [ring(r.rings[0])] } : r.rings?.length > 1 ? { type: 'MultiPolygon', coordinates: r.rings.map((x) => [ring(x)]) } : { type: 'Point', coordinates: [+lon.toFixed(5), +lat.toFixed(5)] },
      properties: { name: text(title), time: timeOf(r, p), level: level(size), rank: Math.round(size * 1000), ...Object.fromEntries(lines.filter(Boolean).map(text).filter((t) => t && !t.startsWith('No road cameras')).slice(0, 3).map((t, i) => ['info' + (i + 1), t])), ...(gate.note ? { note: gate.note } : {}), ...(href ? { link: href } : {}), ...(/^https:\/\//.test(media?.[0]?.[0] || '') ? { photo: media[0][0] } : {}) },
    }));
  return { gate, features: features.map(forCard) };
}
