// Renames God's Eye View to God's Atlas in a built engine folder (server preview build; the static build does the same in
// build-static-map.mjs). Usage: node ops/deploy/rebrand-dist.mjs <dist folder>. Cesium files and the licence are skipped.
// A changed file under assets/ gets a new name (12-13): Cloudflare caches assets/ for a year by name, so a rebrand change under
// the old name never reached visitors (ships credit stayed "AISStream.io" at the edge). Files that point at a renamed file change
// too, so they are renamed in turn until nothing changes. index.html is served no-cache, so it picks up the new names at once.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, renameSync, statSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rebrand } from './build-static-map.mjs';

const walk = (d) => readdirSync(d).flatMap((e) => { const p = join(d, e); return statSync(p).isDirectory() ? walk(p) : [p]; });

export function rebrandDist(dir) {
  const rel = (f) => relative(dir, f).split(sep).join('/');
  const text = walk(dir).filter((f) => /\.(html|js|json|css|webmanifest)$/.test(f) && !rel(f).startsWith('cesium/') && !/LICENSE/i.test(rel(f)));
  const content = new Map(text.map((f) => [f, readFileSync(f, 'utf8')]));
  const changed = new Set();
  for (const [f, s] of content) { const out = rebrand(s); if (out !== s) { content.set(f, out); changed.add(f); } }
  const renamed = new Map(); // old basename -> new basename
  let todo = [...changed].filter((f) => rel(f).startsWith('assets/'));
  while (todo.length) {
    for (const f of todo) {
      const name = basename(f), dot = name.lastIndexOf('.');
      const fresh = `${name.slice(0, dot)}-ga${createHash('sha256').update(content.get(f)).digest('hex').slice(0, 8)}${name.slice(dot)}`;
      renamed.set(name, fresh);
    }
    const next = [];
    for (const [f, s] of content) {
      let out = s;
      for (const [from, to] of renamed) out = out.split(from).join(to);
      if (out !== s) {
        content.set(f, out); changed.add(f);
        // a file already renamed keeps its new name; a newly changed asset is renamed in the next pass
        if (rel(f).startsWith('assets/') && !renamed.has(basename(f))) next.push(f);
      }
    }
    todo = next;
  }
  for (const f of changed) writeFileSync(f, content.get(f));
  // owner 12-16: our logo, never the engine's eye (SPEC S28)
  const OUR_LOGO = new URL('../../site/public/logo.svg', import.meta.url);
  for (const f of ['logo.svg', 'favicon.svg']) if (existsSync(join(dir, f))) copyFileSync(OUR_LOGO, join(dir, f));
  for (const f of text) if (renamed.has(basename(f))) renameSync(f, join(dirname(f), renamed.get(basename(f))));
  return { changed: changed.size, renamed: renamed.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: rebrand-dist.mjs <dist folder>'); process.exit(2); }
  const { changed, renamed } = rebrandDist(dir);
  console.log(`rebrand-dist: ${changed} files renamed to God's Atlas in ${dir}; ${renamed} asset files given new names`);
}
