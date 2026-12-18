// Home page only: "Happening now" cards and the hero globe still.
// No node imports: the page's browser script uses ago().

// Engine words (gev/src/ui/contextTime.js:10-17 contextAge): s under 60 s, min under 60 min, h under 48 h, else d.
export const ago = (ms) => { const s = Math.max(0, Math.round(ms / 1000)), m = Math.round(s / 60), h = Math.round(m / 60); return s < 60 ? `${s} s ago` : m < 60 ? `${m} min ago` : h < 48 ? `${h} h ago` : `${Math.round(h / 24)} d ago`; };

// 12-16 owner: a missing or stale feed shows its last good value with its age; UNAVAILABLE only when there was never a value.
// layers.json keeps a failed part's old rows (ops/importers/layers.mjs), so the raw part IS the last good value.
export function nowCard(parts, fresh, id, fact, now = Date.now()) {
  // 12-18 code review: a fresh feed that lists nothing right now (no storms, no alerts) is 'none', not UNAVAILABLE
  if (fresh && Array.isArray(fresh.rows) && !fresh.rows.length && !fresh.stale) return { fact: null, none: true, time: fresh.asof || fresh.fetchedAt, stale: false, age: '' };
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
