// Our layers as 3D-engine Data Library entries (owner 2026-12-11: every layer in the real engine; additive only).
// The engine's own add-a-layer path is one manifest per layer (gev/src/library/catalog.js). We add them at BUILD time
// through gev-static.vite.config.mjs, so no file in gev/ changes and tests/immutability/check.mjs stays green.
// Data: https://<site>/engine-data/<id>.geojson (site/src/pages/engine-data/[id].geojson.js).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PARTS } from '../importers/layers.mjs';
import { SILOS, GLOBE } from '../../site/src/lib/layer-pages.mjs';
import { ENGINE } from '../../site/src/lib/layer-looks.mjs';

const SITE = process.env.ENGINE_DATA_BASE || 'https://godsatlas.com';
const perms = JSON.parse(readFileSync(fileURLToPath(new URL('../../data/source-permissions.json', import.meta.url)), 'utf8'));
const permRows = Array.isArray(perms) ? perms : perms.sources || Object.values(perms);
const FAMILY = { weather: 'weather', hazards: 'events', space: 'events', infrastructure: 'infrastructure', 'sea-and-outdoors': 'environment', news: 'events', flights: 'movement', 'air-quality': 'environment', ships: 'movement', 'fuel-france': 'infrastructure' };
const LEVELS = { colors: { high: '#ff5a5f', mid: '#ffb547', low: '#39d0ff' }, labels: { high: 'High', mid: 'Medium', low: 'Low' } };
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const httpsUrl = (...t) => (t.join(' ').match(/https:\/\/[^\s"')<>]+/) || [])[0]?.replace(/[.,;:]+$/, '');

// two-character share tokens, ours from 'w0' up (upstream counts up from '00'; at 2026-12-11 it is at '2k')
const token = (i) => (32 + Math.floor(i / 36)).toString(36) + (i % 36).toString(36);

export function engineEntries() {
  const ids = Object.keys(GLOBE).filter((id) => !(id in ENGINE) && GLOBE[id].item && PARTS[id]).sort();
  const entries = ids.map((id) => {
    const g = GLOBE[id], silo = SILOS.find((s) => s.parts.includes(id));
    const lic = permRows.find((r) => r.id === PARTS[id].perm?.[0]) || {};
    return {
      id: 'ga-' + id.replace(/_/g, '-'), kind: 'dataset', family: FAMILY[silo?.id || silo?.slug] || 'events',
      title: cut(g.name, 60), provider: cut(String(lic.name || 'Source').split(/[(:]/)[0].trim(), 32),
      description: cut(`${g.name}, refreshed by God's Atlas from the source. Colour: red high, amber medium, blue low for this layer's main value.`, 240),
      icon: '●', maintainer: "God's Atlas", coverage: { global: true },
      source: { format: 'geojson', url: `${SITE}/engine-data/${id}.geojson`, fetch: 'browser-direct', cacheSeconds: 3600, maxFeatures: 20000 },
      display: { color: /^#[0-9a-f]{6}$/i.test(g.color || '') ? g.color : '#39d0ff', label: 'name', fields: ['info1', 'info2', 'info3', 'link'], colorBy: { field: 'level', ...LEVELS } },
      licence: { name: cut(String(lic.licence || 'See source').split(/[.:]/)[0], 80), url: httpsUrl(lic.statusReason || '', lic.provenance || '', lic.licence || '') || `${SITE}/privacy/` },
      attribution: { text: cut(String(lic.attribution || lic.name || 'Source'), 200) },
      status: 'community', reviewed: '2026-12-11',
    };
  });
  return { entries, ledger: entries.map((e, i) => [e.id, token(i)]) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = engineEntries();
  writeFileSync(fileURLToPath(new URL('./engine-entries.json', import.meta.url)), JSON.stringify(out, null, 1) + '\n');
  console.log(`wrote ops/deploy/engine-entries.json: ${out.entries.length} entries`);
}
