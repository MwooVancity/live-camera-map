// Idaho 511 + UDOT Traffic (Utah) importer: the same IBI 511 camera API, one call per state per run. Keys from env IDAHO511_KEY, UDOT_KEY (never written anywhere).
// Run: node ops/importers/ibi511.mjs  -> data/camera-registry/cameras.json (ONLY idaho-511 / udot-traffic rows rewritten) + import-report-<label>.json
// NO TERMS FOUND: ships only under the owner approval per source id (data/owner-approvals.json 2026-12-06); the gate (isEnabled) is checked every run. Link-out only, no pictures.
// Beats Argos by: every enabled Idaho and Utah DOT camera view, named as the agency names it, each with a link to the agency's own camera address.
import { fileURLToPath } from 'node:url';
import { IBI, apiUrl, keyLeaks, redact, parseList, normalizeIbi } from './lib/ibi511.mjs';
import { fetchText as ft0, commitSource } from './lib/runner.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';
import { REG_DIR, loadPerms } from './georgia.mjs';

const U = 'unverified';
export const sourceRow = (cfg) => ({
  id: cfg.sourceId, name: cfg.name, status: 'active',
  api: { auth: 'developer key (owner account, env only)', rateLimit: 'one call per run; the host allows ten calls every 60 seconds', docsUrl: cfg.docsUrl },
  permissions: { metadata_commercial: U, image_display: U, image_caching: U, image_redistribution: U },
  attribution: cfg.attribution,
  license: 'No terms of use found (checked 2026-12-06); names and links only', licenseUrl: cfg.docsUrl, reviewedAt: '2026-12-06',
});

export async function runIbi(cfg, { key = process.env[cfg.envKey], minUsable = 20, fetchText = ft0, outDir = REG_DIR, now = new Date().toISOString(), perms = loadPerms(), log = console.log } = {}) {
  const fail = (reason, report = null) => { log(`${cfg.label}: NOT WRITTEN: ${reason}`); return { written: false, reason, report }; };
  if (!key) return fail('no key');
  if (!isEnabled(perms.find((p) => p.id === cfg.permId), new Date(now))) return fail('licence closed');
  let list;
  try { list = parseList(await fetchText(apiUrl(cfg, key), { Accept: 'application/json' })); }
  catch (e) { return fail(`feed unreadable: ${redact(e.message, key)}`); } // an error text can carry the URL
  const drop = {}, seen = new Set(), cams = [];
  for (const r of list) cams.push(...normalizeIbi(cfg, r, now, drop, seen));
  const report = { generatedAt: now, source: cfg.base, raw: list.length, dropped: drop, total: cams.length };
  if (cams.length < minUsable) return fail(`only ${cams.length} usable cameras (shape change?)`, report);
  if (keyLeaks(JSON.stringify([cams, report, sourceRow(cfg)]), key)) return fail('key found in output; nothing written');
  // raw counts cameras, cams counts views, so the half-kept guard compares views with views
  return commitSource({ outDir, sourceId: cfg.sourceId, sourceRow: sourceRow(cfg), cams, raw: cams.length + Object.values(drop).reduce((a, b) => a + b, 0), report, reportFile: `import-report-${cfg.label}.json`, log, label: cfg.label });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let ok = true;
  for (const cfg of Object.values(IBI)) { const v = await runIbi(cfg); ok &&= v.written; console.log(`${cfg.label}: ${v.written ? 'WROTE' : 'NOT WRITTEN (' + v.reason + ')'}`); }
  process.exit(ok ? 0 : 1);
}
