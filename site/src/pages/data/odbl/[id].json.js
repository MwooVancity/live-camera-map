// ODbL share-alike: every layer built from an ODbL source is offered here as a database under the same licence.
// Over PIECE bytes the rows are split: <id>.json has the first rows and lists the other files in "more"; <id>-1.json ... hold the rest.
import { ODBL, loadLayers, pieces } from '../../../lib/layer-pages.mjs';

export function getStaticPaths() {
  const parts = loadLayers(), out = [];
  for (const id of ODBL.filter((x) => parts[x])) {
    const p = parts[id], cut = pieces(p.rows || []);
    cut.forEach((rows, i) => out.push({ params: { id: i ? id + '-' + i : id }, props: { id, p, rows, i, more: i ? undefined : cut.slice(1).map((_, k) => `/data/odbl/${id}-${k + 1}.json`) } }));
  }
  return out;
}
export function GET({ props: { id, p, rows, i, more } }) {
  const body = { layer: id, licence: 'Same licence as its source (ODbL 1.0 or CC BY-SA); see the credit line and /sources/#share-alike', credit: p.credit || null, fetchedAt: p.fetchedAt || null, asof: p.asof || null, rows, points: i ? undefined : p.pts || undefined, ...(more?.length ? { more } : {}) };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
}
