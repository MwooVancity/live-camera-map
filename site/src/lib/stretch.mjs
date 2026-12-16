// A stretch of a road: the towns to choose from, in order along the road, and what lies between two of them. Pure, browser-safe.
// Positions are km along the road's best-fit line (roads.mjs), an ESTIMATE: never shown as a driving distance.
export const PAD_KM = 5;
const median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// one entry per town and region (Albany is in two states); cameras with no town are in the list but name no choice
// Caltrans fills some city fields with a placeholder ("Xxx") or a street/ramp ("Baseline St Onramp", "E. Fifth St"): not a town, never a choice (plan: /roads/i-210/ "Xxx (1)").
export const notTown = (s) => /^x+$/i.test(s.trim()) || /\b(st|ave|rd|blvd|dr|onramp|offramp|ramp|exit)\.?$/i.test(s.trim());
export function stretchTowns(cams, along) {
  const by = new Map();
  for (const c of cams) if (c.city && !notTown(c.city)) { const k = c.regionSlug + '|' + c.city; (by.get(k) || by.set(k, []).get(k)).push(c); }
  const seen = new Map(); for (const k of by.keys()) { const n = k.split('|')[1]; seen.set(n, (seen.get(n) || 0) + 1); }
  return [...by].map(([key, l]) => ({ key, name: l[0].city + (seen.get(l[0].city) > 1 ? ', ' + l[0].regionName : ''), at: +median(l.map(along)).toFixed(1), n: l.length, ca: l[0].regionSlug === 'california' }))
    .sort((a, b) => a.at - b.at || (a.key < b.key ? -1 : 1));
}
// either order of the two towns gives the same stretch; bad positions are never inside
export function inStretch(at, a, b) { return [at, a, b].every(Number.isFinite) && at >= Math.min(a, b) - PAD_KM && at <= Math.max(a, b) + PAD_KM; }
