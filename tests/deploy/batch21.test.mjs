// Batch 21 (01-01): the blind tester's fourth round. Each rule runs on the engine's own text as built on 01-01, with the engine's own functions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rebrand } from '../../ops/deploy/rebrand-dist.mjs';
import { selectInfraLod } from '../../gev/src/data/localGeojsonLod.js';
const gev = (p) => readFileSync(new URL('../../gev/src/' + p, import.meta.url), 'utf8').replaceAll('\r\n', '\n');

// 99
const PICK = 'e[t]={id:n.id,priority:n.priority,distanceM:Mj(f,n.base),inView:w(n.base)}}let t=i1t(e,{cameraHeightM:d.height,incumbentIds:Ue}),';
const FRAME = 'function Zjt(e,t){let{ground:n,pose:r}=e,i=Yjt(n,t);if(e.planes??(e.planes=Egt(r)),Rj(e.planes,t,i,0))return!1}';
// 600 things in the order of their file, as a library set ranks them (600 points for the first, 0 for the last); [from, to) is on the screen
const drawn = (code, { on, height, already = [], planes = [1] }) => {
  const list = Array.from({ length: 600 }, (_, i) => ({ id: `p${i}`, at: i, priority: 600 - i, base: i, part: i % 2 ? { sphere: { radius: 7 } } : undefined })), asked = [];
  const body = code.slice(0, code.indexOf('function Zjt')).replace(/,$/, '');
  const run = new Function('xe', 'Mj', 'w', 'i1t', 'd', 'Ue', 'Egt', 'Rj', 'f', `const e=[];for(let t=0;t<xe.length;t++){let n=xe[t];${body};return t`);
  const got = run(list, () => 1e5, () => true, selectInfraLod, { height }, new Set(already), (pose) => { asked.push(pose); return planes; }, (p, n, ground, slack) => { assert.ok(Array.isArray(p)); assert.equal(ground, null); assert.equal(slack, n.part ? 7 : 0); return p.length > 0 && !(n.at >= on[0] && n.at < on[1]); }, 0);
  return { ids: got.activeIds.map((id) => +id.slice(1)), asked };
};
test('of a big set the map draws what is on the screen first; the number and the order of the rest stay the engine\'s', () => {
  const now = rebrand(PICK + FRAME), on = [520, 560], count = (code, o) => drawn(code, o).ids.filter((i) => i >= on[0] && i < on[1]).length;
  assert.equal(count(PICK + FRAME, { on, height: 6e4 }), 0, 'the engine over Cologne: the Rhine is late in the list');
  assert.equal(count(now, { on, height: 6e4 }), 40);
  const { ids, asked } = drawn(now, { on, height: 6e4 }); assert.equal(ids.length, 420); assert.deepEqual(ids.slice(40, 43), [0, 1, 2]); assert.equal(asked.length, 1, 'the frame is worked out once, not for each');
  assert.equal(drawn(now, { on, height: 5e5 }).ids.length, 200);
  const old = Array.from({ length: 200 }, (_, i) => `p${i + 200}`), far = { on: [0, 600], height: 5e5, already: old };
  assert.deepEqual([drawn(PICK + FRAME, far).ids.filter((i) => i < 200).length < 200, drawn(now, far).ids.filter((i) => i < 200).length], [true, 200], 'what was drawn before has no right to stay');
  assert.equal(drawn(now, { on, height: 6e4, planes: null }).ids.length, 420, 'a camera without a frame: everything counts as on the screen, nothing breaks');
});
test('the engine still has the two functions the rule leans on', () => {
  const core = gev('data/localGeojsonCore.js');
  assert.match(core, /function groundVerticalOutside\(planes, record, height, slackM\) \{/); assert.match(core, /for \(const \{ normal, w \} of planes\)/); assert.match(core, /groundVerticalOutside\([\w.]*planes, /);
  assert.match(core, /priority: record\.priority,\n\s+distanceM: distance\(cameraPos, record\.base\),\n\s+inView: inView\(record\.base\),/);
});

// 100
test('Next camera goes on through its round when Context opens and closes, and starts anew for another list or a moved map', () => {
  const built = 'let u=te!==void 0&&(l!==te||s!==z);te=l,z=s;', restart = (code, te, l, s = 1) => new Function('te', 'l', 's', 'z', `${code}return u`)(te, l, s, 1), now = rebrand(built);
  assert.deepEqual([restart(built, 'list A', null), restart(built, null, 'list A')], [true, true], 'the engine: a new round each time');
  assert.deepEqual([restart(now, 'list A', null), restart(now, null, 'list A'), restart(now, 'list A', 'list A')].map(Boolean), [false, false, false]);
  assert.deepEqual([restart(now, 'list A', 'list B'), restart(now, 'list A', 'list A', 2), restart(now, null, 'list A', 2), restart(now, undefined, 'list A', 2)], [true, true, true, false]);
  assert.match(gev('ui/views/panels/CameraList.vue'), /const restart = walkedFor !== undefined && \(listedFor !== walkedFor \|\| input !== walkedInput\);/);
});
test('after our X on a camera card Next goes on from that camera; with no round yet it starts one', () => {
  const built = 'let i=e._activeCameraId,a=e._cameraWalk;if(!a||a.lastId!==i){a={order:m(),lastId:i},e._cameraWalk=a}let s=a.order[(a.order.indexOf(i)+1)%a.order.length];a.lastId=s;e._activeCameraId=s;return s';
  const walk = (code) => { const e = { _activeCameraId: null, _cameraWalk: null }, seen = []; for (let k = 0; k < 4; k++) { seen.push(new Function('e', 'm', code)(e, () => ['A', 'B', 'C', 'D', 'E'])); e._activeCameraId = null; } return seen.join(''); };
  assert.deepEqual([walk(built), walk(rebrand(built))], ['AAAA', 'ABCD']);
  const source = gev('layers/cctv/navigation.js'); assert.match(source, /const activeId = layerState\._activeCameraId;\n\s+let walk = layerState\._cameraWalk;\n\s+if \(!walk \|\| walk\.lastId !== activeId\) \{/);
});
