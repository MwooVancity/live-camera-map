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
const PREFIX = { 'iceland-vegagerdin': 'is-vegagerdin-', 'hongkong-traffic': 'hk-', 'usgs-hivis': 'usgs-hivis-' };

test('camera registry: image_redistribution allowed exactly for permission rows allowed', () => {
  const reg = new Set(j('data/camera-registry/sources.json').filter((s) => s.permissions?.image_redistribution === 'allowed').map((s) => s.id));
  assert.deepEqual([...reg].sort(), [...allowed].sort());
});

// owner 12-23: every camera picture is on except where the publisher forbids it. Each camera row marked restricted must be refused.
const NOT_SERVED = { 'drivebc-cameras': 'drivebc-1' };
// the engine has no camera of these publishers, so there is no id to refuse; tests/deploy/engine-differences.test.mjs fails the day it gets one
const NOT_IN_ENGINE = ['wi-511-cameras', 'ak-511-cameras'];
test('map server (nginx + proxy-allowlist.json) refuses pictures of every restricted camera source', () => {
  const nginx = readFileSync(new URL('../../ops/proxy/nginx.allowlist.conf', import.meta.url), 'utf8');
  const rule = /"~(\^\/api\/cctv\/\(frame\|stream\|media\)\/\([^)]*\))" 1;/.exec(nginx)[1];
  const json = j('data/proxy-allowlist.json').deny.find((d) => d.id === 'deny-forbidden-cameras').pattern;
  assert.equal(new RegExp(rule).source, new RegExp(json).source);
  const cams = rows.filter((r) => /-cameras$/.test(r.id) && r.imagePermission?.status === 'restricted').map((r) => r.id);
  assert.deepEqual(cams.filter((id) => !NOT_SERVED[id] && !NOT_IN_ENGINE.includes(id)), [], 'restricted camera row with no refused prefix');
  for (const id of [...Object.values(NOT_SERVED), 'nyc-1', 'fl-1', 'houston-1']) assert.match('/api/cctv/frame/' + id, new RegExp(rule));
  assert.doesNotMatch('/api/cctv/frame/austin-1', new RegExp(rule));
});

test('FIXTURE: a restricted source in the registry list makes the check fail', () => {
  const reg = new Set([...allowed, 'drivebc']);
  assert.notDeepEqual([...reg].sort(), [...allowed].sort());
});
