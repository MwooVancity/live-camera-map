// Dots for globe layers too big to put inline (LayerGlobe BIG): one static JSON per layer, built from the same data as the pages.
import { SILOS, GLOBE, loadLayers, globeOf } from '../../lib/layer-pages.mjs';
import { cameras } from '../../lib/data.mjs';

const BIG = 3000;
export function getStaticPaths() {
  const parts = loadLayers(), cams = cameras.filter((c) => !c.regionSlug.endsWith('-rivers'));
  const out = [];
  for (const id of Object.keys(GLOBE)) {
    const silo = SILOS.find((s) => s.parts.includes(id)); if (!silo) continue;
    const items = globeOf({ ...silo, parts: [id] }, parts, cams)[0]?.items || [];
    if (items.length > BIG) out.push({ params: { id }, props: { items } });
  }
  return out;
}
export function GET({ props }) { return new Response(JSON.stringify(props.items), { headers: { 'Content-Type': 'application/json' } }); }
