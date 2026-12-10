// Monthly refresh (by hand after the server cron, 2nd of each month): scp root@2.29.115.21:/root/osm/vp.geojsonseq.gz . then
// node ops/deploy/osm-viewpoints-build.mjs vp.geojsonseq.gz data/reference/osm-viewpoints.json   (named viewpoints only)
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [inp, out] = process.argv.slice(2);
const rows = []; let all = 0;
for (const line of gunzipSync(readFileSync(inp)).toString('utf8').split('\n')) {
  const t = line.replace(/^\x1e/, '').trim(); if (!t) continue; all++;
  const f = JSON.parse(t); const p = f.properties || {}; const name = p['name:en'] || p.name;
  if (!name || f.geometry?.type !== 'Point') continue;
  const [lon, lat] = f.geometry.coordinates;
  const ele = /^\d+(\.\d+)?$/.test(String(p.ele || '')) ? Math.round(+p.ele) : null;
  rows.push({ name: String(name).slice(0, 80), ele: ele > 0 && ele < 8900 ? ele : null, dir: /^[NSEW]{1,3}$|^\d{1,3}$/.test(p.direction || '') ? p.direction : null, osm: String(f.id || '').replace(/^n/, 'n'), lat: Math.round(lat * 1e4) / 1e4, lon: Math.round(lon * 1e4) / 1e4 });
}
writeFileSync(out, JSON.stringify({ source: 'OpenStreetMap contributors (ODbL): named nodes tagged tourism=viewpoint, from the planet file filtered with osmium on our own server', fetched: new Date().toISOString(), rows }));
console.log('all', all, 'named', rows.length, 'with height', rows.filter((r) => r.ele).length, 'id sample', rows[0]?.osm);
