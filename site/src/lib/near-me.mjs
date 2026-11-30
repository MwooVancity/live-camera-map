// What is listed around one point. Pure, browser-safe. Each set: { id, title, km, max, asof, maxH, rows: [[text, url|'', lat, lon]] }.
// Beats Argos by: cameras, closures, fires, quakes and air quality around one place on one page; the position never leaves the browser.
import { distKm } from './geo.mjs';

// A set older than its limit is not answered from at all: 'old' is not the same as 'none near you'.
export function around(sets, p, now = new Date()) {
  return sets.map((s) => {
    // box = [south, west, north, east] the set covers; outside it the honest answer is 'not covered', never 'none'
    if (s.box && !(p.lat >= s.box[0] && p.lon >= s.box[1] && p.lat <= s.box[2] && p.lon <= s.box[3])) return { ...s, rows: [], state: 'outside' };
    const t = Date.parse(s.asof);
    if (s.maxH !== null && !(Number.isFinite(t) && now - t <= s.maxH * 36e5)) return { ...s, rows: [], state: 'old' };
    const rows = s.rows.filter((r) => Number.isFinite(r[2]) && Number.isFinite(r[3])).map((r) => ({ text: r[0], url: r[1], km: distKm(p.lat, p.lon, r[2], r[3]) })).filter((r) => r.km <= s.km).sort((a, b) => a.km - b.km || (a.text < b.text ? -1 : 1)).filter((x, i, l) => l.findIndex((y) => y.text === x.text && y.url === x.url) === i); // one row per same words and link, the nearest
    return { ...s, total: rows.length, rows: rows.slice(0, s.max), state: rows.length ? 'some' : 'none' };
  });
}
// Typed place: "47.6, -122.3" only; anything else is not a position (the search box handles names).
export function parsePoint(text) {
  const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(String(text ?? ''));
  return m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180 ? { lat: +m[1], lon: +m[2] } : null;
}
// Same closure listed many times (one entry per lane or night): one row, every end time kept. Rows that differ in any word stay apart.
export function mergeSame(list, key, end) {
  const by = new Map();
  for (const i of list) { const k = key(i); if (!by.has(k)) by.set(k, { ...i, ends: [] }); const e = end(i); if (!by.get(k).ends.includes(e)) by.get(k).ends.push(e); by.get(k).copies = (by.get(k).copies || 0) + 1; }
  return [...by.values()];
}
