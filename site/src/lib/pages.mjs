// Pure helpers (no Astro): page list, sitemap, hazard cards. Camera, road, corridor and pass pages were deleted 2026-12-20 (owner: "We can delete"): the engine's globe shows cameras.
import { GUIDES } from './guides.mjs';

export const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Every page except the one-layer pages (lib/layer-single.mjs): { route, kind, indexable, lastmod }.
export function pageList(registryDate) {
  const out = [
    { route: '/', kind: 'home', indexable: true, lastmod: registryDate },
    { route: '/map/', kind: 'map', indexable: true, lastmod: registryDate },
    { route: '/sources/', kind: 'sources', indexable: true, lastmod: registryDate },
    { route: '/globe/', kind: 'explainer', indexable: true, lastmod: '2026-12-20' },
    { route: '/argos-atlas-alternative/', kind: 'explainer', indexable: true, lastmod: '2026-12-20' }, // owner 2026-12-06: indexed
    { route: '/layers/', kind: 'layers', indexable: true, lastmod: '2026-11-30' },
    ...['weather', 'hazards', 'space', 'airspace', 'infrastructure', 'sea-and-outdoors', 'cyclones', 'radio', 'news', 'ships', 'flights', 'air-quality', 'trains', 'bike-share', 'fuel-france'].map((x) => ({ route: `/layers/${x}/`, kind: 'layers', indexable: true, lastmod: '2026-11-30' })),
    { route: '/about/', kind: 'about', indexable: true, lastmod: '2026-12-20' },
    { route: '/privacy/', kind: 'privacy', indexable: true, lastmod: '2026-12-20' }, // site/tests/privacy.test.mjs fails when its facts change
  ];
  if (GUIDES.length) out.push({ route: '/guides/', kind: 'guides-hub', indexable: true, lastmod: GUIDES.map((g) => g.date).sort().at(-1) });
  for (const g of GUIDES) out.push({ route: `/guides/${g.slug}/`, kind: 'guide', indexable: true, lastmod: g.date });
  return out;
}

export function buildSitemap(pages, siteUrl) {
  const rows = pages.filter((p) => p.indexable).map((p) => `<url><loc>${siteUrl}${p.route}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

// Hazards hub (DESIGN.md 4/5, order item 4): four live cards, each one fact from its own feed with the feed's own time, linking to its layer page.
// A feed that is too old shows its last good value with LAST GOOD and its time (owner 12-16, same as the home cards); UNAVAILABLE only when there was never a value. Never a zero, never an invented time.
import { freshPart } from './layer-pages.mjs';
import { LAYER_PAGES, layerPageRoute } from './layer-single.mjs';
const lp = (id) => layerPageRoute(LAYER_PAGES.find((p) => p.id === id));
export function hazardCards(parts, now) {
  const card = (id, name, href, what, fact) => {
    const fresh = freshPart(parts, id, now), p = fresh || parts?.[id]; // layers.json keeps a failed part's old rows: the raw part is the last good value
    const f = p?.rows?.length ? fact(p) : fresh && !fresh.stale && id === 'cyclones' ? 'No active storms with an advisory' : null; // "no storms" only from a fresh feed
    return { id, name, href, what, fact: f, asof: f ? (p.asof || p.fetchedAt || null) : null, state: !f ? 'unavailable' : fresh && !fresh.stale ? 'live' : 'stale' };
  };
  const k = (x) => x.toLocaleString('en-US');
  return [
    card('quakes', 'Earthquakes', lp('quakes'), 'Every earthquake of the past day, from the USGS.', (p) => { const q = p.rows.filter((r) => Number.isFinite(r.mag)).sort((a, b) => b.mag - a.mag)[0]; return q ? `M ${q.mag.toFixed(1)} strongest: ${q.place}` : null; } /* 12-18 review: a row with no magnitude never crashes or prints NaN */),
    card('fires', 'Wildfires', lp('fires'), 'Mapped US wildfires with size and containment.', (p) => `${k(p.rows.filter((r) => r.contained !== 100).length)} US wildfires not reported fully contained`),
    card('alerts', 'Weather alerts', '/layers/weather/', 'US weather alerts in force, from the National Weather Service.', (p) => `${k(p.total ?? p.rows.length)} US weather alerts in force`),
    card('cyclones', 'Hurricanes and cyclones', lp('cyclones'), 'Tropical storms with an official advisory.', (p) => `${k(p.rows.length)} active storm${p.rows.length === 1 ? '' : 's'}`),
  ];
}
