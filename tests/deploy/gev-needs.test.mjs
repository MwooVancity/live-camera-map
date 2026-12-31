// Run: node --test tests/deploy/gev-needs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync as makeTemp, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { needs, toMarkdown, merge, carried, stillOpen } from '../../ops/deploy/gev-needs.mjs';
// every folder goes when the run ends: 18,640 of them had piled up by 12-31
const mkdtempSync = (at) => { const d = makeTemp(at); process.on('exit', () => rmSync(d, { recursive: true, force: true })); return d; };
process.setMaxListeners(0);

const tree = (files) => {
  const d = mkdtempSync(join(tmpdir(), 'gevn-'));
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t); }
  return d;
};

test('new key goes to the owner, new setting and new source go to Claude, new change notes are listed', () => {
  const old = tree({ '.env.example': 'A_KEY=\n', 'DATA_SOURCES.md': '| **A** | x | CC BY | y |\n', 'changelog.d/1-a.md': '- old\n' });
  const neu = tree({ '.env.example': 'A_KEY=\n# FOO_API_KEY=\nGEV_LIMIT=5\n', 'DATA_SOURCES.md': '| **A** | x | CC BY | y |\n| **B** | x | CC0 | y |\n', 'changelog.d/1-a.md': '- old\n', 'changelog.d/2-b.md': '- New layer: boats\n' });
  const n = needs(old, neu);
  assert.equal(n.owner.length, 1); assert.match(n.owner[0], /FOO_API_KEY/);
  assert.equal(n.claude.length, 2); assert.match(n.claude.join(), /GEV_LIMIT/); assert.match(n.claude.join(), /source B/);
  assert.deepEqual(n.changes, ['2-b: New layer: boats']);
  assert.match(toMarkdown(n, 'a', 'b'), /## Owner \(1\)/);
});

test('same engine: nothing for anyone', () => {
  const d = tree({ '.env.example': 'A_KEY=\n', 'DATA_SOURCES.md': '| **A** | x | CC BY | y |\n' });
  const n = needs(d, d);
  assert.deepEqual([n.owner, n.claude, n.changes], [[], [], []]);
});

test('undone items carry over to the next pin move; handled ones drop out (12-17: 15 jobs used to vanish)', () => {
  const prev = toMarkdown({ owner: [], claude: ['Claude: new engine setting GEV_OLD_ONE: decide value in ops/deploy/docker-compose.yml', 'Claude: new engine source Seattle Streetcar (s3.amazonaws.com): licence row in data/source-permissions.json, then show it', 'Claude: new engine setting GEV_DONE: decide value'], changes: [] }, 'a', 'b');
  const ours = { config: 'environment:\n  GEV_DONE: "1"\n', rows: ['{"name":"something else"}'] };
  const n = merge({ owner: [], claude: ['Claude: new engine setting GEV_NEW: decide value'], changes: [] }, prev, ours);
  assert.deepEqual(n.claude.map((x) => x.match(/setting (\w+)|source (.+?) \(/).slice(1).find(Boolean)), ['GEV_OLD_ONE', 'Seattle Streetcar', 'GEV_NEW']);
  const handled = merge(n, toMarkdown(n, 'b', 'c'), { config: 'GEV_OLD_ONE=1\nGEV_NEW: x', rows: ['{"name":"king county metro","url":"https://s3.amazonaws.com/kcm"}'] });
  assert.deepEqual(handled.claude, []);
  assert.equal(carried('no items here').length, 0);
});

test('a source is done only when its exact host is in a licence row; a parent domain is not enough', () => {
  const item = 'Claude: new engine source Wikimedia Commons, found through Wikidata (`www.wikidata.org/w/api.php`, `commons.wikimedia.org/w/api.php`): licence row in data/source-permissions.json';
  const open = (rows) => merge({ owner: [], claude: [item], changes: [] }, '', { config: '', rows }).claude.length;
  assert.equal(open(['{"name":"wikidata shipwrecks (query.wikidata.org/sparql)"}']), 1);
  assert.equal(open(['{"name":"wikidata (cc0)","url":"https://www.wikidata.org/wiki/x"}']), 1); // one of two hosts covered: still open
  assert.equal(open(['{"name":"wikidata (cc0)","url":"https://www.wikidata.org/wiki/x"}', '{"name":"wikimedia commons","url":"https://commons.wikimedia.org/w/api.php"}']), 0);
  assert.equal(merge({ owner: [], claude: ['Claude: new engine source Mystery feed: licence row'], changes: [] }, '', { config: '', rows: ['{"name":"mystery feed"}'] }).claude.length, 1);
});

test('two-part hosts count, and a longer host in a row does not close the job (verifier 0364456)', () => {
  const item = 'Claude: new engine source X feed (`septa.org/a`, `api.example.com/b`): licence row in data/source-permissions.json, then show it';
  const open = (rows) => merge({ owner: [], claude: [item], changes: [] }, '', { config: '', rows }).claude.length;
  assert.equal(open(['{"u":"https://api.example.com/b"}']), 1); // septa.org not covered
  assert.equal(open(['{"u":"https://api.example.com/b https://septa.org.evil.com"}']), 1);
  assert.equal(open(['{"u":"https://api.example.com/b and septa.org"}']), 0);
});

test('file names in a URL path are not hosts: a SeeSat-L style item closes when its one host has a row (verifier 03f4c53)', () => {
  const item = 'Claude: new engine source Amateur Optical Tracking (SeeSat-L) (`www.mmccants.org/tles/classfd.zip`, `www.mmccants.org/tles/inttles.zip`): licence row in data/source-permissions.json, then show it';
  const open = (rows) => merge({ owner: [], claude: [item], changes: [] }, '', { config: '', rows }).claude.length;
  assert.equal(open([]), 1);
  assert.equal(open(['{"u":"https://www.mmccants.org/tles/"}']), 0);
});

// 12-21 bug hunt P5-2: an owner key item closes only when our config SETS that key on a live line
const keyItem = 'OWNER sign-up: new engine key NEWS_API_KEY (see engine .env.example)';
test('a key item closes on a live line, an empty forced value included (gev-exclusion.env does that on purpose)', () => {
  assert.equal(stillOpen(keyItem, { config: 'NEWS_API_KEY=\n', rows: [] }), false);
  assert.equal(stillOpen(keyItem, { config: '      - NEWS_API_KEY: ${X}\n', rows: [] }), false);
});
test('a key item stays open when the key is commented out, or only the tail of another key name', () => {
  assert.equal(stillOpen(keyItem, { config: '# NEWS_API_KEY=abc\n', rows: [] }), true);
  assert.equal(stillOpen(keyItem, { config: 'OLD_NEWS_API_KEY=x\n', rows: [] }), true);
  assert.equal(stillOpen(keyItem, { config: 'NEWS_API_KEY_2=x\n', rows: [] }), true);
});

