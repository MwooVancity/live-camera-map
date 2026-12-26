// Page list and sitemap (no Astro here, so tests can read it). "/" and every removed address forward to the engine (public/_redirects).
export function pageList() {
  return ['sources', 'about', 'privacy', 'iceland-ring-road'].map((k) => ({ route: `/${k}/`, kind: k, indexable: true, lastmod: k === 'iceland-ring-road' ? '2026-12-26' : '2026-12-21' }));
}

export function buildSitemap(pages, siteUrl) {
  const rows = pages.filter((p) => p.indexable).map((p) => `<url><loc>${siteUrl}${p.route}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}
