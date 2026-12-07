import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { missingLook, touchesUi, commitErrors, editVerdict, isUi } from './gev-first.mjs';

const now = Date.parse('2026-11-29T14:00:00Z');
const at = (min) => new Date(now - min * 60000).toISOString();
const call = (name, input, content, { min = 5, err = false, id = Math.random().toString() } = {}) => [
  JSON.stringify({ timestamp: at(min), message: { content: [{ type: 'tool_use', id, name, input }] } }),
  JSON.stringify({ timestamp: at(min), message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: err, content }] } })];
const LONG = 'x'.repeat(500);
const code = (o) => call('Bash', { command: 'cat gev/src/ui/styles/entity-card.css' }, LONG, o);
const pic = (url = 'https://worldtrafficcameras-map.pages.dev/#v=2') => [{ type: 'text', text: 'Available tabs: ' + url }, { type: 'image', source: {} }];
const screen = (o, url) => call('mcp__claude-in-chrome__computer', { action: 'screenshot' }, pic(url), o);

test('one look inside two hours is enough, repo or running GEV; none is refused', () => {
  assert.deepEqual(missingLook([], now), ['code', 'screen']);
  assert.deepEqual(missingLook(code(), now), []);
  assert.deepEqual(missingLook(screen(), now), []);
  assert.deepEqual(missingLook([...code(), ...screen()], now), []);
});
test('not a look: refused call, older than two hours, future, empty read, another site, no picture, other gev files, garbage lines', () => {
  assert.deepEqual(missingLook([...code({ err: true }), ...screen({ err: true })], now), ['code', 'screen']);
  assert.deepEqual(missingLook([...code({ min: 121 }), ...screen({ min: 121 })], now), ['code', 'screen']);
  assert.deepEqual(missingLook(code({ min: -60 }), now), ['code', 'screen']);
  assert.deepEqual(missingLook(call('Bash', { command: 'cat gev/src/ui/x.css' }, ''), now), ['code', 'screen']);
  assert.deepEqual(missingLook(screen({}, 'https://godsatlas.com/cameras/'), now), ['code', 'screen']);
  assert.deepEqual(missingLook([...call('mcp__claude-in-chrome__navigate', {}, [{ type: 'text', text: 'worldtrafficcameras-map.pages.dev' }])], now), ['code', 'screen']);
  assert.deepEqual(missingLook(call('Bash', { command: 'git -C gev rev-parse HEAD; cat gev/package.json' }, LONG), now), ['code', 'screen']);
  assert.deepEqual(missingLook(['{', 'null', '{"message":{"content":"x"}}'], now), ['code', 'screen']);
});
test('which files count as interface', () => {
  for (const f of ['C:\\x\\site\\src\\layouts\\Base.astro', 'site/src/pages/cameras/[country]/[region]/[city].astro', 'site/src/components/LiveBlock.astro', 'site/public/a.css', 'site/src/scripts/saved.ts']) assert.ok(isUi(f), f);
  for (const f of ['site/src/lib/live.mjs', 'site/tests/dist.test.mjs', 'plan.md', 'ops/importers/tfl.mjs', undefined]) assert.ok(!isUi(f), String(f));
});
test('the way it was dodged on 2026-11-29: a scratch script that rewrites pages', () => {
  const read = (f) => (/first\.mjs$/.test(f) ? "edit('site/src/pages/cameras/[country]/[region]/index.astro'); writeFileSync(f, s)" : /sample\.mjs$/.test(f) ? "writeFileSync('a.json', x)" : '');
  assert.ok(touchesUi('Bash', { command: 'S="C:/t/scratchpad"; node "$S/first.mjs" && echo ok' }, read));
  assert.ok(touchesUi('Bash', { command: 'node C:/t/scratchpad/first.mjs' }, read));
  assert.ok(touchesUi('PowerShell', { command: 'node "C:/t/scratchpad/first.mjs"' }, read));
  assert.ok(!touchesUi('Bash', { command: 'node C:/t/scratchpad/sample.mjs' }, read));
  assert.ok(touchesUi('Bash', { command: "cd x; sed -i 's/a/b/' site/src/components/LiveBlock.astro" }, read));
  assert.ok(touchesUi('Bash', { command: 'echo x > site/src/layouts/Base.astro' }, read));
  assert.ok(touchesUi('Edit', { file_path: 'C:\\r\\site\\src\\layouts\\Base.astro' }));
});
test('reading, building, testing and committing are not edits', () => {
  for (const c of ['cat site/src/layouts/Base.astro', 'grep -n x site/src/pages/index.astro 2>/dev/null', 'cd site && npm run build', 'git commit -qam "x"', 'node --test ops/harness/harness.test.mjs', 'git diff site/src/layouts/Base.astro']) assert.ok(!touchesUi('Bash', { command: c }, () => ''), c);
});
test('an unreadable session record refuses the edit; a non-interface edit is never asked', () => {
  assert.match(editVerdict({ tool_name: 'Edit', tool_input: { file_path: 'site/src/layouts/Base.astro' }, transcript_path: '/no/such' }), /could not be read/);
  assert.equal(editVerdict({ tool_name: 'Edit', tool_input: { file_path: 'plan.md' }, transcript_path: '/no/such' }), null);
});
test('commit: an interface change must name a real GEV file and text in it', () => {
  const read = (f) => (f === 'gev/src/ui/styles/entity-card.css' ? '.entity-card__facts {}' : null), ui = ['site/src/layouts/Base.astro'];
  assert.deepEqual(commitErrors('x', ['plan.md'], read), []);
  assert.equal(commitErrors('x', ui, read).length, 1);
  const P = 'GEV-PRIOR-ART: site/src/layouts/Base.astro => ';
  assert.deepEqual(commitErrors(`x\n\n${P}gev/src/ui/styles/entity-card.css :: .entity-card__facts`, ui, read), []);
  assert.deepEqual(commitErrors(`x\n${P}NONE :: searched gev/src for "stale" and docs/source-audits`, ui, read), []);
  // the old fakeable form (any file, any 5 characters) no longer passes
  assert.equal(commitErrors('x\nGEV: gev/src/ui/styles/entity-card.css | .entity-card__facts', ui, read).length, 1);
  for (const bad of ['gev/src/ui/styles/none.css :: .entity-card__facts', 'gev/src/ui/styles/entity-card.css :: .made-up-name', 'site/src/x.css :: .entity-card__facts', 'gev/src/../../plan.md :: .entity-card__facts', 'gev/src/ui/styles/entity-card.css :: {}', 'NONE :: x']) assert.equal(commitErrors('x\n' + P + bad, ui, read).length, 1, bad);
  // a line for another file does not cover this one
  assert.equal(commitErrors('x\nGEV-PRIOR-ART: site/src/pages/x.astro => gev/src/ui/styles/entity-card.css :: .entity-card__facts', ui, read).length, 1);
});
test('wired: the edit hook, the commit hook, and a hook path that works from any folder', () => {
  const t = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  assert.match(t('ops/harness/hook-pretool.mjs'), /editVerdict\(j\)/);
  assert.match(t('.githooks/commit-msg'), /gev-first\.mjs commit/);
  for (const h of Object.values(JSON.parse(t('.claude/settings.json')).hooks).flat()) for (const x of h.hooks) assert.match(x.command, /\$CLAUDE_PROJECT_DIR/);
});
import { touchesUi as touches2 } from './gev-first.mjs';
test('cd into the interface folder and a write there is an interface edit; a read is not', () => {
  assert.equal(touches2('Bash', { command: 'cd site/src/layouts && sed -i s/a/b/ Base.astro' }), true);
  assert.equal(touches2('Bash', { command: 'cd site/src/layouts && cat Base.astro' }), false);
});
