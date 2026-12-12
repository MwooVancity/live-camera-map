// Hard rule R12 (ChatGPT P15, SPEC S40): the weekly "what are we still missing" report, built only from files we keep.
// Run: node ops/reports/atlas-gap.mjs [browser-report/report.json]  -> prints the list, writes data/gap-report.json
// Each item: severity, what, evidence (file), action. Run weekly by .github/workflows/browser-layers.yml after the browser run.
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isEnabled } from '../../tests/licensing/gate.mjs';

const json = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null);

export function gaps({ spec, perms, layers, candidates, rules, actions, browser, now = new Date() }) {
  const out = [], add = (severity, what, evidence, action) => out.push({ severity, what, evidence, action });
  for (const l of spec) {
    if (l.engine?.mode === 'none') add('high', `${l.id}: not drawn by the 3D engine`, 'layers.spec.json', 'add an engine entry or a route (S11)');
    if (l.geometry === 'unknown') add('mid', `${l.id}: shape unknown (point/area/line)`, 'layers.spec.json', 'set geometry from the source data');
    if (l.done && !l.done.browserProof) add('mid', `${l.id}: no browser proof yet`, 'layers.spec.json', 'browser-layers run must show it ok');
    const part = layers?.parts?.[l.id];
    if (l.engine?.mode === 'library' && part && !part.rows?.length && !part.pts?.length) add('high', `${l.id}: stored data has 0 rows`, 'data/conditions/layers.json', 'check the feed; keep last good rows');
  }
  for (const r of browser?.results || []) if (r.status !== 'ok') add(r.status === 'broken' ? 'high' : 'mid', `${r.id} (${r.view}): ${r.status} on the live map`, 'browser-report/report.json', 'open the screenshot, fix the feed or the entry (S15)');
  const ok = (id) => { const p = perms.find((q) => q.id === id); return !!p && isEnabled(p, now); };
  for (const l of spec) for (const id of l.perm || []) if (!ok(id)) add('high', `${l.id}: licence gate closed for ${id}, layer gets no data`, 'data/source-permissions.json', 'quote the terms, ask permission, or retire the layer');
  for (const r of rules) if (r.status === 'todo') add('mid', `hard rule ${r.id} not built: ${r.rule.slice(0, 80)}`, 'ops/harness/hard-rules.json', `build ${r.guard}`);
  for (const [f, rows] of Object.entries(actions)) for (const r of rows) if (r.status === 'todo') add(r.decision === 'owner' ? 'owner' : 'low', `${r.id}: ${r.item.slice(0, 80)}`, `docs/chatgpt-prompts/${f}`, r.decision === 'owner' ? 'Mike decides' : 'do it');
  const next = candidates.filter((c) => c.status !== 'built' && c.status !== 'blocked').length;
  add('low', `${next} candidate sources not built yet`, 'data/gap-candidates.json', 'pick the next ones (G13)');
  const rank = { high: 0, owner: 1, mid: 2, low: 3 };
  return out.sort((a, b) => rank[a.severity] - rank[b.severity]).map((x) => ({ ...x, checkedAt: now.toISOString() }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const list = gaps({
    spec: json('layers.spec.json'), perms: json('data/source-permissions.json').sources, layers: json('data/conditions/layers.json'),
    candidates: json('data/gap-candidates.json').rows, rules: (json('ops/harness/hard-rules.json').rules || json('ops/harness/hard-rules.json')),
    actions: json('docs/chatgpt-prompts/actions.json').answers, browser: json(process.argv[2] || 'browser-report/report.json'),
  });
  writeFileSync('data/gap-report.json', JSON.stringify({ generatedAt: new Date().toISOString(), items: list }, null, 1) + '\n');
  const c = (s) => list.filter((x) => x.severity === s).length;
  console.log(`atlas gap: ${list.length} items (high ${c('high')}, owner ${c('owner')}, mid ${c('mid')}, low ${c('low')})`);
  for (const x of list.filter((x) => x.severity === 'high').slice(0, 40)) console.log(`HIGH ${x.what} [${x.evidence}] -> ${x.action}`);
}
