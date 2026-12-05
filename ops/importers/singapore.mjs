// Singapore importer (Land Transport Authority traffic cameras via data.gov.sg "Traffic Images"; Singapore Open Data Licence v1.0). No key needed.
// Run: node ops/importers/singapore.mjs
//   licence page text (phrases checked every run) + robots.txt + one list request -> data/camera-registry/cameras.json (ONLY the singapore-lta rows are rewritten) + import-report-singapore.json
// Link-out only: no camera picture is fetched, stored or shown; the feed's per-minute picture address is never kept (each row links LTA's OneMotoring camera page).
// Beats Argos by: every camera LTA publishes, with its LTA camera number, from a list whose licence sentences are re-read in code before every run, with the credit line the licence asks for.
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import { parseFeed, normalizeSg, robotsAllows, pageText, FEED_URL, ROBOTS_URL, TERMS_URL, LICENCE_PHRASES, ATTRIBUTION } from './lib/singapore.mjs';
import { fetchText as ft0, commitSource, readRobots, pathQuery } from './lib/runner.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REG_DIR = join(ROOT, 'data', 'camera-registry');
export const loadPerms = () => JSON.parse(readFileSync(join(ROOT, 'data', 'source-permissions.json'), 'utf8')).sources;
const U = 'unverified';
export const SG_SOURCE = {
  id: 'singapore-lta', name: 'Traffic cameras (Land Transport Authority, Singapore, via data.gov.sg Traffic Images)', status: 'active',
  api: { auth: 'none', rateLimit: 'one list request per run; the link is a web page, so the health checker does not request it', docsUrl: TERMS_URL },
  permissions: { metadata_commercial: U, image_display: U, image_caching: U, image_redistribution: U },
  attribution: ATTRIBUTION,
  license: 'Singapore Open Data Licence version 1.0 (data.gov.sg)', licenseUrl: TERMS_URL, reviewedAt: '2026-12-05',
};

// fetchText(url) is injected so tests run offline. Returns { written, reason, report }.
// minUsable 6: LTA has published 8 cameras since about mid-2026 (90 before); fewer than 6 means a shape change or an outage.
export async function runCameras({ minUsable = 6, fetchText = ft0, outDir = REG_DIR, now = new Date().toISOString(), perms = loadPerms(), log = console.log } = {}) {
  const fail = (reason, report = null) => { log(`singapore: NOT WRITTEN: ${reason}`); return { written: false, reason, report }; };
  if (!isEnabled(perms.find((s) => s.id === 'singapore-lta-cameras'), new Date(now))) return fail('licence closed');
  let terms, robots = '', rows;
  try { terms = pageText(await fetchText(TERMS_URL)); } catch (e) { return fail(`licence page unreadable: ${e.message}`); }
  const lost = LICENCE_PHRASES.filter((p) => !terms.includes(p));
  if (lost.length) return fail(`licence wording changed (missing "${lost.join('", "')}"); review before use`);
  try { robots = await readRobots(fetchText, ROBOTS_URL); } catch (e) { return fail(`robots.txt unreadable: ${e.message}`); } // only a 3xx/4xx answer (no file) means no rules
  if (!robotsAllows(robots, pathQuery(FEED_URL))) return fail('robots.txt disallows the feed path');
  try { rows = parseFeed(await fetchText(FEED_URL, { Accept: 'application/json' })); } catch (e) { return fail(`feed unreadable: ${e.message}`); }
  const drop = {}, seen = new Set(), cams = [];
  for (const r of rows) { const c = normalizeSg(r, now, drop, seen); if (c) cams.push(c); }
  const report = { generatedAt: now, source: FEED_URL, licenceUrl: TERMS_URL, raw: rows.length, dropped: drop, total: cams.length };
  if (cams.length < minUsable) return fail(`only ${cams.length} usable cameras (shape change or outage?)`, report);
  return commitSource({ outDir, sourceId: 'singapore-lta', sourceRow: SG_SOURCE, cams, raw: rows.length, report, reportFile: 'import-report-singapore.json', log, label: 'singapore' });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const v = await runCameras();
  console.log(`cameras: ${v.written ? 'WROTE' : 'NOT WRITTEN (' + v.reason + ')'} ${v.report ? JSON.stringify(v.report) : ''}`);
  process.exit(v.written ? 0 : 1);
}
