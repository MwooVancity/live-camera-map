// Search over /search.json (pages/search.json.js). Pure: no DOM; the network only through the fetch function passed in, and only after focus().
// Not supported, and tested as such: typos. Accents and case are ignored.
import { mapUrl } from './map-params.mjs';

export const MAX_RESULTS = 10;
const FOLD = { ł: 'l', ø: 'o', đ: 'd', ı: 'i', ð: 'd', þ: 'th', æ: 'ae', œ: 'oe', ß: 'ss' }; // letters NFD cannot split
export const normalize = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[łøđıðþæœß]/g, (c) => FOLD[c]).replace(/['’`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// "seattle wa", "london uk": the words after a place may name its region or country, in full or by these codes
const CODES = { ca: 'california', wa: 'washington', or: 'oregon', tx: 'texas', ga: 'georgia', ny: 'new york', bc: 'british columbia', uk: 'united kingdom', england: 'united kingdom', usa: 'united states', us: 'united states' };
const starts = (text, t) => (' ' + text).includes(' ' + t);

// { layers: [[name, words, url]], places: [[name, where, lat, lon]] } -> rows ready to match, in order of importance
export const prepare = (d) => [
  ...d.layers.map(([name, words, url]) => ({ kind: 'Layer', name, where: '', url, norm: normalize(name), more: normalize(name + ' ' + words) })),
  ...d.places.map(([name, where, lat, lon]) => ({ kind: 'Place', name, where, url: mapUrl(lat, lon), norm: normalize(name), more: normalize(name + ' ' + where) })),
];

// Exact name, then layers by any of their words, then names that start with the query, then a word inside the name, then name + region or country.
export function search(rows, query, max = MAX_RESULTS) {
  const q = normalize(query), toks = q.split(' '), hits = [];
  if (!q) return [];
  const all = (text) => toks.every((t) => starts(text, t));
  rows.forEach((r, i) => {
    const tier = r.norm === q ? 0 : r.kind === 'Layer' ? (all(r.more) ? 1 : 9) : r.norm.startsWith(q) ? 2 : all(r.norm) ? 3
      : toks.length > 1 && starts(r.norm, toks[0]) && toks.every((t) => starts(r.more, t) || (CODES[t] && starts(r.more, CODES[t]))) ? 4 : 9;
    if (tier < 9) hits.push({ tier, i, r });
  });
  return hits.sort((a, b) => a.tier - b.tier || a.i - b.i).slice(0, max).map((h) => h.r);
}

// Nothing is fetched until focus() (the first focus of the box); one file, once. A failed fetch is tried again at the next focus.
export function createLoader(fetchFn, url = '/search.json') {
  let rows = null;
  const focus = () => (rows ||= fetchFn(url).then((r) => { if (!r.ok) throw new Error(`search: ${r.status}`); return r.json(); }).then(prepare).catch((e) => { rows = null; throw e; }));
  return { focus, query: async (q) => search(await focus(), q) };
}
