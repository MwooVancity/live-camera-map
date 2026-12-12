// G15 (docs/chatgpt-prompts/actions.json): our licensed camera registry into the live engine's CCTV layer.
// The engine reads extra cameras from CCTV_SOURCES_FILE (gev/server/providers/cctv/catalog.js loadSourcesFromFile) and,
// once that file has rows, STOPS loading its own packs unless CCTV_FORCE_AUSTIN=1 (same file, needsLiveSources).
// docker-compose.preview.yml runs this inside the gev container before the build and sets both variables.
// Usage: node ops/deploy/ga-cameras.mjs <out.json>
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cctvSources, registryRows } from './build-static-map.mjs';
import { GEV_PACKS } from '../importers/lib/gevpacks.mjs';

// The engine's server catalog shares one cap across packs (CCTV_MAX_SOURCES_CEILING 8000 in gev cctv/constants.js).
export const ENGINE_FILE_CAP = 2400; // ponytail: leaves its ~5,500 own cameras room; raise with CCTV_MAX_SOURCES if the ceiling moves

// Our sources the engine already serves from its own packs (sourceKind counts read from live.godsatlas.com/api/cctv/sources
// 2026-12-12: austin, caltrans, fintraffic, drivebc, nsw, iceland, calgary, toronto-rescu, quebec-511, a22): they would show twice.
export const ENGINE_SERVES = ['a22-brennero', 'austin-traffic', 'calgary-traffic', 'caltrans', 'digitraffic', 'drivebc', 'iceland-vegagerdin', 'nsw-live-traffic', 'quebec-mtmd', 'toronto-traffic'];
export function engineCameras(rows, cap = ENGINE_FILE_CAP) {
  const own = new Set([...GEV_PACKS.map((p) => p.sourceId), ...ENGINE_SERVES]);
  return cctvSources(rows.filter((r) => !own.has(r.source_id)), cap).sources;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const out = process.argv[2];
  if (!out) { console.error('usage: node ops/deploy/ga-cameras.mjs <out.json>'); process.exit(2); }
  const cams = engineCameras(registryRows());
  if (!cams.length) { console.error('no licensed cameras for the engine: refusing to write an empty file'); process.exit(1); }
  writeFileSync(out, JSON.stringify(cams));
  console.log(`ga-cameras: ${cams.length} cameras from ${new Set(cams.map((c) => c.pack)).size} sources -> ${out}`);
}
