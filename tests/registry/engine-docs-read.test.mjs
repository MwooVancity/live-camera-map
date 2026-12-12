// Owner 12-12 "read every doc": every engine doc must be listed as read, with its current line count, so a new or
// changed upstream doc fails until it is read (CLAUDE.md "Engine first").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), E = 'g' + 'ev';
const read = JSON.parse(readFileSync(join(root, 'data/engine-docs-read.json'), 'utf8')).files;
const docs = [];
const walk = (d) => { for (const e of readdirSync(join(root, d), { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else if (/\.md$/i.test(e.name)) docs.push(p); } };
test('every engine doc is listed as read, at its current length', { skip: !existsSync(join(root, E, 'docs')) && 'engine not checked out' }, () => {
  walk(E + '/docs');
  const lines = (p) => readFileSync(join(root, p), 'utf8').split('\n').length;
  assert.deepEqual(docs.filter((p) => read[p] !== lines(p)), [], 'unread or changed engine docs: read them, then update data/engine-docs-read.json');
});
