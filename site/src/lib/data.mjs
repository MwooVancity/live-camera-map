// Loads the registry (build runs from site/). Every number on every page comes from countsBy.
// The registry holds every source (cameras.json), so a page about one region filters by regionSlug first.
import { addViews } from './labels.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { countsBy } from '../../../ops/importers/lib/registry.mjs';
import { enrich } from './places-assign.mjs';

export { countsBy };

const dir = process.env.REGISTRY_DIR || resolve(process.cwd(), '../data/camera-registry');
const read = (f) => JSON.parse(readFileSync(resolve(dir, f), 'utf8'));
const readOpt = (f) => (existsSync(resolve(dir, f)) ? read(f) : null);

// cities and WA/OR roads filled from the gazetteer for lists with no city field (lib/places-assign.mjs)
// Finnish road codes from Fintraffic (vt4, kt50, st101) read as raw codes (critic 12-17): show Finland's road class
// in English (Finnish Transport Infrastructure Agency names) and keep the code people search for.
const FI_ROAD = { vt: 'National road', kt: 'Main road', st: 'Regional road', yt: 'Connecting road' };
export const roadText = (r) => { const m = /^(vt|kt|st|yt)(\d+)$/.exec(r || ''); return m ? `${FI_ROAD[m[1]]} ${m[2]} (${m[1]} ${m[2]})` : r; };
export const cameras = addViews(enrich(read('cameras.json'), JSON.parse(readFileSync(resolve(process.cwd(), '../data/places.json'), 'utf8')).places)).map((c) => (c.regionSlug === 'finland' && c.road ? { ...c, road: roadText(c.road) } : c));
export const sources = read('sources.json');
export const report = read('import-report.json'); // Caltrans (districts)
export const bcReport = readOpt('import-report-drivebc.json'); // DriveBC (null until the BC importer has run)

// One date per region: a region's pages say when THAT region's list was imported, never another region's newer date.
export const registryDateOf = (region) => cameras.filter((c) => c.regionSlug === region).map((c) => c.lastSeen).filter(Boolean).sort().at(-1)?.slice(0, 10) ?? null;
export const regionDates = Object.fromEntries([...new Set(cameras.map((c) => c.regionSlug))].map((r) => [r, registryDateOf(r)]));
export const registryDate = cameras.map((c) => c.lastSeen).filter(Boolean).sort().at(-1)?.slice(0, 10) ?? null; // newest of all (hubs, sitemap)
export const sourceOf = (id) => sources.find((s) => s.id === id);
export const loadedDistricts = Object.entries(report.perDistrict).filter(([, v]) => v.ok).map(([d]) => d);
export const failedDistricts = Object.entries(report.perDistrict).filter(([, v]) => !v.ok).map(([d]) => d);

// River cameras (sources.json names them "river cameras": MLIT Japan, Taiwan WRA) watch rivers, not roads, so every headline counts them apart.
const RIVER = new Set(sources.filter((s) => /river cameras/i.test(s.name)).map((s) => s.id));
export const isRiver = (c) => RIVER.has(c.sourceId);
// What a count of these cameras may be called.
export const camWord = (list) => { const r = list.filter(isRiver).length; return !r ? 'traffic cameras' : r === list.length ? 'river cameras' : 'traffic and river cameras'; };
export const splitCount = (list) => { const river = list.filter(isRiver).length; return { traffic: list.length - river, river }; };
// " and 1054 river cameras" or '': the one tail every headline appends after its traffic count.
export const riverTail = (list) => { const r = splitCount(list).river; return r ? ` and ${r} river camera${r === 1 ? '' : 's'}` : ''; };
