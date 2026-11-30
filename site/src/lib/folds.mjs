// Long camera lists fold: by road when the list names two or more roads, else in name order, 40 at a time. Every camera is in exactly one fold.
export const CHUNK = 40, OPEN_MAX = 24;
export function foldsOf(list, label) {
  const by = new Map();
  for (const c of list) { const k = c.road || ''; (by.get(k) || by.set(k, []).get(k)).push(c); }
  if ([...by.keys()].filter(Boolean).length > 1) {
    const out = [...by].sort((a, b) => (a[0] === '') - (b[0] === '') || b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([k, l]) => ({ name: k || 'Road not recorded', list: l }));
    return out.map((f) => ({ ...f, open: list.length <= OPEN_MAX }));
  }
  const s = [...list].sort((a, b) => label(a).localeCompare(label(b), 'en', { numeric: true })), out = [];
  if (s.length <= CHUNK) return [{ name: 'All cameras', list: s, open: s.length <= OPEN_MAX * 2 }];
  for (let i = 0; i < s.length; i += CHUNK) { const l = s.slice(i, i + CHUNK); out.push({ name: label(l[0]).slice(0, 28) + ' to ' + label(l.at(-1)).slice(0, 28), list: l, open: false }); }
  return out;
}
