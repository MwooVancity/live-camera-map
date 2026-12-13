// The "all, zoom in" file for layers over the engine's 20,000 limit (layer-looks.mjs ZOOM_ALL): every item, as one
// GeoParquet file the engine's Data Library reads view-bounded (gev/src/library/parquet.js readGeoParquetFeatures).
// Same features and card text as the spread GeoJSON file. Guard: tests/registry/zoom-all.test.mjs (read back by the engine's reader).
import { parquetWriteBuffer } from 'hyparquet-writer';
import { layerFeatures } from './[id].geojson.js';
import { ZOOM_ALL } from '../../lib/layer-looks.mjs';

export const getStaticPaths = () => ZOOM_ALL.map((id) => ({ params: { id } }));
const COLS = ['name', 'time', 'note', 'facts', '__gevLevel', '__gevRank', 'description', 'website']; // every field the entry's display asks for (12-13: 'note' missing made the engine say 'column not found')

export function parquetOf(features) {
  const pts = features.filter((f) => f.geometry?.type === 'Point');
  const xs = pts.map((f) => f.geometry.coordinates[0]), ys = pts.map((f) => f.geometry.coordinates[1]);
  const bbox = pts.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : [-180, -90, 180, 90];
  const geo = { version: '1.1.0', primary_column: 'geometry', columns: { geometry: { encoding: 'WKB', geometry_types: ['Point'], bbox } } };
  return parquetWriteBuffer({
    columnData: [
      { name: 'geometry', data: pts.map((f) => f.geometry), type: 'GEOMETRY' },
      ...COLS.map((c) => (c === '__gevRank' ? { name: c, data: pts.map((f) => f.properties.__gevRank ?? 0), type: 'INT32' } : { name: c, data: pts.map((f) => String(f.properties[c] ?? '')), type: 'STRING' })),
    ],
    kvMetadata: [{ key: 'geo', value: JSON.stringify(geo) }],
  });
}

export function GET({ params }) {
  const { features } = layerFeatures(params.id, Infinity);
  return new Response(parquetOf(features), { headers: { 'Content-Type': 'application/vnd.apache.parquet' } });
}
