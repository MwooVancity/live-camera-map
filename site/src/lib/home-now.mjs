// Home page only: "Happening now" cards and the hero globe still.
// No node imports: the page's browser script uses ago().

export const ago = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)); return m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };

// 12-16 owner: a missing or stale feed shows its last good value with its age; UNAVAILABLE only when there was never a value.
// layers.json keeps a failed part's old rows (ops/importers/layers.mjs), so the raw part IS the last good value.
export function nowCard(parts, fresh, id, fact, now = Date.now()) {
  const f = fresh || parts[id], p = f?.rows?.length ? f : null;
  const time = p && (p.asof || p.fetchedAt), t = Date.parse(time);
  return { fact: p ? fact(p) : null, time, stale: !!p && (!fresh || !!fresh.stale), age: Number.isFinite(t) ? ago(now - t) : '' };
}

// Newest still in site/public/globe-shots (quakes-YYYY-MM-DD.webp, written by ops/reports/globe-shot.mjs); date from its name.
export function newestShot(names) {
  const n = names.filter((x) => /^quakes-\d{4}-\d{2}-\d{2}\.webp$/.test(x)).sort().pop();
  if (!n) return null;
  const d = new Date(n.slice(7, 17) + 'T00:00:00Z');
  return { src: '/globe-shots/' + n, date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) };
}
