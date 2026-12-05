import { SITE_URL, NOINDEX_ALL } from '../config.mjs';

export function GET() {
  // Hidden mode allows crawling on purpose: Google must fetch a page to read its noindex; a Disallow lets bare URLs show without it (ChatGPT review 2026-12-05).
  const body = NOINDEX_ALL ? 'User-agent: *\nAllow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
}
