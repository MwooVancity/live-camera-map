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
export const ENGINE_FILE_CAP = 2700; // ponytail: engine hard ceiling 8000 (cctv/constants.js); its own packs used 5,268 on 12-17, ours fill the rest. Over 8000 the engine thins round-robin, nothing breaks.

// Our sources the engine already serves from its own packs (sourceKind counts read from live.godsatlas.com/api/cctv/sources
// 2026-12-12: austin, caltrans, fintraffic, drivebc, nsw, iceland, calgary, toronto-rescu, quebec-511, a22): they would show twice.
export const ENGINE_SERVES = ['a22-brennero', 'austin-traffic', 'calgary-traffic', 'caltrans', 'digitraffic', 'drivebc', 'iceland-vegagerdin', 'nsw-live-traffic', 'quebec-mtmd', 'toronto-traffic'];
// 12-12 rules rewrite: our own rows of sources whose terms quote redistribution allowed (data/camera-registry/sources.json
// image_redistribution 'allowed' with evidence) give the engine their picture URL, so its server shows the picture (it fetches
// source.url for an image feed: engine server/providers/cctv.js frame handler). Left out on purpose: taiwan-thb (publishes
// one fetch per 60 s, so a per-visitor relay breaks our scale rule), medellin-simm-cameras (answered 403 to us 12-12).
// 12-17 audit (docs/source-audits/2026-12-17-picture-terms-7.md): taiwan-wra and brla terms do not clearly cover the images.
export const PICTURE_SOURCES = ['hongkong-traffic'];
export function engineCameras(rows, cap = ENGINE_FILE_CAP, pictures = PICTURE_SOURCES) {
  const own = new Set([...GEV_PACKS.map((p) => p.sourceId), ...ENGINE_SERVES]);
  const byId = new Map(rows.map((r) => [r.camera_id, r]));
  return cctvSources(rows.filter((r) => !own.has(r.source_id)), cap).sources.map((c) => (pictures.includes(c.pack)
    ? { ...c, sourceKind: 'ga-open-image', feedType: 'image', url: byId.get(c.id).official_url }
    : c));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const out = process.argv[2];
  if (!out) { console.error('usage: node ops/deploy/ga-cameras.mjs <out.json>'); process.exit(2); }
  const cams = engineCameras(registryRows());
  if (!cams.length) { console.error('no licensed cameras for the engine: refusing to write an empty file'); process.exit(1); }
  writeFileSync(out, JSON.stringify(cams));
  console.log(`ga-cameras: ${cams.length} cameras from ${new Set(cams.map((c) => c.pack)).size} sources -> ${out}`);
}
