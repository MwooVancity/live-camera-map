// External vite config for the live map build (docker-compose.preview.yml): GEV's own config, plus two things (restricted data stubbed, the military source left out). Run with cwd = the GEV checkout:
//   npx vite build --config <this file>      (GEV_DIR = absolute path of that checkout)
// GEV compiles the Bhote Koshi coordinates (CC BY-NC 4.0, mustNotShip: gev/public/events/bhote-koshi-2026/README.md) into the main
// bundle, so deleting events/ is not enough. Those two data modules are swapped for empty stand-ins at load time; no file in gev/ changes.
// rebrand-dist.mjs fails the container build if the data is still in the output (also if GEV renames these modules).
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const STUBS = {
  // Two dummy points at 0,0: callers read route[0], route.at(-1) and route[i + 1].
  '/src/data/bhoteKoshiFloodPath.js': 'export const BHOTE_KOSHI_FLOOD_PATH = Object.freeze([Object.freeze([0, 0]), Object.freeze([0, 0.001])]);\n',
  // The Nepal flood story itself (non-commercial data): GEV's recipes skip a pack that expands to null, so the story is not offered.
  '/src/scenes/nepalEvidencePack.js': 'export function expandNepalEvidencePack() { return null; }\n',
  '/src/data/bhoteKoshiIncidentPlaces.js': 'export const INCIDENT_OVERVIEW_PLACES = Object.freeze([]);\nexport const INCIDENT_OVERVIEW_HOLD_SEC = 11;\n',
};

export const stubRestricted = () => ({
  name: 'wtc-stub-restricted-data',
  enforce: 'pre',
  load(id) {
    const path = id.split('?')[0].replace(/\\/g, '/');
    const hit = Object.keys(STUBS).find((k) => path.endsWith(k));
    return hit ? STUBS[hit] : null;
  },
});

// Mike 2026-12-20, yes: adsb.lol never answers the engine, and the engine starts Military Flights by itself, so every visitor saw a red LOAD FAILED.
// The engine lets a host leave a source out (null = "not configured", src/app/sourceComposition.js); it then never starts that layer. One line, built copy only.
// If an engine update moves the line the build goes on unchanged and tests/immutability/pin-update.test.mjs turns red.
export const SOURCES_FILE = '/src/standalone/layerSources.js', MILITARY_LINE = 'military: createMilitarySource(),';
export const leaveOutMilitary = () => ({
  name: 'ga-leave-out-military',
  enforce: 'pre',
  transform(code, id) {
    if (!id.split('?')[0].replace(/\\/g, '/').endsWith(SOURCES_FILE)) return null;
    return code.includes(MILITARY_LINE) ? { code: code.replace(MILITARY_LINE, 'military: null,'), map: null } : null;
  },
});

export default async (env) => {
  const gev = process.env.GEV_DIR || process.cwd();
  const base = (await import(pathToFileURL(join(gev, 'server/standalone/vite.config.js')).href)).default;
  const config = await (typeof base === 'function' ? base(env) : base);
  return { ...config, plugins: [stubRestricted(), leaveOutMilitary(), ...(config.plugins || [])] };
};
