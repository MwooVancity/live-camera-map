// 01-01: a phone on a slow line waited 31 s for the map. Everything index.html itself asks for (the engine, Cesium, the styles, our scripts) is packed once, at image build,
// with brotli, and sent like that to whoever accepts it: 3.42 MB instead of 4.36, 4.7 s less at 1.6 Mbit/s.
// Level 10: 11 saves 64 KB more and takes 50 s instead of 30 on a laptop, and the server builds this beside the running map. The rest stays as it was: packing all 78 MB of the build takes minutes and the lists of places shrink by 7%.
// Two halves: run on the finished dist (map.Dockerfile, after rebrand-dist.mjs has removed and checked the restricted files) it writes x.js.br beside x.js;
// as a plugin (gev-static.vite.config.mjs) it lets the engine's own file server send that one. No .br there = everything as before.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants } from 'node:zlib';

const firstFiles = (dir) => [...new Set([...readFileSync(join(dir, 'index.html'), 'utf8').matchAll(/(?:src|href)="(\/[^"?#]+\.(?:js|css))"/g)].map((m) => m[1]))];

// 01-02, two cuts in that wait (ops/deploy/packed-files.mjs only; the map itself is the same).
// Cesium carries its worker script as base64, which hardly packs: the same string written as plain text is 200 KB less to download. Anything outside plain ASCII is escaped, so the string is the same letter for letter.
export const plainWorkers = (js) => {
  let n = 0;
  const out = js.replace(/(globalThis\.CESIUM_WORKERS=)atob\("([A-Za-z0-9+/=]+)"\)/g, (_, head, text) => { n++; return head + JSON.stringify(Buffer.from(text, 'base64').toString('latin1')).replace(/[^\x20-\x7e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`); });
  if (n !== 1) throw new Error(`Cesium.js holds its worker script ${n} times, not once: Cesium changed, look at packed-files.mjs`);
  return out;
};
// The main script asks for the renderer only once it runs itself, with the line idle meanwhile. Named in index.html it comes along, and is packed like the others.
export const namesRenderer = (html, files, main) => {
  const found = files.filter((f) => /^application-[\w-]+\.js$/.test(f) && main.includes(f));
  if (found.length !== 1) throw new Error(`the main script names ${found.length} renderers, not one: the engine changed, look at packed-files.mjs`);
  return html.replace('</head>', () => `<link rel="modulepreload" crossorigin href="/assets/${found[0]}"></head>`);
};

export function packFiles(dir) {
  const index = join(dir, 'index.html'), cesium = join(dir, 'cesium/Cesium.js'), first = firstFiles(dir), main = first.find((f) => /^\/assets\/index-[\w-]+\.js$/.test(f));
  if (first.length && !main) throw new Error('index.html names no main script: the engine changed, look at packed-files.mjs');
  if (main && !/rel="modulepreload" crossorigin href="\/assets\/application-/.test(readFileSync(index, 'utf8'))) {
    writeFileSync(index, namesRenderer(readFileSync(index, 'utf8'), readdirSync(join(dir, 'assets')), readFileSync(join(dir, main), 'utf8')));
    writeFileSync(cesium, plainWorkers(readFileSync(cesium, 'utf8')));
  }
  const names = firstFiles(dir);
  if (!names.length) throw new Error('index.html names no script or style: the engine changed, look at packed-files.mjs');
  return names.map((name) => {
    const data = readFileSync(join(dir, name));
    const packed = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 10, [constants.BROTLI_PARAM_SIZE_HINT]: data.length } });
    writeFileSync(join(dir, `${name}.br`), packed);
    return [name, data.length, packed.length];
  });
}

// "br", not "br;q=0"
const ACCEPTS = /(?:^|,)\s*br\s*(?:$|,|;\s*q=(?!0(?:\.0*)?\s*(?:,|$)))/i;
// Only an address that is letter for letter one of the packed names is touched, so no visitor's path ever reaches the disk from here; the engine's server then
// finds the type, the ETag, 304 and HEAD by itself. A part of a file (Range) is cut from the plain one, as before.
export function sendPacked(dir) {
  const packed = new Set(existsSync(join(dir, 'index.html')) ? firstFiles(dir).filter((name) => existsSync(join(dir, `${name}.br`))) : []);
  return (req, res, next) => {
    const path = req.url.split('?', 1)[0];
    if (packed.has(path)) {
      res.setHeader('Vary', 'Accept-Encoding');
      if (!req.headers.range && ACCEPTS.test(req.headers['accept-encoding'] || '')) req.url = `${path}.br${req.url.slice(path.length)}`;
    }
    next();
  };
}
export const packedFilesPlugin = () => ({
  name: 'packed-files',
  configurePreviewServer(server) { server.middlewares.use(sendPacked(resolve(server.config.root, server.config.build.outDir))); },
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const start = performance.now();
  for (const [name, before, after] of packFiles(process.argv[2])) console.log(`packed-files: ${name} ${before} -> ${after}`);
  console.log(`packed-files: ${Math.round((performance.now() - start) / 1000)} s`);
}
