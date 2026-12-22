// The home page list: every engine layer, read from the pinned engine at build time, so a new layer appears by itself.
// Each row is the engine's own share link with that one layer on. Nothing is injected into the engine.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LAYERS, PLACES } from './layers.mjs';

export const NOT_LISTED = ['bhote-koshi-2026', 'bhote-koshi-locator', 'military-awareness']; // the engine's own layer panel has no row for them
const GROUPS = {
  Movement: ['satellites', 'flights', 'military', 'ais-live-vessels', 'traffic', 'transit', 'rail', 'bikeshare'],
  Cameras: ['cctv', 'street-level'],
  Events: ['rocket-launches', 'earthquakes', 'local-firms', 'fire-perimeters', 'gnss-integrity', 's2-ghostmaps', 'shipwrecks', 'news'],
  Weather: ['weather-radar', 'weather-satellite', 'weather-lightning', 'weather-cyclones', 'wind', 'air-quality'],
  Places: ['alpr-cameras', 'military-installations', 'drone-airspace', 'local-datacenters', 'telegeography-submarine-cables', 'local-dams', 'sea-marks', 'ski-pistes', 'wildlife-sightings'],
}; // a layer in none of these shows under More

// The whole link: the engine ignores one without lat and lon, and a missing view setting takes an old default (hidden HUD).
// Recent Imagery stays off without an area (live, 12-22): a box over its start place, degrees x 100000
const BOX = '&lo=1.w.-12320000_1.s.4924000_1.e.-12304000_1.n.4932000';
export const homeHref = ({ token, at: [lat, lon, alt] = [39.5, -99.1, 23000000] }) =>
  `https://live.godsatlas.com/#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&bloom=0&sharpen=1&bi=0&bv=2&si=49&hud=tactical&hv=1&dm=DENSE&dd=75&da=weighted&kf=7&ko=1&cr=0&sc=1&scf=100&map=esri-imagery&l=${token}${token === '1' ? BOX : ''}`;

export async function homeGroups(gev = resolve(process.cwd(), '../gev')) {
  const read = (f) => readFileSync(resolve(gev, 'src', f), 'utf8');
  // the engine's own registry object, not a text match: a row written another way cannot drop out unseen
  const { LAYER_STATE_REGISTRY: rows } = await import(/* @vite-ignore */ pathToFileURL(resolve(gev, 'src/data/layerState.js')).href);
  if (rows.length < 30) throw new Error(`only ${rows.length} engine layers found: the engine's registry changed shape`);
  const names = {};
  // LAYER_NAME_KEYS comes first in the file, PANEL_LABEL_KEYS (what the engine's panel shows) after it and wins
  for (const m of read('ui/layerNames.js').matchAll(/^\s*'?([a-z0-9-]+)'?:\s*msg\((['"])(.*?)\2\),/gm)) names[m[1]] = m[3];
  const nameless = rows.filter((r) => !NOT_LISTED.includes(r.id) && !names[r.id]).map((r) => r.id);
  if (nameless.length) throw new Error(`no engine name read for: ${nameless.join(', ')}`);
  const layer = ({ id, token }) => ({ id, name: names[id], href: homeHref({ token, at: PLACES[id] || LAYERS.find((l) => l.id === id)?.at }) });
  const listed = rows.filter((r) => !NOT_LISTED.includes(r.id));
  const grouped = new Set(Object.values(GROUPS).flat());
  return Object.entries({ ...GROUPS, More: listed.map((r) => r.id).filter((id) => !grouped.has(id)) })
    .map(([title, ids]) => ({ title, layers: ids.map((id) => listed.find((r) => r.id === id)).filter(Boolean).map(layer) }))
    .filter((g) => g.layers.length);
}
