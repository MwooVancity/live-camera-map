// Renames God's Eye View to God's Atlas in a built engine folder (server preview build; the static build does the same in
// build-static-map.mjs). Usage: node ops/deploy/rebrand-dist.mjs <dist folder>. Cesium files and the licence are skipped.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { rebrand } from './build-static-map.mjs';

const dir = process.argv[2];
if (!dir) { console.error('usage: rebrand-dist.mjs <dist folder>'); process.exit(2); }
const walk = (d) => readdirSync(d).flatMap((e) => { const p = join(d, e); return statSync(p).isDirectory() ? walk(p) : [p]; });
let n = 0;
for (const f of walk(dir)) {
  const r = relative(dir, f).split(sep).join('/');
  if (!/\.(html|js|json|css|webmanifest)$/.test(f) || r.startsWith('cesium/') || /LICENSE/i.test(r)) continue;
  const s = readFileSync(f, 'utf8'), out = rebrand(s);
  if (out !== s) { writeFileSync(f, out); n++; }
}
console.log(`rebrand-dist: ${n} files renamed to God's Atlas in ${dir}`);
