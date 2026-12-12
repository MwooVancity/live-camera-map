// A8 proof: turn a browser-layers run's report.json into data/browser-proof.json (card per layer, from a named run).
// Usage: node ops/reports/browser-proof.mjs <report.json> <runId>   (gh run download <runId> -n browser-layers -D <dir>)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function buildProof(report, runId) {
  if (!/^\d{6,}$/.test(String(runId || ''))) throw new Error('need the real GitHub run id');
  const results = report?.results || [];
  if (!results.length) throw new Error('report has no results: refusing to write an empty proof');
  const layers = {};
  for (const r of results) {
    const l = (layers[r.id] ||= { views: {}, card: true });
    l.views[r.view] = { status: r.status, card: r.card === true, why: r.card === true ? null : r.cardWhy || 'no card field' };
    if (r.card !== true || r.status !== 'ok') l.card = false; // every view must be drawn ok AND open its card
  }
  const ids = Object.keys(layers);
  return { runId: Number(runId), map: report.map, checkedAt: report.checkedAt, cardTrue: ids.filter((i) => layers[i].card).length, layerCount: ids.length, layers };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, runId] = process.argv.slice(2);
  const out = new URL('../../data/browser-proof.json', import.meta.url);
  const proof = buildProof(JSON.parse(readFileSync(file, 'utf8')), runId);
  if (existsSync(out) && JSON.parse(readFileSync(out, 'utf8')).layerCount > proof.layerCount * 2) throw new Error('new proof covers far fewer layers than the old one (partial --only run?)');
  writeFileSync(out, JSON.stringify(proof, null, 1) + '\n');
  console.log(`browser-proof: run ${proof.runId}, card true ${proof.cardTrue} of ${proof.layerCount} layers`);
}
