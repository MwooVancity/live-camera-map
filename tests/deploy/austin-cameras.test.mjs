import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cameraFile } from '../../ops/deploy/austin-cameras.mjs';

const engine = fileURLToPath(new URL('../../gev', import.meta.url));
const row = { camera_id: '229', location_name: ' BEN WHITE BLVD / LAMAR BLVD', camera_status: 'TURNED_ON', location: { type: 'Point', coordinates: [-97.796661, 30.233683] } };

test('the portal rows become Austin cameras through the engine loader, after the Romania camera', async () => {
  const list = await cameraFile(engine, async () => new Response(JSON.stringify([row, { ...row, camera_id: '230', camera_status: 'REMOVED' }])));
  assert.deepEqual(list.map((c) => c.id), ['ro-giroc-webcamromania', '229']);
  assert.equal(list[1].city, 'Austin');
});

test('a portal failure keeps the Romania camera', async () => {
  const list = await cameraFile(engine, async () => new Response('', { status: 410 }));
  assert.deepEqual(list.map((c) => c.id), ['ro-giroc-webcamromania']);
});

test('the image build writes the file the engine is told to read, where no mounted folder hides it', () => {
  const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
  assert.match(read('ops/deploy/map.Dockerfile'), /^ARG GA_BUILD=unknown\r?\nRUN node \/ga\/ops\/deploy\/austin-cameras\.mjs \/app\r?$/m);
  const file = read('ops/deploy/gev-exclusion.env').match(/^CCTV_SOURCES_FILE=(\S+)/m)[1];
  assert.equal(file, '/app/config/cctv_sources.ga.json');
  // every folder compose mounts over the image: a file the build wrote under one of them is gone at run time
  const mounted = ['ops/deploy/docker-compose.yml', 'ops/deploy/docker-compose.preview.yml']
    .flatMap((p) => [...read(p).matchAll(/^\s+- [^\s:]+:(\/[^\s:]+)(?::ro)?\s*$/gm)].map((m) => m[1]));
  assert.ok(mounted.includes('/ga'), 'the mount list was not read');
  assert.deepEqual(mounted.filter((dir) => file.startsWith(`${dir}/`)), []);
});
