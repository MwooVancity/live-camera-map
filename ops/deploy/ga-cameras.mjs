// G15 (docs/chatgpt-prompts/actions.json): our licensed camera registry into the live engine's CCTV layer.
// The engine reads extra cameras from CCTV_SOURCES_FILE (gev/server/providers/cctv/catalog.js loadSourcesFromFile) and,
// once that file has rows, STOPS loading its own packs unless CCTV_FORCE_AUSTIN=1 (same file, needsLiveSources).
// docker-compose.preview.yml runs this inside the gev container before the build and sets both variables.
// Usage: node ops/deploy/ga-cameras.mjs <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRows, PERMISSION_ROW } from '../exports/camera-exports.mjs';
import { GEV_PACKS } from '../importers/lib/gevpacks.mjs';
import { isEnabled } from '../../tests/licensing/gate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

// Default safety ceiling of cctvSources; engineCameras passes ENGINE_FILE_CAP.
export const CAMERA_CAP = 40000;
// Registry rows in the shape of GEV's GET /api/cctv/sources. sourceKind 'quebec-*' = GEV asks for no frame and shows the credit plus
// a link to sourceUrl (cctv/model.js isBrowserOverlayCamera); no url/snapshotUrl is written; http-only rows are left out.
export function cctvSources(rows, cap = CAMERA_CAP) {
  const lanes = new Map();
  for (const r of rows) if (String(r.official_url).startsWith('https://')) (lanes.get(r.source_id) || lanes.set(r.source_id, []).get(r.source_id)).push(r);
  const picked = [], queues = [...lanes.values()];
  for (let i = 0; picked.length < cap && queues.some((q) => i < q.length); i++) for (const q of queues) if (i < q.length && picked.length < cap) picked.push(q[i]); // round-robin, like GEV's cap.js: a cap thins every source, drops none
  return {
    trimmedPacks: [],
    sources: picked.map((r) => ({
      id: r.camera_id, pack: r.source_id, name: r.name, city: r.city || r.region, cityId: '', provider: r.source_name,
      lat: r.lat, lon: r.lon, feedType: 'image', sourceKind: 'quebec-link-only', sourceUrl: r.official_url, browserMediaUrl: '',
      headingConfidence: 'low', license: r.licence, credit: r.attribution, groundHeights: null,
    })),
  };
}

// The map shows what the directory already lists as links. The downloadable-list gate (buildRows) is stricter, so two groups
// are opened for the map only, and the downloads stay as they are: GEV's usable packs that have no permission row (owner rule
// 2026-11-26 "GEV SAYS USABLE = USE IT") and Georgia 511 while its owner-approval row (2026-11-25, link-only) stays enabled.
export function mapOnlySources(perms, now = new Date()) {
  const rowed = new Set(perms.map((p) => p.id));
  const open = new Set(GEV_PACKS.map((p) => p.sourceId).filter((id) => !rowed.has(PERMISSION_ROW[id] || id)));
  for (const [row, src] of [['georgia-511-cameras', 'georgia-511'], ['idaho-511-cameras', 'idaho-511'], ['udot-cameras', 'udot-traffic'], ['az-511-cameras', 'az-511'], ['wi-511-cameras', 'wi-511'], ['ak-511-cameras', 'ak-511'], ['mb-511-cameras', 'mb-511'], ['nb-511-cameras', 'nb-511'], ['ohgo-cameras', 'ohgo']]) if (isEnabled(perms.find((p) => p.id === row), now)) open.add(src); // owner-approved link-only rows (2026-11-25, 2026-12-06)
  return open;
}
export function registryRows(root = ROOT) {
  const j = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
  const c = j('data/camera-registry/cameras.json'), s = j('data/camera-registry/sources.json');
  const perms = j('data/source-permissions.json').sources;
  return buildRows(c.cameras || c, s.sources || s, {}, perms, new Date(), NaN, mapOnlySources(perms)).rows;
}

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
