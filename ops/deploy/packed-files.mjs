// 01-01: a phone on a slow line waited 31 s for the map. Everything index.html itself asks for (the engine, Cesium, the styles, our scripts) is packed once, at image build,
// with brotli, and sent like that to whoever accepts it: 3.42 MB instead of 4.36, 4.7 s less at 1.6 Mbit/s.
// Level 10: 11 saves 64 KB more and takes 50 s instead of 30 on a laptop, and the server builds this beside the running map. The rest stays as it was: packing all 78 MB of the build takes minutes and the lists of places shrink by 7%.
// Two halves: run on the finished dist (map.Dockerfile, after rebrand-dist.mjs has removed and checked the restricted files) it writes x.js.br beside x.js;
// as a plugin (gev-static.vite.config.mjs) it lets the engine's own file server send that one. No .br there = everything as before.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants } from 'node:zlib';

const firstFiles = (dir) => [...new Set([...readFileSync(join(dir, 'index.html'), 'utf8').matchAll(/(?:src|href)="(\/[^"?#]+\.(?:js|css))"/g)].map((m) => m[1]))];

export function packFiles(dir) {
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
