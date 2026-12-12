// External vite config for the static map build: GEV's own config, plus one thing. Run with cwd = the GEV checkout:
//   npx vite build --config <this file>      (GEV_DIR = absolute path of that checkout)
// GEV compiles the Bhote Koshi coordinates (CC BY-NC 4.0, mustNotShip: gev/public/events/bhote-koshi-2026/README.md) into the main
// bundle, so deleting events/ is not enough. Those two data modules are swapped for empty stand-ins at load time; no file in gev/ changes.
// build-static-map.mjs fails the deploy if the data is still in the output (also if GEV renames these modules).
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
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

// Our layers as engine Data Library entries (ops/deploy/engine-layers.mjs writes engine-entries.json; a test keeps it current).
// Appended to the engine's catalog and ledger in memory at build time; the engine validates them like its own.
export const addOurLayers = (file = new URL('./engine-entries.json', import.meta.url)) => ({
  name: 'ga-engine-layers',
  enforce: 'pre',
  transform(code, id) {
    if (!id.split('?')[0].replace(/\\/g, '/').endsWith('/src/library/catalog.js')) return null;
    const { entries, ledger } = JSON.parse(readFileSync(file, 'utf8'));
    const a = 'const validated = validateLibraryCatalog(LIBRARY_MANIFESTS);', b = 'ledgerRows.map(';
    if (!code.includes(a) || !code.includes(b)) throw new Error('ga-engine-layers: engine catalog.js changed shape; update addOurLayers');
    return code.replace(a, `const validated = validateLibraryCatalog([...LIBRARY_MANIFESTS, ...${JSON.stringify(entries)}]);`)
      .replace(b, `[...ledgerRows, ...${JSON.stringify(ledger)}].map(`);
  },
});

// R4c: our layers' pictures in the engine card. The Data Library manifest has no image field (DISPLAY_KEYS, gev/src/library/manifest.js),
// so our features carry `photo` (https, straight from the source) and the card's existing photo hero shows it. In memory at build time; gev/ unchanged.
export const PHOTO_PATCHES = {
  '/src/data/entityContext.js': [['    photo: cardPhoto(dataManager, layerId, record),', '    photo: cardPhoto(dataManager, layerId, record) || gaPhoto(layerId, record, stored),'],
    ['export function describeEntity(', "function gaPhoto(layerId, ...recs) {\n  if (!/(^|[:/])ga-/.test(String(layerId))) return null;\n  for (const r of recs) { const p = r?.properties || r; const src = typeof p?.photo === 'string' ? p.photo : '';\n    if (/^https:\\/\\/\\S+$/.test(src)) return { src, link: /^https:\\/\\//.test(p.link || '') ? p.link : '', photographer: '', licence: '', ga: true }; }\n  return null;\n}\n\nexport function describeEntity("]],
  '/src/ui/views/panels/EntityCard.vue': [["if (card.value?.kind === 'vessel' && photoAvailable.value) return 'photo';", "if ((card.value?.kind === 'vessel' || card.value?.photo?.ga) && photoAvailable.value) return 'photo';"]],
};
export const addPhotoHero = () => ({
  name: 'ga-photo-hero',
  enforce: 'pre',
  transform(code, id) {
    const path = id.split('?')[0].replace(/\\/g, '/'), hit = Object.keys(PHOTO_PATCHES).find((k) => path.endsWith(k));
    if (!hit) return null;
    for (const [a, b] of PHOTO_PATCHES[hit]) { if (!code.includes(a)) throw new Error(`ga-photo-hero: engine ${hit} changed shape; update PHOTO_PATCHES`); code = code.replace(a, b); }
    return code;
  },
});

export default async (env) => {
  const gev = process.env.GEV_DIR || process.cwd();
  const base = (await import(pathToFileURL(join(gev, 'server/standalone/vite.config.js')).href)).default;
  const config = await (typeof base === 'function' ? base(env) : base);
  return { ...config, plugins: [stubRestricted(), addOurLayers(), addPhotoHero(), ...(config.plugins || [])] };
};
