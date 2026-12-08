// One-time reference build: centre point of every NWS marine zone, so marine alerts (no county) can go on the globe.
// Run: node ops/importers/nws-marine-centres.mjs   Writes data/reference/nws-marine-centres.json. Re-run only when an alert names an unknown zone.
// One request per second (api.weather.gov asks for gentle use). US federal data, public domain (row nws-alerts).
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const UA = { 'User-Agent': 'godsatlas.com', Accept: 'application/geo+json' };
const get = async (u) => { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(u + ' HTTP ' + r.status); return r.json(); };
const ids = (await get('https://api.weather.gov/zones?type=marine')).features.map((f) => f.properties.id).filter((x) => /^[A-Z]{2}Z\d{3}$/.test(x));
const centres = {}, missing = [];
for (const id of ids) {
  try {
    const g = (await get('https://api.weather.gov/zones/marine/' + id)).geometry;
    const pts = (g?.type === 'Polygon' ? [g.coordinates[0]] : g?.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : []).flat();
    if (pts.length) centres[id] = [+(pts.reduce((t, p) => t + p[1], 0) / pts.length).toFixed(3), +(pts.reduce((t, p) => t + p[0], 0) / pts.length).toFixed(3)];
    else missing.push(id);
  } catch { missing.push(id); }
  await new Promise((r) => setTimeout(r, 1000));
}
writeFileSync(join(ROOT, 'data', 'reference', 'nws-marine-centres.json'), JSON.stringify({ source: 'NWS marine zones (api.weather.gov/zones/marine), mean of outer ring points', fetchedAt: new Date().toISOString().slice(0, 10), centres, missing }) + '\n');
console.log('marine zones', ids.length, 'with centre', Object.keys(centres).length, 'missing', missing.length);
