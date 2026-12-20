// Small shared helpers: safe JSON files, our User-Agent, and which country a camera region is in.
// The camera importers were deleted 2026-12-20 (owner: "We are literally just the engine"): data/camera-registry/cameras.json is a saved
// list of 2026-12-14. ops/deploy/ga-cameras.mjs adds part of it to the globe's camera layer, next to the engine's own cameras.
import { readFileSync, renameSync, existsSync, mkdirSync, openSync, writeSync, fsyncSync, closeSync, unlinkSync } from 'node:fs';
import { dirname } from 'node:path';

export const UA = 'NearbyCams-build'; // generic on purpose: no email, no name

const COUNTRIES = [
  ['US', 'united-states', 'United States', ['california', 'iowa', 'georgia', 'idaho', 'utah', 'arizona', 'wisconsin', 'alaska', 'ohio', 'louisiana', 'texas', 'maryland', 'oregon', 'delaware', 'king-county', 'texas-highways', 'washington-state']],
  ['CA', 'canada', 'Canada', ['british-columbia', 'quebec-capitale-nationale', 'bas-saint-laurent-gaspesie-iles-de-la-madeleine', 'estrie', 'outaouais', 'saguenay-lac-saint-jean', 'nord-du-quebec', 'montreal', 'abitibi-temiscamingue', 'cote-nord', 'chaudiere-appalaches', 'mauricie-centre-du-quebec', 'monteregie', 'laurentides-lanaudiere', 'laval', 'toronto', 'calgary', 'manitoba', 'new-brunswick', 'montreal-city']],
  ['FI', 'finland', 'Finland', ['finland']],
  ['HK', 'hong-kong', 'Hong Kong', ['hong-kong']],
  ['IS', 'iceland', 'Iceland', ['iceland']],
  ['GB', 'united-kingdom', 'United Kingdom', ['london']],
  ['AU', 'australia', 'Australia', ['new-south-wales']],
  ['TW', 'taiwan', 'Taiwan', ['taiwan', 'taiwan-rivers']],
  ['SG', 'singapore', 'Singapore', ['singapore']],
  ['IT', 'italy', 'Italy', ['a22-brennero']],
  ['ES', 'spain', 'Spain', ['madrid', 'catalonia']],
  ['LU', 'luxembourg', 'Luxembourg', ['luxembourg']],
  ['CO', 'colombia', 'Colombia', ['medellin']],
  ['JP', 'japan', 'Japan', ['japan-rivers']],
  ['EE', 'estonia', 'Estonia', ['tallinn', 'estonia-roads']],
  ['NO', 'norway', 'Norway', ['norway']],
];
const BY_REGION = new Map(COUNTRIES.flatMap(([countryCode, countrySlug, countryName, regions]) => regions.map((r) => [r, { countryCode, countrySlug, countryName }])));
export const countryOf = (regionSlug) => BY_REGION.get(regionSlug) || null;

// Camera sources that came from the engine's own camera sets: the engine shows them itself, so the globe file leaves them out.
export const ENGINE_PACK_IDS = ['odot-tripcheck', 'mlit-river', 'tallinn-ristmikud', 'tarktee-cameras', 'catalonia-transit', 'delaware-deldot', 'king-county-roads', 'txdot-its', 'wsdot-cameras', 'vegvesen-cameras', 'montreal-osm-cameras', 'nsw-live-traffic'];

export function writeJsonAtomic(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`; // unique: two runs never share a temp file
  const fd = openSync(tmp, 'w');
  try { writeSync(fd, JSON.stringify(data, null, 1) + '\n'); fsyncSync(fd); } finally { closeSync(fd); } // flushed before the rename
  for (let i = 0; ; i++) {
    try { renameSync(tmp, path); return; } catch (e) {
      if (i >= 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) { try { unlinkSync(tmp); } catch { /* already gone */ } throw e; }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50 * (i + 1)); // Windows: a scanner or reader may hold the target for a moment
    }
  }
}

export function readJsonOrNull(path) {
  try { return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null; } catch { return null; }
}
