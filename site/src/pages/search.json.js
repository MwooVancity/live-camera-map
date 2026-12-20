// The one file the search box reads: every layer page, every map layer, and 7,000+ cities worldwide (data/places.json, Natural Earth,
// public domain, most important first). A city opens the globe there.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LAYERS } from '../lib/layers.mjs';
import { LAYER_PAGES, layerPageRoute } from '../lib/layer-single.mjs';

const country = new Intl.DisplayNames(['en'], { type: 'region' });
const countryName = (cc) => { try { return country.of(cc); } catch { return ''; } }; // Natural Earth marks a few disputed places '-99'

export function searchData() {
  const { places } = JSON.parse(readFileSync(resolve(process.cwd(), '../data/places.json'), 'utf8'));
  return {
    layers: [...LAYER_PAGES.map((p) => [p.h1, p.words || '', layerPageRoute(p)]), ...LAYERS.map((l) => [l.name, l.words || '', l.page])],
    places: places.map(([name, lat, lon, region, cc]) => [name, [region !== name && region, countryName(cc)].filter(Boolean).join(', '), lat, lon]),
  };
}
export const GET = () => new Response(JSON.stringify(searchData()), { headers: { 'Content-Type': 'application/json' } });
