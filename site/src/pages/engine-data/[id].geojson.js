// One GeoJSON file per layer the 3D engine has no built-in layer for. The engine's Data Library reads it
// (entries made by ops/deploy/engine-layers.mjs). Same rows and card text as the layer pages.
import { GLOBE, loadLayers, freshPart } from '../../lib/layer-pages.mjs';
import { cameras } from '../../lib/data.mjs';
import { ENGINE } from '../../lib/layer-looks.mjs';

export const MAX = 20000; // engine limit per dataset (gev/src/library/manifest.js MAX_MAX_FEATURES)
// card text is HTML on our pages (ruby readings, spans); the engine shows plain text
const text = (s) => String(s).replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
export const level =(s) => (s >= 0.5 ? 'high' : s >= 0.25 ? 'mid' : 'low');

export function getStaticPaths() {
  return Object.keys(GLOBE).filter((id) => !(id in ENGINE) && GLOBE[id].item).map((id) => ({ params: { id } }));
}

export function GET({ params }) {
  const g = GLOBE[params.id], p = freshPart(loadLayers(), params.id, new Date());
  const cams = cameras.filter((c) => !c.regionSlug.endsWith('-rivers'));
  const rows = p ? (p.pts || p.rows).filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon)) : [];
  const features = rows.map((r) => g.item(r, cams, new Date()))
    .sort((a, b) => b[2] - a[2]).slice(0, MAX) // biggest first, so a cut keeps the most important
    .map(([lat, lon, size, title, lines = [], href]) => ({
      type: 'Feature', geometry: { type: 'Point', coordinates: [+lon.toFixed(5), +lat.toFixed(5)] },
      properties: { name: text(title), level: level(size), ...Object.fromEntries(lines.filter(Boolean).map(text).filter((t) => t && !t.startsWith('No road cameras')).slice(0, 3).map((t, i) => ['info' + (i + 1), t])), ...(href ? { link: href } : {}) },
    }));
  return new Response(JSON.stringify({ type: 'FeatureCollection', features }), { headers: { 'Content-Type': 'application/geo+json' } });
}
