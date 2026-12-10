// Shared steps for the world-source camera importers (Finland, Quebec; DriveBC predates this and keeps its own copy).
// No key, link-out only, generic User-Agent. Each importer rewrites ONLY its own sourceId rows (mergeSource).
import { join } from 'node:path';
import { validateCamera, writeJsonAtomic, readJsonOrNull, mergeSource, ownRows, upsertSources, registryUnreadable } from './registry.mjs';
import { UA } from './conditions.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 3 tries, 30 s timeout. A non-200 fails. `headers` are extra request headers (Accept etc.).
export async function fetchText(url, headers = {}, tries = 3) {
  let err;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(30000) });
      const body = await r.text();
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return body;
    } catch (e) { err = e; if (/HTTP (429|403)/.test(e?.message)) break; if (i < tries - 1) await sleep(2000 * (i + 1)); } // 429/403 = they asked us to stop: never retry (owner 12-09)
  }
  throw err;
}
// robots.txt: a 3xx or 4xx answer (no file, a redirect, access denied) means no rules; a 5xx, 429, timeout or network error means we cannot know, so the importer stops (RFC 9309).
export async function readRobots(ft, url) {
  try { return await ft(url, {}, 1); } catch (e) {
    const m = /HTTP (\d{3})/.exec(String(e && e.message));
    if (m && (m[1][0] === '4' || m[1][0] === '3') && m[1] !== '429') return ''; // 3xx: the host answers a redirect we cannot follow (Iceland)
    throw e;
  }
}
// path plus query of a URL: what robots.txt rules are matched against.
export const pathQuery = (u) => { const x = new URL(u); return x.pathname + x.search; };
export async function fetchJson(url, headers = {}) {
  const body = await fetchText(url, { Accept: 'application/json', ...headers });
  try { return JSON.parse(body); } catch (e) { throw new Error(`invalid JSON from source: ${e.message}`); }
}

// A camera id seen before keeps its first-seen time (rows from before this field existed use their lastSeen); a new id gets its own lastSeen.
export function stampFirstSeen(cams, old) {
  const was = new Map(old.map((o) => [o.id, o.firstSeen || o.lastSeen]));
  for (const c of cams) c.firstSeen = was.get(c.id) || c.lastSeen;
  return cams;
}

// Validate, guard, then write cameras.json (own rows only), sources.json and the report. Never overwrites good with incomplete.
// raw = how many source records were read; kept = cams.length after normalise + dedupe.
// extraReason = an importer's own refusal (for example failed districts), checked after the zero-camera test.
export function commitSource({ outDir, sourceId, sourceRow, cams, raw, report, reportFile, log = console.log, label = sourceId, extraReason = null }) {
  const fail = (reason) => { log(`${label}: NOT WRITTEN: ${reason}`); return { written: false, reason, report }; };
  const camPath = join(outDir, 'cameras.json');
  const all0 = readJsonOrNull(camPath);
  const old = ownRows(all0, sourceId);
  stampFirstSeen(cams, old);
  const srcPath = join(outDir, 'sources.json');
  const bad = cams.filter((c) => c.sourceId !== sourceId || validateCamera(c).length); // a row of another source is a defect (A15)
  let reason = null;
  if (registryUnreadable(camPath)) reason = 'cameras.json exists but is not a readable list; fix it first (other sources would be lost)';
  else if (registryUnreadable(srcPath)) reason = 'sources.json exists but is not a readable list; fix it first (other sources would be lost)';
  else if (bad.length) reason = `${bad.length} cameras failed validation`;
  else if (cams.length === 0) reason = 'zero cameras';
  else if (extraReason) reason = extraReason;
  else if (cams.length < raw * 0.5) reason = `only ${cams.length} of ${raw} records kept (shape change?)`;
  else if (old.length && cams.length < old.length * 0.5) reason = `count fell from ${old.length} to ${cams.length}`;
  if (reason) return fail(reason);
  writeJsonAtomic(camPath, mergeSource(all0, sourceId, cams)); // every other source's rows are untouched
  writeJsonAtomic(srcPath, upsertSources(readJsonOrNull(srcPath), [].concat(sourceRow)));
  writeJsonAtomic(join(outDir, reportFile), report);
  return { written: true, reason: null, report };
}
