// One point per half-degree square that holds a camera: [name, url, lat, lon]. Used by "cameras near me" (home) and /near/.
import { mapUrl } from './search-index.mjs';
import { centreOf } from './area.mjs';
import { curatedPlaces, cityRoute } from './pages.mjs';
export function nearCells(cameras) {
const places = curatedPlaces(cameras);
const paged = new Set(places.map((p) => p.region + '|' + p.city));
const cells = new Map();
for (const c of cameras) { const k = `${Math.round(c.lat * 2)},${Math.round(c.lon * 2)},${c.regionSlug}`; (cells.get(k) || cells.set(k, []).get(k)).push(c); }
return [...cells.values()].map((l) => { const at = centreOf(l); 
  // the cell's biggest city with a page: a plain list that loads at once; otherwise the map at that spot
  const tally = new Map(); for (const c of l) if (paged.has(c.regionSlug + '|' + c.city)) tally.set(c.city, (tally.get(c.city) || 0) + 1);
  const top = [...tally].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
  return top ? [`${top[0]} traffic cameras`, cityRoute(l[0].regionSlug, top[0]), +at.lat.toFixed(3), +at.lon.toFixed(3)] : [`${l.length} camera${l.length === 1 ? '' : 's'} in ${l[0].regionName} (open on the map)`, mapUrl(at.lat, at.lon), +at.lat.toFixed(3), +at.lon.toFixed(3)]; });
}
