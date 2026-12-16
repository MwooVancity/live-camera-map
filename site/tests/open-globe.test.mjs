// P12 (docs/chatgpt-prompts/2026-12-10-be-like-gev-master-answer.md, Prompt 12): every layer page is a front door with ONE
// verified "Open on the 3D globe" link into the real engine. Run `npm run build` first.
// Edge cases, each a guard below: page silently loses its link; two links; link to a layer id the map does not know;
// lib token retired or unknown; lib token whose data file is missing or empty; page without an engine layer not listed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, readPages } from './helpers.mjs';
import { LAYERS } from '../src/lib/layers.mjs';
import { LAYER_PAGES } from '../src/lib/layer-single.mjs';
import entries from '../../ops/deploy/engine-entries.json' with { type: 'json' };
import spec from '../../layers.spec.json' with { type: 'json' };

const pages = readPages();
const layerRoutes = [...pages.keys()].filter((r) => /^\/layers\/[^/]+\/[^/]+\/$/.test(r));
const slugOf = (r) => r.split('/')[3];
const live = new Map(entries.entries.map((e) => [e.id, e]));
// HARD rule 12-12: some layers open the ENGINE's own library entry (layer-looks.mjs ENGINE_LIB), coded in gev/src/library/ledger.json
import gevLedger from '../../gev/src/library/ledger.json' with { type: 'json' };
import { ENGINE_LIB } from '../src/lib/layer-looks.mjs';
for (const gid of Object.values(ENGINE_LIB)) live.set(gid, JSON.parse(readFileSync(new URL(`../../gev/src/library/entries/${gid}.json`, import.meta.url), 'utf8')));
const byToken = new Map([...gevLedger, ...entries.ledger].filter(([id]) => live.has(id)).map(([id, t]) => [t, live.get(id)]));
// pages whose layer the engine does not draw yet (layers.spec.json engine.mode none): no link, rather than a link to an empty globe
const specRows = spec.layers || spec;
const noEngine = new Set(LAYER_PAGES.filter((p) => specRows.find((x) => x.id === p.id)?.engine?.mode === 'none').map((p) => p.slug));

test('layer pages were built', () => assert.ok(layerRoutes.length >= 20, `only ${layerRoutes.length} layer pages`));

test('every engine-drawn layer page has exactly one Open on the 3D globe link, and it resolves', () => {
  for (const r of layerRoutes) {
    const html = pages.get(r);
    const links = [...html.matchAll(/<a[^>]*href="([^"]*)"[^>]*>\s*Open on the 3D globe\s*(?:›\s*)?<\/a>/g)].map((m) => m[1].replaceAll('&amp;', '&').replaceAll('&#38;', '&'));
    if (noEngine.has(slugOf(r))) { assert.equal(links.length, 0, `${r}: engine mode none in layers.spec.json but links to the globe`); continue; }
    assert.equal(links.length, 1, `${r}: ${links.length} Open on the 3D globe links`);
    const u = new URL(links[0], 'https://x');
    assert.equal(u.pathname, '/map/', `${r}: link leaves the engine (${links[0]})`);
    const layer = u.searchParams.get('layer'), lib = u.searchParams.get('lib');
    if (layer) { assert.ok(LAYERS.some((l) => l.id === layer), `${r}: layer=${layer} is not a map layer`); continue; }
    const e = byToken.get(lib);
    assert.ok(e, `${r}: lib=${lib} is not a live engine entry`);
    if (e.kind === 'tiles') { assert.match(e.source.url, /^https:\/\/.*\{z\}/, `${r}: tile entry without a tile URL`); continue; } // imagery tiles come from the source, not our build
    if (Object.values(ENGINE_LIB).includes(e.id)) { assert.match(e.source.url, /^https:\/\//, `${r}: engine entry without a source URL`); continue; } // the engine's own entry: its source, not our build
    const file = join(DIST, new URL(e.source.url).pathname);
    assert.ok(existsSync(file), `${r}: ${e.source.url} not built`);
    // a quiet page (owner 12-12 'keep them up') may link an empty layer: /map/ then shows the reason (R13); it must say so too
    if (/Nothing to show right now/.test(html)) continue;
    assert.ok(JSON.parse(readFileSync(file, 'utf8')).features?.length > 0, `${r}: ${e.source.url} has no features`);
  }
});

test('the no-link list is only layers the engine cannot draw, and is not growing', () => {
  const missing = layerRoutes.filter((r) => noEngine.has(slugOf(r)));
  assert.ok(missing.length <= 2, `${missing.length} layer pages without a globe link: ${missing}`); // ratchet: lower as they get engine layers
});

// ponytail: noindex before go-live is guarded by ops/harness/deploy-noindex.mjs on the uploaded build, not repeated here
test('the map page the links open is built', () => assert.ok(pages.has('/map/') || existsSync(join(DIST, 'map', 'index.html')), '/map/ not built'));
