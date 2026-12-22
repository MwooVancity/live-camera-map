// B10: the build that is uploaded must be hidden from search unless LAUNCH is exactly "live" (case-sensitive).
// Usage: node ops/harness/deploy-noindex.mjs <dir> <LAUNCH value>   or   --go-live <LAUNCH value>
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
// the engine's own layer list, never our hand-written one (27 of 39; fresh check 12-21). Missing engine clone = go-live refused.
const ENGINE_LAYERS = await import('../../gev/src/data/layerState.js').then((m) => m.LAYER_STATE_REGISTRY.map((l) => l.id), () => []);

// Owner 2026-11-29: go live is the last step, after the server and a fresh ChatGPT yes. LAUNCH=live alone is refused.
// data/go-live.json: { "owner": exact words, "date": "YYYY-MM-DD", "serverUrl": "https://...", "packet": "docs/chatgpt-prompts/....md" }
// The packet must hold the reviewer's own line "VERDICT: GO".
// alreadyLive: the public site is read below, and once it is open to search these are the go-live conditions already met:
// a later engine update or an old go-live date must never refuse a deploy (CLAUDE.md 6).
export function goLiveProblems(root, launch, now = new Date(), alreadyLive = false) {
  if (launch !== 'live' || alreadyLive) return [];
  let g;
  try { g = JSON.parse(readFileSync(join(root, 'data/go-live.json'), 'utf8')); } catch { return ['data/go-live.json is missing or unreadable']; }
  const p = [];
  if (!g || !/^\W*go live\W*$/i.test(g.owner || '')) p.push('no owner words saying go live');
  const days = (now - Date.parse(g?.date)) / 86400000;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g?.date || '') || !(days > -1.5 && days < 14)) p.push('no date in the last 14 days');
  if (!/^https:\/\/\S+$/.test(g?.serverUrl || '')) p.push('no server address');
  const f = g?.packet || '';
  if (!/^docs\/chatgpt-prompts\/[\w.-]+\.md$/.test(f) || !existsSync(join(root, f)) || (readFileSync(join(root, f), 'utf8').match(/^VERDICT:.*$/gm) || []).at(-1)?.trim() !== 'VERDICT: GO') p.push('no ChatGPT packet whose last VERDICT line is GO');
  p.push(...layerTestProblems(root));
  return p;
}

// CLAUDE.md 2 (owner 12-21 "real thorough"): no go-live until every engine layer was really used on the pinned engine.
// data/layer-test.json: { "pin": engine commit tested, "layers": { "<id>": { "result": "PASS", "seen": "what was done and seen" } } }
// ponytail: a machine cannot tell whether the words are true; it only makes skipping a layer impossible without writing a false line.
export function layerTestProblems(root, ids = ENGINE_LAYERS) {
  if (!ids.length) return ['the engine layer list cannot be read (no engine clone)'];
  let t, pin;
  try { t = JSON.parse(readFileSync(join(root, 'data/layer-test.json'), 'utf8')); pin = readFileSync(join(root, 'ops/upstream-base.txt'), 'utf8').trim().split(/\s+/)[0]; }
  catch { return ['data/layer-test.json (or the engine pin) is missing or unreadable']; }
  if (!pin || t?.pin !== pin) return ['the layer test was done on another engine version'];
  const bad = ids.filter((id) => t.layers?.[id]?.result !== 'PASS' || !(t.layers[id].seen?.length >= 20));
  return bad.length ? [`layers not really tested or not passing: ${bad.join(', ')}`] : [];
}

export function noindexProblems(dir, launch) {
  if (launch === 'live') return [];
  const p = [];
  const robots = existsSync(join(dir, 'robots.txt')) ? readFileSync(join(dir, 'robots.txt'), 'utf8') : '';
  // 2026-12-05: hidden mode allows crawling so Google can read each page's noindex (a Disallow hides it); a hidden build must offer no sitemap.
  if (!robots || /^\s*Sitemap:/im.test(robots)) p.push('robots.txt is missing or offers a Sitemap');
  let pages = 0;
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      const f = join(d, e);
      if (statSync(f).isDirectory()) walk(f);
      else if (e.endsWith('.html')) {
        pages++;
        if (!/<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(readFileSync(f, 'utf8'))) p.push(`${f} has no noindex meta tag`);
      }
    }
  };
  walk(dir);
  if (!pages) p.push('no html pages found: the check would pass an empty build');
  return p;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  // one read of our own page; unreachable or still hidden = not live yet, so every condition applies
  const alreadyLive = process.argv[3] === 'live' && await fetch('https://godsatlas.com/sources/', { signal: AbortSignal.timeout(20000) })
    .then(async (r) => r.ok && !/name=["']robots["'][^>]*noindex/i.test(await r.text()), () => false);
  const gate = goLiveProblems(process.cwd(), process.argv[3], new Date(), alreadyLive);
  if (gate.length) { console.error('GO LIVE REFUSED:\n' + gate.join('\n')); process.exit(1); }
  if (process.argv[2] === '--go-live') { console.log('go-live gate OK'); process.exit(0); }
  const probs = noindexProblems(process.argv[2], process.argv[3]);
  if (probs.length) { console.error(`DEPLOY BUILD IS INDEXABLE while LAUNCH=${JSON.stringify(process.argv[3])}:\n${probs.slice(0, 20).join('\n')}`); process.exit(1); }
  console.log(`deploy build check OK (LAUNCH=${JSON.stringify(process.argv[3])})`);
}
