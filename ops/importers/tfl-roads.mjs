// London road disruptions (TfL open data, terms read 2026-11-29). Run: node ops/importers/tfl-roads.mjs  Writes data/conditions/tfl-roads.json.
// Any error, HTML or an unexpected shape keeps the old file. One request per build (TfL allows 500 a minute).
// Beats Argos by: each closure or works entry in London carries the nearest official cameras, so a driver can look at the spot.
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import { writeJsonAtomic, readJsonOrNull } from './lib/registry.mjs';
import { UA } from './lib/conditions.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TFL_ID = 'tfl-road-disruptions';
export const TFL_MAX_AGE_MIN = 240;
export const SEVERITIES = ['Severe', 'Serious', 'Moderate', 'Minimal', 'No impact'];
const URL_ = 'https://api.tfl.gov.uk/Road/all/Disruption';
const text = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');

export function buildDoc(raw, now = new Date()) {
  if (!Array.isArray(raw)) throw new Error('not a list');
  const items = [];
  for (const d of raw) {
    let p; try { p = JSON.parse(d.point); } catch { continue; }
    const [lon, lat] = Array.isArray(p) ? p : [];
    // a disruption that has ended, has not started, sits outside London or has an unknown severity is not shown
    if (!(lat > 51.2 && lat < 51.8 && lon > -0.6 && lon < 0.4) || d.status !== 'Active' || !SEVERITIES.includes(d.severity)) continue;
    const s = Date.parse(d.startDateTime), e = Date.parse(d.endDateTime);
    if (Number.isNaN(s) || s > now.getTime() || (!Number.isNaN(e) && e < now.getTime())) continue;
    const comments = text(d.comments, 400);
    if (!comments) continue;
    items.push({ id: text(d.id, 40), lat, lon, severity: d.severity, category: text(d.category, 40), place: text(d.location, 120), text: comments, updated: Number.isNaN(Date.parse(d.lastModifiedTime)) ? null : d.lastModifiedTime, end: Number.isNaN(e) ? null : d.endDateTime, closure: d.hasClosures === true });
  }
  if (raw.length && !items.length) throw new Error('no usable row in a non-empty list: shape changed?');
  return { feed: 'tfl-roads', sourceId: TFL_ID, generatedAt: now.toISOString(), items };
}

export async function run({ fetcher, outFile = join(ROOT, 'data', 'conditions', 'tfl-roads.json'), now = new Date(), perms, log = console.log } = {}) {
  perms ??= JSON.parse(readFileSync(join(ROOT, 'data', 'source-permissions.json'), 'utf8')).sources;
  if (!isEnabled(perms.find((s) => s.id === TFL_ID), now)) { log('tfl-roads: NOT FETCHED: licence row is not enabled'); return { written: false }; }
  fetcher ??= async () => { const r = await fetch(URL_, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return JSON.parse(await r.text()); };
  const prev = readJsonOrNull(outFile);
  try {
    const doc = buildDoc(await fetcher(), now);
    if (!doc.items.length && prev?.items?.length > 10) throw new Error('empty list after ' + prev.items.length);
    writeJsonAtomic(outFile, doc); log('tfl-roads: ' + doc.items.length); return { written: true };
  } catch (e) { log('tfl-roads: kept the old file: ' + e.message); return { written: false, reason: e.message }; }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit((await run()).written ? 0 : 1);
