// Camera health block data (plan.md section 6). Pure functions plus a loader; no network.
// Beats Argos by: every camera shows its own checked status from our checker (a 200 HTML page counts as failed), and the
// block is hidden, never shown as current, when the last run is older than 24 h at build.
// ONE function (`cityHealth`, through `tally`) computes every count the block shows.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { countsBy } from '../../../ops/importers/lib/registry.mjs';
import { CONFIG } from '../../../ops/health/check.mjs';
import { effectiveStatus, checkedAgoText, MAX_CHECK_AGE_H } from '../../../ops/health/lib/age.mjs';
import { distKm } from './geo.mjs';
import { imageDenied } from '../../../ops/harness/page-gate.mjs';

export const HEALTH_MAX_AGE_H = 24; // the whole file: the last run is older than this at build = no statuses at all
export { MAX_CHECK_AGE_H }; // one camera: its OWN last check older than this = shown as unknown (the checker may carry a camera forward from an earlier run)
export const STATUSES = ['reachable', 'stale', 'unavailable', 'unknown'];
export const MEANING = {
  reachable: 'the official link answers with a picture (this does not say the picture is recent)',
  stale: 'the server says the file is old: its own last-modified time is more than 6 hours ago',
  unavailable: 'the official link does not answer, answers with a web page or error instead of a picture, or sends the source\'s fixed "no picture" placeholder',
  unknown: `we have not checked it, our last check of it is more than ${MAX_CHECK_AGE_H} hours old, or the check could not finish`,
};
// What no status can tell (the checker reads response headers only, it never looks at the picture).
export const CANNOT_SEE = 'Our checker reads only what the server answers, never the picture itself, so it cannot tell you the camera shows a wrong view (turned away, zoomed, a lens covered), a frozen scene that the server keeps re-sending with a new time, or weather and darkness that hide the road.';
// The status words, defined once per page (near the top of the camera list) from MEANING. Never says a picture is fresh.
export const statusWords = () => `${STATUSES.map((s) => `${s[0].toUpperCase()}${s.slice(1)} means ${MEANING[s]}.`).join(' ')} ${CANNOT_SEE}`;

// Up to n nearest cameras that our check found reachable, on the same road and, when this camera records a direction,
// the same direction: [{ camera, km }], nearest first. No road recorded = none (we cannot say it is the same road).
// ponytail: linear scan per down camera; fine while only unavailable cameras ask.
export const ALT_KM = 25; // "nearby": a long road has cameras hundreds of km apart
export function alternatives(c, pool, statusOf, n = 3) {
  if (!c.road) return [];
  return pool.filter((o) => o.id !== c.id && o.road === c.road && (!c.direction || o.direction === c.direction) && statusOf(o.id) === 'reachable')
    .map((camera) => ({ camera, km: distKm(c.lat, c.lon, camera.lat, camera.lon) }))
    .filter((x) => x.km <= ALT_KM).sort((a, b) => a.km - b.km || a.camera.id.localeCompare(b.camera.id)).slice(0, n);
}
// The one sentence about our link check, derived from cityHealth's result so it can never say "never run" beside real markers.
export const linkCheckText = ({ block, reason }) => (block ? `Link check by us: last run ${block.asof.slice(0, 16).replace('T', ' ')} UTC.`
  : reason === 'stale' ? 'Link check by us: the last run is more than 24 hours old, so no status is shown.' : reason === 'missing' ? 'Link check by us: no finished run yet.' : 'Link check by us: the last run did not finish or its file could not be read, so no status is shown.');


const healthFile = () => process.env.HEALTH_FILE || resolve(process.cwd(), '../data/health/health.json');

// Returns the parsed file or null (missing, unreadable, wrong shape, not a complete run).
const healthMemo = new Map();
export function loadHealth() {
  try {
    const f = healthFile();
    if (!existsSync(f)) return null;
    const key = `${f}|${statSync(f).mtimeMs}`; // 12-14: parsed once per file version (9 MB, read by every city page)
    if (!healthMemo.has(key)) healthMemo.set(key, JSON.parse(readFileSync(f, 'utf8')));
    const h = healthMemo.get(key);
    return h && h.runOk === true && Number.isFinite(Date.parse(h.generatedAt)) && h.cameras && typeof h.cameras === 'object' ? h : null;
  } catch { return null; }
}

// Counts of statuses over a list of cameras. A camera with no record, or an unrecognised status, is unknown.
export function tally(cams, health, now = new Date()) {
  const n = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const c of cams) n[statusOf(c.id, health, now)]++;
  return n;
}
// The ONE status a page shows for a camera: the recorded one while that camera's OWN last check is at most MAX_CHECK_AGE_H old, else unknown.
export const statusOf = (id, health, now = new Date()) => effectiveStatus(health.cameras[id], new Date(now).getTime(), Date.parse(health.generatedAt));
// The ONE "checked ago" text for a camera ('' when it was never checked): "last checked 5 h ago", measured at build time.
export const checkedText = (id, health, now = new Date()) => checkedAgoText(health.cameras[id], new Date(now).getTime());

// null when there is no usable health (missing, invalid, or older than 24 h at build): the page then shows no counts.
// reason says which, so the page can be honest about it.
export function cityHealth(cams, health, now = new Date()) {
  if (!health) return { block: null, reason: 'missing' };
  const age = (new Date(now).getTime() - Date.parse(health.generatedAt)) / 3600000;
  if (age > HEALTH_MAX_AGE_H || age < -1) return { block: null, reason: 'stale' };
  // count once and group once (was a recount per sort comparison and a full filter per road: ~2 min per page on 25,808 cameras)
  const byRoad = countsBy(cams, 'road'), groups = new Map();
  for (const c of cams) { const k = c.road ? String(c.road) : null; if (!k) continue; let g = groups.get(k); if (!g) groups.set(k, (g = [])); g.push(c); }
  const roads = Object.keys(byRoad).sort((a, b) => byRoad[b] - byRoad[a] || a.localeCompare(b))
    .map((road) => { const here = groups.get(road) || []; return { road, n: here.length, counts: tally(here, health, now) }; });
  return { block: { asof: health.generatedAt, total: cams.length, counts: tally(cams, health, now), roads, statusOf: (id) => statusOf(id, health, now), checkedText: (id) => checkedText(id, health, now), record: (id) => health.cameras[id] || null }, reason: null };
}

// Owner 2026-12-05: show the agency's own picture only when the source's image_display is allowed AND the link is a picture:
// never a source whose link is a web page (checker skip link-is-a-web-page); the health record says image/*, or the address ends .jpg/.jpeg/.png.
export const pictureOk = (c, source, record) => source?.permissions?.image_display === 'allowed' && !imageDenied(c.sourceId) && record?.status !== 'unavailable'
  && CONFIG.perSource?.[c.sourceId]?.skip !== 'link-is-a-web-page' && /^https:\/\//i.test(c.officialUrl || '') // http would be mixed content
  && (/^image\//i.test(record?.contentType || '') || /\.(jpe?g|png)(\?|$)/i.test(c.officialUrl || ''));

// Cameras of sources our checker never requests (CONFIG.perSource skip): unknown by design, so no page may say every camera is checked.
export const neverChecked = (cams) => cams.filter((c) => CONFIG.perSource?.[c.sourceId]?.skip).length;

// Share of checked cameras that answered over the recorded runs (one function for /status/ and /sources/); '-' when none.
export const answered = (h) => { const a = Array.isArray(h) ? h.filter((x) => x && x.n > 0) : []; const n = a.reduce((s, x) => s + x.n, 0); return n ? `${Math.round((a.reduce((s, x) => s + x.ok, 0) / n) * 100)}% over ${a.length} run${a.length === 1 ? '' : 's'}` : '-'; };

// One check time for a whole list, or '' when rows differ or any row has none.
export const sharedCheckText = (texts) => (texts.length && texts[0] && texts.every((t) => t === texts[0]) ? texts[0] : '');

// Why a link is unavailable when the server answered with a fixed "unavailable" picture.
export const signText = (record) => (record?.reason === 'placeholder-signature' ? ' The link answers with the agency\'s "unavailable" sign (matched by its size, or by the same picture bytes as other cameras).' : '');

// How many cameras are unavailable now because the link answers with a fixed sign (a subset of tally().unavailable).
// 12-14: why cameras have no result, in visitor words (the status page said "not checked in time" for all 13,873; most are skipped on purpose).
export const SKIP_WORDS = { 'host-blocks-automated-checks': 'the agency blocks automated checks', 'host-blocked': 'the agency blocks automated checks', 'link-is-a-web-page': 'the link opens a web page, not a picture', 'head-proves-nothing': 'the server answers the same way whether the picture works or not', 'host-ignores-range-and-head': 'the server answers the same way whether the picture works or not', 'unverifiable-kind': 'the server answers the same way whether the picture works or not', 'picture-host-not-reviewed': 'we have not yet checked that the picture server allows automated checks' };
export function unknownWhy(cams, health, now = new Date()) {
  const out = {};
  for (const c of cams) if (statusOf(c.id, health, now) === 'unknown') { const w = SKIP_WORDS[health.cameras[c.id]?.reason] || `the check did not finish or is more than ${MAX_CHECK_AGE_H} hours old`; out[w] = (out[w] || 0) + 1; }
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
}
export const signCount = (cams, health, now = new Date()) => cams.filter((c) => health.cameras[c.id]?.reason === 'placeholder-signature' && statusOf(c.id, health, now) === 'unavailable').length;
