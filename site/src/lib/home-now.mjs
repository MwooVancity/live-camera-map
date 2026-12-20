// The newest still of our own globe (site/public/globe-shots/home-YYYY-MM-DD.webp, taken by ops/reports/globe-shot.mjs): the home page and the share picture.
export function newestShot(names) {
  const n = names.filter((x) => /^home-\d{4}-\d{2}-\d{2}\.webp$/.test(x)).sort().pop();
  if (!n) return null;
  const d = new Date(n.slice(5, 15) + 'T00:00:00Z');
  return { src: '/globe-shots/' + n, small: '/globe-shots/' + n.replace('.webp', '-800.webp'), date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) };
}
