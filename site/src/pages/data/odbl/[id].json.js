// ODbL share-alike: every layer built from an ODbL source is offered here as a database under the same licence.
import { ODBL, loadLayers } from '../../../lib/layer-pages.mjs';

export function getStaticPaths() {
  const parts = loadLayers();
  return ODBL.filter((id) => parts[id]).map((id) => ({ params: { id }, props: { id, p: parts[id] } }));
}
export function GET({ props: { id, p } }) {
  const body = { layer: id, licence: 'Same licence as its source (ODbL 1.0 or CC BY-SA); see the credit line and /data/', credit: p.credit || null, fetchedAt: p.fetchedAt || null, asof: p.asof || null, rows: p.rows || [], points: p.pts || undefined };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
}
