// Local helper for recording home-page clips from our own layer globes (no ffmpeg, no outside service).
// Run: node ops/previews/clip-saver.mjs  -> listens on 127.0.0.1:4329, accepts PUT /<slug>.webm|.webp and writes site/public/home-clips/.
// The recording page (our own /layers/<slug>/ served locally) records the globe canvas with MediaRecorder and PUTs the result here.
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../../site/public/home-clips');
mkdirSync(OUT, { recursive: true });
createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:4321');
  res.setHeader('Access-Control-Allow-Methods', 'PUT'); res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return res.end();
  const m = /^\/([a-z0-9-]+)\.(webm|webp)$/.exec(req.url || '');
  if (req.method !== 'PUT' || !m) { res.statusCode = 400; return res.end('PUT /<slug>.webm|webp'); }
  const parts = [];
  req.on('data', (c) => parts.push(c));
  req.on('end', () => {
    const buf = Buffer.concat(parts);
    if (buf.length < 2000) { res.statusCode = 422; return res.end('too small: blank recording kept out'); }
    writeFileSync(resolve(OUT, `${m[1]}.${m[2]}`), buf);
    console.log('saved', m[1] + '.' + m[2], buf.length);
    res.end('ok');
  });
}).listen(4329, '127.0.0.1', () => console.log('clip saver on 127.0.0.1:4329 ->', OUT));
