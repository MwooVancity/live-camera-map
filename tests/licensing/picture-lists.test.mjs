// 12-17: picture permission lived in 5 lists that drifted apart (DriveBC pictures served for 5 days). The one hand-edited
// source is data/source-permissions.json (imagePermission.status 'allowed'); every other list must agree with it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const j = (p) => JSON.parse(readFileSync(new URL('../../' + p, import.meta.url), 'utf8'));
const perms = j('data/source-permissions.json'); const rows = Array.isArray(perms) ? perms : perms.sources || perms.rows;
// camera source id a permission row covers: cameraSourceId, else the row id without a trailing "-cameras"
const camId = (r) => r.cameraSourceId || r.id.replace(/-cameras$/, '');
const camRegistry = new Set(j('data/camera-registry/sources.json').map((s) => s.id));
const allowed = new Set(rows.filter((r) => r.imagePermission?.status === 'allowed').map(camId).filter((id) => camRegistry.has(id)));
// map-server picture route prefix per camera source (engine frame ids)
const PREFIX = { 'iceland-vegagerdin': 'is-vegagerdin-', 'hongkong-traffic': 'hongkong-traffic-' };

test('camera registry: image_redistribution allowed exactly for permission rows allowed', () => {
  const reg = new Set(j('data/camera-registry/sources.json').filter((s) => s.permissions?.image_redistribution === 'allowed').map((s) => s.id));
  assert.deepEqual([...reg].sort(), [...allowed].sort());
});

test('map server (nginx + proxy-allowlist.json) opens pictures only for allowed sources', () => {
  const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  const open = (nginx.match(/cctv\/frame\/\(([^)]*)\)/) || [, ''])[1].split('|').filter(Boolean);
  const want = [...allowed].map((id) => PREFIX[id]);
  assert.ok(want.every(Boolean), `allowed source without a known frame prefix: ${[...allowed].filter((id) => !PREFIX[id])}`);
  assert.deepEqual([...open].sort(), want.sort());
  const json = readFileSync(new URL('../../data/proxy-allowlist.json', import.meta.url), 'utf8');
  assert.ok(json.includes('cctv/frame/(' + open.join('|') + ')'), 'proxy-allowlist.json frame pattern differs from nginx');
});

test('ga-cameras picture sources are all allowed', async () => {
  const { PICTURE_SOURCES } = await import('../../ops/deploy/ga-cameras.mjs');
  assert.deepEqual(PICTURE_SOURCES.filter((id) => !allowed.has(id)), []);
});

test('FIXTURE: a restricted source in the registry list makes the check fail', () => {
  const reg = new Set([...allowed, 'drivebc']);
  assert.notDeepEqual([...reg].sort(), [...allowed].sort());
});
