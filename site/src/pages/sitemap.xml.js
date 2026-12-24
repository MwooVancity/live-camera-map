import { pageList, buildSitemap } from '../lib/pages.mjs';
import { SITE_URL, NOINDEX_ALL } from '../config.mjs';

export function GET() {
  // Launch switch off: an empty sitemap, so no URL is offered to search engines.
  const xml = NOINDEX_ALL
    ? '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>'
    : buildSitemap(pageList(), SITE_URL).replace('</urlset>', '<url><loc>https://live.godsatlas.com/</loc></url>\n</urlset>');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
