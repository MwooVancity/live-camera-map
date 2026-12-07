// OHGO (Ohio DOT) camera importer. Key from env OHGO_KEY, sent ONLY in the Authorization header (never in a URL, never written).
// Docs (public, read 2026-12-06): https://publicapi.ohgo.com/docs/v1/cameras, /docs/api-key ("Authorization: APIKEY {key}"), /docs/v1/filters (page-all), /docs/v1/api-results.
//   GET https://publicapi.ohgo.com/api/v1/cameras?page-all=true -> { links, lastUpdated, totalPageCount, totalResultCount, currentResultCount, results:[{ links, id, latitude, longitude, location, description, cameraViews:[{ direction, smallUrl, largeUrl, mainRoute }] }] }
//   Field casing is camelCase as in the real unauthenticated error body ({"links":[...],"errorDescription":"API key required."}, 2026-12-06); the camera field names are from the docs, not yet seen with a key.
// Terms (https://publicapi.ohgo.com/docs/terms-of-use): "The OHGO API is provided as a free service with some stipulations to prevent abuse." No commercial, attribution or caching clause.
// Shipped only under the owner approval for ohgo-cameras (data/owner-approvals.json 2026-12-06). Link-only.
// LINK TARGET: ohgo.com has no documented per-camera page, so the fallback link is ODOT's own picture address for the view (largeUrl), the same kind of link as Georgia's 511ga.org one. Never fetched by us.
// Beats Argos by: every OHGO camera view in Ohio named as ODOT names it, with its main route and a link to ODOT's own picture address.
import { fileURLToPath } from 'node:url';
import { fetchText as ft0, commitSource } from './lib/runner.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';
import { REG_DIR, loadPerms } from './georgia.mjs';
import { US, keyLeaks, redact } from './lib/ibi511.mjs';

export const FEED_URL = 'https://publicapi.ohgo.com/api/v1/cameras?page-all=true';
export const DOCS_URL = 'https://publicapi.ohgo.com/docs/v1/cameras';
export const TERMS_URL = 'https://publicapi.ohgo.com/docs/terms-of-use';
export const BOUNDS = { latMin: 38.3, latMax: 42.4, lonMin: -84.9, lonMax: -80.4 };
export const OH_REGION = { slug: 'ohio', name: 'Ohio' };
export const OH_COUNTRY = US;
export const ATTRIBUTION = 'Ohio Department of Transportation (OHGO)';
const LINK_HOST = /(^|\.)(ohgo\.com|dot\.state\.oh\.us|ohio\.gov)$/; // ODOT hosts only; any other host is dropped
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
const s = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : typeof v === 'number' ? String(v) : '');
const U = 'unverified';
export const SOURCE_ROW = {
  id: 'ohgo', name: 'OHGO traffic cameras (Ohio Department of Transportation public API)', status: 'active',
  api: { auth: 'developer key in Authorization header (owner account, env only)', rateLimit: 'one call per run (page-all); terms give 25 requests a second as an example', docsUrl: DOCS_URL },
  permissions: { metadata_commercial: U, image_display: U, image_caching: U, image_redistribution: U },
  attribution: ATTRIBUTION,
  license: 'OHGO API terms of use: free service with stipulations to prevent abuse; no reuse clause (read 2026-12-06); names and links only', licenseUrl: TERMS_URL, reviewedAt: '2026-12-06',
};

export function parseResult(body) {
  if (typeof body !== 'string' || !/^\s*\{/.test(body)) throw new Error('not the camera list (no JSON object)');
  let v;
  try { v = JSON.parse(body); } catch (e) { throw new Error(`camera list cut off or invalid JSON (${e.message})`); }
  if (v && v.errorDescription) throw new Error(`OHGO error: ${s(v.errorDescription)}`);
  if (!v || !Array.isArray(v.results)) throw new Error('not the camera list (no results array)');
  if (Number.isInteger(v.totalResultCount) && v.totalResultCount !== v.results.length) throw new Error(`read ${v.results.length} of ${v.totalResultCount} cameras (paging?)`);
  return v.results;
}

export function normalizeOhgo(r, lastSeen, drop = {}, seen = new Set()) {
  const bump = (k) => { drop[k] = (drop[k] || 0) + 1; return []; };
  if (!r || typeof r !== 'object' || !Array.isArray(r.cameraViews) || !ID_RE.test(s(r.id))) return bump('malformed');
  const lat = r.latitude, lon = r.longitude;
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon) || (lat === 0 && lon === 0)) return bump('badCoords');
  if (lat < BOUNDS.latMin || lat > BOUNDS.latMax || lon < BOUNDS.lonMin || lon > BOUNDS.lonMax) return bump('outOfBounds');
  const place = s(r.location) || s(r.description);
  if (!place) return bump('noName');
  const out = [];
  r.cameraViews.forEach((v, i) => {
    let u = null;
    try { u = new URL(s(v && v.largeUrl)); } catch { /* dropped below */ }
    if (!u || u.protocol !== 'https:' || !LINK_HOST.test(u.hostname) || u.username || u.search) { bump('noUrl'); return; }
    const id = `ohgo-${s(r.id)}-${i + 1}`;
    if (seen.has(id)) { bump('dupKey'); return; }
    seen.add(id);
    const dir = s(v.direction);
    out.push({
      id, sourceId: 'ohgo',
      name: r.cameraViews.length > 1 && dir ? `${place} (${dir})` : place,
      road: s(v.mainRoute), direction: '', city: null,
      regionSlug: OH_REGION.slug, regionName: OH_REGION.name,
      lat, lon, feedType: 'still',
      officialUrl: u.href, officialUrlLastVerified: null, lastSeen,
      ...(dir ? { locationText: `Direction: ${dir}.` } : {}),
    });
  });
  return out;
}

export async function runCameras({ key = process.env.OHGO_KEY, minUsable = 20, fetchText = ft0, outDir = REG_DIR, now = new Date().toISOString(), perms = loadPerms(), log = console.log } = {}) {
  const fail = (reason, report = null) => { log(`ohgo: NOT WRITTEN: ${reason}`); return { written: false, reason, report }; };
  if (!key) return fail('no key');
  if (!isEnabled(perms.find((p) => p.id === 'ohgo-cameras'), new Date(now))) return fail('licence closed');
  let list;
  try { list = parseResult(await fetchText(FEED_URL, { Accept: 'application/json', Authorization: `APIKEY ${key}` })); }
  catch (e) { return fail(`feed unreadable: ${redact(e.message, key)}`); }
  const drop = {}, seen = new Set(), cams = [];
  for (const r of list) cams.push(...normalizeOhgo(r, now, drop, seen));
  const report = { generatedAt: now, source: FEED_URL, raw: list.length, dropped: drop, total: cams.length };
  if (cams.length < minUsable) return fail(`only ${cams.length} usable cameras (shape change?)`, report);
  if (keyLeaks(JSON.stringify([cams, report, SOURCE_ROW]), key)) return fail('key found in output; nothing written');
  return commitSource({ outDir, sourceId: 'ohgo', sourceRow: SOURCE_ROW, cams, raw: cams.length + Object.values(drop).reduce((a, b) => a + b, 0), report, reportFile: 'import-report-ohgo.json', log, label: 'ohgo' });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const v = await runCameras();
  console.log(`cameras: ${v.written ? 'WROTE' : 'NOT WRITTEN (' + v.reason + ')'}`);
  process.exit(v.written ? 0 : 1);
}
