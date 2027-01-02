// Batch 22 (01-01): the first page's scripts and styles are packed with brotli at image build and sent like that. Runs the engine's own preview server (Vite) on a small built map.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import vm from 'node:vm';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { preview } from '../../gev/node_modules/vite/dist/node/index.js';
import { packFiles, packedFilesPlugin, plainWorkers, namesRenderer, sendPacked } from '../../ops/deploy/packed-files.mjs';

const root = mkdtempSync(join(tmpdir(), 'packed-')), dist = join(root, 'dist');
const put = (name, text) => { mkdirSync(dirname(join(dist, name)), { recursive: true }); writeFileSync(join(dist, name), text); };
const WORKER = 'var w="a\\n\u00c3\u00a9\u2028";\n'.replace('\u2028', '') + 'postMessage(1);\n'.repeat(2000), RENDERER = '/assets/application-BBBBBBBB-ga01234567.js';
const JS = 'console.log("the map, é");import("./application-BBBBBBBB-ga01234567.js");\n'.repeat(3000), LATER = 'export const later = 1;\n'.repeat(3000);
put('assets/index-AAAAAAAA-ga01234567.js', JS); put('assets/index-AAAAAAAA.css', 'body{color:red}\n'.repeat(3000)); put('cesium/Cesium.js', `globalThis.CESIUM_WORKERS=atob("${Buffer.from(WORKER, 'latin1').toString('base64')}");/*c*/${JS}`);
put(RENDERER.slice(1), LATER); put('assets/application-CCCCCCCC.js', LATER);
put('assets/later-AAAAAAAA.js', LATER); put('assets/cctv_ground_heights-AAAAAAAA.json', '[1]'.repeat(9000)); put('logo.svg', '<svg/>');
put('index.html', '<html><head><link rel="icon" href="/logo.svg"><link rel="stylesheet" crossorigin href="/assets/index-AAAAAAAA.css"><script defer src="/cesium/Cesium.js"></script><script type="module" src="/assets/index-AAAAAAAA-ga01234567.js"></script><script src="https://example.com/x.js"></script></head></html>');
const packed = packFiles(dist);
const server = await preview({ root, configFile: false, logLevel: 'silent', plugins: [packedFilesPlugin()], preview: { port: 41822, host: '127.0.0.1', headers: { 'X-Frame-Options': 'DENY' } } });
after(async () => { await server.close(); rmSync(root, { recursive: true, force: true }); });
const ask = (path, headers = {}, method = 'GET') => new Promise((ok, no) => http.request({ host: '127.0.0.1', port: server.httpServer.address().port, path, method, headers, agent: false }, (r) => { const b = []; r.on('data', (c) => b.push(c)); r.on('end', () => ok({ status: r.statusCode, h: r.headers, body: Buffer.concat(b) })); }).on('error', no).end());
const MAIN = '/assets/index-AAAAAAAA-ga01234567.js', BR = { 'accept-encoding': 'br, gzip' };

test('only what index.html asks for is packed: nothing that comes later, never a data file', () => {
  assert.deepEqual(packed.map(([n]) => n).sort(), [MAIN, RENDERER, '/assets/index-AAAAAAAA.css', '/cesium/Cesium.js'].sort());
  assert.ok(!existsSync(join(dist, 'assets/cctv_ground_heights-AAAAAAAA.json.br')) && !existsSync(join(dist, 'assets/later-AAAAAAAA.js.br')));
});
test('Cesium keeps its worker script letter for letter, as text; one renderer is named in the page, the one the main script asks for', () => {
  const js = readFileSync(join(dist, 'cesium/Cesium.js'), 'utf8'), box = vm.createContext({}); vm.runInContext(js.split('/*c*/')[0], box);
  assert.equal(box.CESIUM_WORKERS, WORKER); assert.doesNotMatch(js, /atob\(/); assert.match(js.split('/*c*/')[0], /^[\x20-\x7e]*$/);
  for (const bad of ['', 'globalThis.CESIUM_WORKERS=atob("YQ==");'.repeat(2)]) assert.throws(() => plainWorkers(bad), /times, not once/);
  const html = readFileSync(join(dist, 'index.html'), 'utf8'); assert.equal(html.split('rel="modulepreload"').length, 2); assert.ok(html.includes(`<link rel="modulepreload" crossorigin href="${RENDERER}"></head>`));
  for (const files of [[], ['application-X.js', 'application-Y.js']]) assert.throws(() => namesRenderer('</head>', files, files.join()), /renderers, not one/);
  packFiles(dist); assert.equal(readFileSync(join(dist, 'index.html'), 'utf8'), html, 'twice adds nothing');
});
test('a main script under another name stops the build instead of leaving the two cuts out unseen', () => {
  const d = mkdtempSync(join(tmpdir(), 'packed-main-')); writeFileSync(join(d, 'index.html'), '<script src="/assets/start-X.js"></script>');
  try { assert.throws(() => packFiles(d), /names no main script/); } finally { rmSync(d, { recursive: true, force: true }); }
});
test('a first file without its packed copy is sent as it is', () => {
  const d = mkdtempSync(join(tmpdir(), 'packed-net-')), req = { url: '/a.js', headers: { 'accept-encoding': 'br' } }; writeFileSync(join(d, 'index.html'), '<script src="/a.js">'); writeFileSync(join(d, 'a.js'), '1');
  try { sendPacked(d)(req, { setHeader() {} }, () => {}); assert.equal(req.url, '/a.js'); } finally { rmSync(d, { recursive: true, force: true }); }
});
test('a browser that takes br gets the packed file, with the type and headers of the plain one', async () => {
  for (const [path, type] of [[MAIN, /^text\/javascript/], [`${MAIN}?v=1`, /^text\/javascript/], ['/cesium/Cesium.js', /^text\/javascript/], ['/assets/index-AAAAAAAA.css', /^text\/css/]]) {
    const r = await ask(path, BR), file = join(dist, path.split('?')[0]);
    assert.equal(r.status, 200); assert.equal(r.h['content-encoding'], 'br', path); assert.match(r.h['content-type'], type); assert.match(r.h.vary, /Accept-Encoding/);
    assert.equal(r.h['x-frame-options'], 'DENY'); assert.equal(r.h['cache-control'], 'no-cache'); assert.equal(+r.h['content-length'], statSync(`${file}.br`).size);
    assert.ok(brotliDecompressSync(r.body).equals(readFileSync(file)), 'the same bytes');
  }
});
test('without br, or with br refused, it is the plain file or gzip as before, and caches are told that it varies', async () => {
  for (const a of [undefined, 'gzip', 'gzip, br;q=0', 'br; q=0.000, gzip', 'brx', 'x-br', 'identity']) {
    const r = await ask(MAIN, a ? { 'accept-encoding': a } : {}); assert.notEqual(r.h['content-encoding'], 'br', a); assert.match(r.h.vary, /Accept-Encoding/);
    assert.equal(String(r.h['content-encoding'] === 'gzip' ? gunzipSync(r.body) : r.body), JS);
  }
  for (const a of ['br', 'gzip, deflate, br, zstd', 'gzip;q=0.5, br;q=0.9', 'BR;q=1']) assert.equal((await ask(MAIN, { 'accept-encoding': a })).h['content-encoding'], 'br', a);
});
test('HEAD, a part of a file, and "has it changed?"', async () => {
  const head = await ask(MAIN, BR, 'HEAD'); assert.equal(head.h['content-encoding'], 'br'); assert.equal(head.body.length, 0);
  const part = await ask(MAIN, { ...BR, range: 'bytes=8-20' }); assert.equal(part.status, 206); assert.equal(part.h['content-encoding'], undefined); assert.equal(String(part.body), JS.slice(8, 21));
  const plain = await ask(MAIN); assert.notEqual(plain.h.etag, head.h.etag, 'two forms, two tags');
  const same = await ask(MAIN, { ...BR, 'if-none-match': head.h.etag }); assert.equal(same.status, 304); assert.equal(same.body.length, 0); assert.match(same.h.vary, /Accept-Encoding/);
  assert.equal((await ask(MAIN, { ...BR, 'if-none-match': plain.h.etag })).status, 200);
});
test('no address but the exact one reaches a packed file through us', async () => {
  for (const p of ['/assets/%69ndex-AAAAAAAA-ga01234567.js', `/x/..${MAIN}`, `/%2e%2e${MAIN}`, `/${MAIN}`, '/assets/later-AAAAAAAA.js', '/', '/../package.json', '/%', '/api/flights'])
    assert.notEqual((await ask(p, BR)).h['content-encoding'], 'br', p);
  assert.equal(String((await ask('/assets/%69ndex-AAAAAAAA-ga01234567.js', { 'accept-encoding': 'br' })).body), JS, 'and an encoded address gets what it got before');
  // the .br file asked for by its own name: the same public file, rightly labelled, and nothing hidden behind it
  const own = await ask(`${MAIN}.br`, BR); assert.equal(own.h['content-encoding'], 'br'); assert.equal(String(brotliDecompressSync(own.body)), JS);
});
test('the image packs after the restricted files are gone and checked, and the live server starts with our settings', () => {
  const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.match(read('ops/deploy/map.Dockerfile'), /vite build [^\n]*\\\n && node \/ga\/ops\/deploy\/rebrand-dist\.mjs \/app\/dist \\\n && node \/ga\/ops\/deploy\/packed-files\.mjs \/app\/dist\n/);
  assert.match(read('ops/deploy/gev-static.vite.config.mjs'), /plugins: \[\.\.\.config\.plugins, packedFilesPlugin\(\)\]/);
  assert.match(read('ops/deploy/docker-compose.preview.yml'), /"preview", [^\n]*gev-static\.vite\.config\.mjs/);
});
test('an index.html without scripts stops the build instead of packing nothing unseen', () => {
  const d = mkdtempSync(join(tmpdir(), 'packed-none-')); writeFileSync(join(d, 'index.html'), '<html></html>');
  try { assert.throws(() => packFiles(d), /names no script/); } finally { rmSync(d, { recursive: true, force: true }); }
});
