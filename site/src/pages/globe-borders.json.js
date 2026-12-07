// Country outlines for the topic-page globes (components/LayerGlobe.astro), built once at build time from GEV's own copy of
// Natural Earth admin-0 (public domain; data/source-permissions.json row natural-earth-countries-...). Polygons there are
// delta-encoded thousandths of a degree; kept: a point every ~0.5 degrees, rounded to 0.1. Output: [[lon, lat, lon, lat, ...], ...].
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function borders(file) {
  const j = JSON.parse(readFileSync(file, 'utf8'));
  const out = [];
  for (const f of j.features || []) for (const poly of f.polygons || []) for (const ring of poly) {
    let x = 0, y = 0, lx = 1e9, ly = 1e9; const line = [];
    for (let i = 0; i + 1 < ring.length; i += 2) {
      x += ring[i]; y += ring[i + 1];
      const lon = x / 1000, lat = y / 1000;
      if (Math.abs(lon - lx) + Math.abs(lat - ly) < 0.5) continue;
      line.push(Math.round(lon * 10) / 10, Math.round(lat * 10) / 10); lx = lon; ly = lat;
    }
    if (line.length >= 6) out.push(line);
  }
  return out;
}

export function GET() {
  const root = process.cwd().endsWith('site') ? '..' : '.';
  return new Response(JSON.stringify(borders(resolve(root, 'gev/src/data/local_data/natural_earth/countries.json'))), { headers: { 'Content-Type': 'application/json' } });
}
