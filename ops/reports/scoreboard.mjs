// Acceptance scoreboard (engineering reset 12-12, ChatGPT answer docs/chatgpt-prompts/2026-12-12-thin-layers.md):
// one row per layer, each check PASS / PARTIAL / FAIL / UNKNOWN; UNKNOWN is never green; a layer is PASS only when
// every check passes. Inputs are files other steps measured (coverage.json from live counts vs source totals,
// browser-proof.json from a named browser run, layers.spec.json for licence) so this script never calls a source.
// Usage: node ops/reports/scoreboard.mjs  -> writes data/scoreboard.json, prints the counts and the worst rows.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RANK = { FAIL: 0, PARTIAL: 1, UNKNOWN: 2, PASS: 3 };
// facts: { <layer id>: true|false } = whether the engine's own card code (presentLibraryProperties) shows a facts line for a real
// feature; null when the layer has no facts to show. 12-13: the browser can only see that a card PAINTED (canvas), not what it says.
export function score(cov, proof, spec, parts = {}, facts = {}) {
  const specById = new Map(spec.map((l) => [l.id, l]));
  const rows = Object.entries(cov.layers).map(([id, c0]) => {
    // a total read from the same fetch as the rows (layers.json sourceTotal) beats a hand row measured at another time
    const t = parts[id]?.sourceTotal, n = parts[id]?.rows?.length ?? 0;
    const c = Number.isFinite(t) ? { kind: 'known', live: n, total: t, why: `${n} of ${t} in the same fetch` } : c0;
    const s = specById.get(id), checks = {};
    checks.coverage = c.kind === 'known' ? (c.total === 0 && c.live === 0 ? 'PASS' : c.live > 0 && c.live >= cov.min * c.total ? 'PASS' : c.live > 0 ? 'PARTIAL' : 'FAIL')
      : c.kind === 'grouped' ? (c.total > 0 && c.live > 0 ? 'PASS' : 'FAIL')
      // 12-12: 'whole' = the layer is the source's one picture or one summary (nothing to count); 'engine' = drawn by the engine's
      // own layer, so its coverage is the engine's (CLAUDE.md rule 1). Both need a written reason; no reason stays UNKNOWN.
      : c.kind === 'whole' || c.kind === 'engine' ? (String(c.why || '').length >= 20 ? 'PASS' : 'UNKNOWN') : c.kind === 'by-design' ? (c.ownerApproved ? 'PASS' : 'UNKNOWN') : 'UNKNOWN';
    const p = proof?.layers?.[s?.engine?.target] || proof?.layers?.[id];
    const views = p ? Object.values(p.views) : [];
    checks.browser = !views.length ? 'UNKNOWN' : views.every((v) => v.status === 'ok') && views.length >= 2 ? 'PASS' : views.some((v) => v.status === 'broken' || v.status === 'empty') ? 'FAIL' : 'UNKNOWN';
    checks.card = !views.length ? 'UNKNOWN' : p.card ? (facts[id] === false ? 'PARTIAL' : 'PASS') : views.some((v) => /no card/.test(v.why || '')) ? 'FAIL' : 'UNKNOWN';
    checks.licence = s?.done?.licence === true ? 'PASS' : s ? 'FAIL' : 'UNKNOWN';
    const worst = Object.values(checks).sort((a, b) => RANK[a] - RANK[b])[0];
    return { id, status: worst, checks, live: c.live, total: c.total ?? null, why: c.why || null };
  }).sort((a, b) => RANK[a.status] - RANK[b.status] || a.id.localeCompare(b.id));
  const counts = {};
  for (const r of rows) counts[r.status] = (counts[r.status] || 0) + 1;
  return { checked: cov.checked, browserRun: proof?.runId ?? null, counts, rows };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const read = (p) => JSON.parse(readFileSync(new URL('../../' + p, import.meta.url), 'utf8'));
  const proof = existsSync(new URL('../../data/browser-proof.json', import.meta.url)) ? read('data/browser-proof.json') : null;
  // what the engine's card really says, per layer: the engine's own function on our real entry and first feature with facts
  const { presentLibraryProperties } = await import('../../gev/src/library/formats.js');
  process.chdir(fileURLToPath(new URL('../../site/', import.meta.url)));
  const { layerFeatures } = await import('../../site/src/pages/engine-data/[id].geojson.js');
  const ent = read('ops/deploy/engine-entries.json'), facts = {};
  for (const e of (Array.isArray(ent) ? ent : ent.entries).filter((x) => /^ga-/.test(x.id) && !/-all$/.test(x.id) && x.kind === 'dataset')) {
    const id = e.id.slice(3).replace(/-/g, '_'); let fe; try { fe = layerFeatures(id).features.find((x) => x.properties.facts); } catch { continue; }
    facts[id] = fe ? presentLibraryProperties(fe.properties, e.display).__gevDetails.some((l) => /^(facts|note):/.test(l)) : null;
  }
  const out = score(read('data/coverage.json'), proof, read('layers.spec.json'), read('data/conditions/layers.json').parts, facts);
  writeFileSync(new URL('../../data/scoreboard.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
  console.log('scoreboard', JSON.stringify(out.counts), 'browser run', out.browserRun);
  for (const r of out.rows.filter((x) => x.status === 'FAIL' || x.status === 'PARTIAL')) console.log(r.status.padEnd(8), r.id.padEnd(12), JSON.stringify(r.checks));
}
