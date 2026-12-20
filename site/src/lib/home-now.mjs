// The newest still of our own globe, used on the home page and as the share picture.
// Newest still in site/public/globe-shots (quakes-YYYY-MM-DD.webp, written by ops/reports/globe-shot.mjs); date from its name.
export function newestShot(names) {
  const n = names.filter((x) => /^quakes-\d{4}-\d{2}-\d{2}\.webp$/.test(x)).sort().pop();
  if (!n) return null;
  const d = new Date(n.slice(7, 17) + 'T00:00:00Z');
  return { src: '/globe-shots/' + n, date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) };
}
