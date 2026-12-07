// Iowa Environmental Mesonet (Iowa State University) webcam list importer. No key.
// Run: node ops/importers/iem.mjs  -> data/camera-registry/cameras.json (ONLY iem-webcams rows rewritten) + import-report-iem.json
// Licence: IEM disclaimer "The materials found on this website are in the public domain and may be used freely by anyone for any
// lawful purpose." (mesonet.agron.iastate.edu/disclaimer.php, read 2026-12-07). The cameras are TV-station owned (KCRG, KCCI, WOI,
// ISUC), so this ships names, places and a link to IEM's own camera page only: no picture is fetched, stored or shown.
// The feed lists only cameras online now (30 at 01:00 UTC, 3 at 14:00 UTC on 2026-12-07), so the floor is low.
// Beats Argos by: Iowa's TV weather cameras on the same map as the DOT road cameras, each linked to the public IEM page, no account.
import { fileURLToPath } from 'node:url';
import { fetchText as ft0, commitSource } from './lib/runner.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';
import { REG_DIR, loadPerms } from './georgia.mjs';

export const FEED = 'https://mesonet.agron.iastate.edu/geojson/webcam.geojson';
export const PAGE = (id) => `https://mesonet.agron.iastate.edu/current/webcam.php?id=${encodeURIComponent(id)}`;
export const PERM_ID = 'iem-webcams-mesonet-agron-iastate-edu';
const U = 'unverified';
export const IEM_SOURCE = {
  id: 'iem-webcams', name: 'Iowa Environmental Mesonet webcams (TV-station cameras)', status: 'active',
  api: { auth: 'none', rateLimit: 'one request per run', docsUrl: 'https://mesonet.agron.iastate.edu/current/webcam.php' },
  permissions: { metadata_commercial: U, image_display: U, image_caching: U, image_redistribution: U },
  attribution: 'Iowa Environmental Mesonet, Iowa State University (camera owner named on each camera)',
  license: 'IEM disclaimer: public domain for IEM materials; pictures belong to the TV stations (not shown)', licenseUrl: 'https://mesonet.agron.iastate.edu/disclaimer.php', reviewedAt: '2026-12-07',
};
const OWNER = { KCRG: 'KCRG-TV', KCCI: 'KCCI', WOI: 'WOI-TV', ISUC: 'Iowa State University' };

// Pure: GeoJSON -> camera rows. Drops rows with no id, no name or coordinates outside Iowa and its neighbours.
export function normalizeIem(geo, now, drop = {}) {
  if (!Array.isArray(geo?.features)) throw new Error('not a FeatureCollection');
  const out = [], seen = new Set(), d = (k) => { drop[k] = (drop[k] || 0) + 1; };
  for (const f of geo.features) {
    const p = f?.properties || {}, [lon, lat] = f?.geometry?.coordinates || [];
    const id = String(p.cid || f.id || '').trim(), name = String(p.name || '').trim();
    if (!/^[A-Z]{3,5}-\d{3}$/.test(id)) { d('bad id'); continue; }
    if (!name) { d('no name'); continue; }
    if (!(lat > 39 && lat < 45 && lon > -98 && lon < -89)) { d('outside the area'); continue; }
    if (seen.has(id)) { d('duplicate'); continue; }
    seen.add(id);
    const owner = OWNER[id.split('-')[0]] || 'TV station';
    out.push({ id: 'iem-webcams-' + id.toLowerCase(), sourceId: 'iem-webcams', name: `${name} (${owner})`, road: '', direction: '', city: null, regionSlug: 'iowa', regionName: 'Iowa',
      lat: Number(lat.toFixed(5)), lon: Number(lon.toFixed(5)), feedType: 'still', officialUrl: PAGE(id), officialUrlLastVerified: null, lastSeen: now,
      locationText: `${p.county ? p.county + ' County, ' : ''}${p.state || 'IA'}. Camera owner: ${owner}.` });
  }
  return out;
}

export async function runIem({ minUsable = 3, fetchText = ft0, outDir = REG_DIR, now = new Date().toISOString(), perms = loadPerms(), log = console.log } = {}) {
  const fail = (reason) => { log(`iem: NOT WRITTEN: ${reason}`); return { written: false, reason, report: null }; };
  if (!isEnabled(perms.find((s) => s.id === PERM_ID), new Date(now))) return fail('licence closed');
  let geo; try { geo = JSON.parse(await fetchText(FEED, { Accept: 'application/json' })); } catch (e) { return fail(`feed unreadable: ${e.message}`); }
  const drop = {}; let cams; try { cams = normalizeIem(geo, now, drop); } catch (e) { return fail(e.message); }
  const report = { generatedAt: now, source: FEED, raw: geo.features.length, dropped: drop, total: cams.length };
  if (cams.length < minUsable) return fail(`only ${cams.length} usable cameras`);
  return commitSource({ outDir, sourceId: 'iem-webcams', sourceRow: IEM_SOURCE, cams, raw: geo.features.length, report, reportFile: 'import-report-iem.json', log, label: 'iem' });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const v = await runIem();
  console.log(`cameras: ${v.written ? 'WROTE' : 'NOT WRITTEN (' + v.reason + ')'}`);
  process.exit(v.written ? 0 : 1);
}
