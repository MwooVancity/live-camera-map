// Page list and sitemap (no Astro here, so tests can read it).
import { LAYERS, layerPage } from './layers.mjs';

export const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Every page: { route, kind, indexable, lastmod }.
export function pageList() {
  const out = [
    { route: '/', kind: 'home', indexable: true, lastmod: '2026-12-20' },
    { route: '/map/', kind: 'map', indexable: true, lastmod: '2026-12-20' },
    { route: '/sources/', kind: 'sources', indexable: true, lastmod: '2026-12-20' },
    { route: '/globe/', kind: 'explainer', indexable: true, lastmod: '2026-12-20' },
    { route: '/argos-atlas-alternative/', kind: 'explainer', indexable: true, lastmod: '2026-12-20' }, // owner 2026-12-06: indexed
    { route: '/layers/', kind: 'layers', indexable: true, lastmod: '2026-12-20' },
    ...LAYERS.map((l) => ({ route: layerPage(l), kind: 'layers', indexable: true, lastmod: '2026-12-20' })),
    { route: '/about/', kind: 'about', indexable: true, lastmod: '2026-12-20' },
    { route: '/privacy/', kind: 'privacy', indexable: true, lastmod: '2026-12-20' }, // site/tests/privacy.test.mjs fails when its facts change
  ];
  return out;
}

export function buildSitemap(pages, siteUrl) {
  const rows = pages.filter((p) => p.indexable).map((p) => `<url><loc>${siteUrl}${p.route}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}
