// One GeoJSON file per layer the 3D engine has no built-in layer for. The engine's Data Library reads it
// (entries made by ops/deploy/engine-layers.mjs). Same rows and card text as the layer pages.
import { GLOBE, loadLayers, freshPart, BUILD_NOW } from '../../lib/layer-pages.mjs';
import { cameras } from '../../lib/data.mjs';
import { ENGINE } from '../../lib/layer-looks.mjs';

export const MAX = 20000; // engine limit per dataset (gev/src/library/manifest.js MAX_MAX_FEATURES)
// card text is HTML on our pages (ruby readings, spans); the engine shows plain text
const text = (s) => String(s).replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
// flat [lon, lat, lon, lat, ...] -> closed GeoJSON ring
export const ring = (flat) => { const pts = []; for (let i = 0; i + 1 < flat.length; i += 2) pts.push([+flat[i].toFixed(5), +flat[i + 1].toFixed(5)]); if (pts.length && pts[0].join() !== pts.at(-1).join()) pts.push(pts[0]); return pts; };
export const level =(s) => (s >= 0.5 ? 'high' : s >= 0.25 ? 'mid' : 'low');

export function getStaticPaths() {
  return Object.keys(GLOBE).filter((id) => !(id in ENGINE) && GLOBE[id].item).map((id) => ({ params: { id } }));
}

export function GET({ params }) {
  const g = GLOBE[params.id], p = freshPart(loadLayers(), params.id);
  const cams = cameras.filter((c) => !c.regionSlug.endsWith('-rivers'));
  // same rows as the page globe (globeOf): fires only while burning and updated in the last 30 days
  const now = BUILD_NOW;
  const rows = p ? (p.pts || p.rows).filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon))
    .filter((r) => params.id !== 'fires' || (r.contained !== 100 && now - Date.parse(r.updated) < 30 * 864e5)) : [];
  const features = rows.map((r) => [g.item(r, cams, now), r])
    .sort((a, b) => b[0][2] - a[0][2]).slice(0, MAX) // biggest first, so a cut keeps the most important
    .map(([[lat, lon, size, title, lines = [], href], r]) => ({
      // keep the real shape (fire outlines: flat [lon,lat,...] rings) instead of a dot (ChatGPT review 12-10)
      type: 'Feature', geometry: r.rings?.length === 1 ? { type: 'Polygon', coordinates: [ring(r.rings[0])] } : r.rings?.length > 1 ? { type: 'MultiPolygon', coordinates: r.rings.map((x) => [ring(x)]) } : { type: 'Point', coordinates: [+lon.toFixed(5), +lat.toFixed(5)] },
      properties: { name: text(title), level: level(size), rank: Math.round(size * 1000), ...Object.fromEntries(lines.filter(Boolean).map(text).filter((t) => t && !t.startsWith('No road cameras')).slice(0, 3).map((t, i) => ['info' + (i + 1), t])), ...(href ? { link: href } : {}) },
    }));
  return new Response(JSON.stringify({ type: 'FeatureCollection', features }), { headers: { 'Content-Type': 'application/geo+json' } });
}
