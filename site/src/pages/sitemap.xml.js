import { cameras, registryDate, regionDates } from '../lib/data.mjs';
import { pageList, curatedPlaces, curatedRoads, buildSitemap } from '../lib/pages.mjs';
import { loadCorridors } from '../lib/corridors.mjs';
import { SITE_URL, NOINDEX_ALL } from '../config.mjs';
import { loadLayers } from '../lib/layer-pages.mjs';
import { LAYER_PAGES, layerPage, layerPageRoute, layerIndexable } from '../lib/layer-single.mjs';

// one-layer pages that were built (enough rows today), same rule as their page file
const singlePages = () => { const parts = loadLayers(), cams = cameras.filter((c) => !c.regionSlug.endsWith('-rivers')); return LAYER_PAGES.map((p) => ({ p, d: layerPage(p, parts, cams) })).filter((x) => layerIndexable(x.d)).map(({ p, d }) => ({ route: layerPageRoute(p), kind: 'layers', count: d.rows.length, indexable: true, lastmod: (d.checked || '').slice(0, 10) || registryDate })); };

export function GET() {
  // Launch switch off: an empty sitemap, so no URL is offered to search engines.
  const xml = NOINDEX_ALL
    ? '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>'
    : buildSitemap(pageList(cameras, curatedPlaces(cameras), registryDate, curatedRoads(cameras), regionDates, loadCorridors().map((c) => ({ slug: c.def.slug, n: c.n, region: c.def.region }))).concat(singlePages()), SITE_URL);
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
