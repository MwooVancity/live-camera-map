// Owner 12-12 "read every doc", narrowed 12-16 (owner: "is that guard dumb?"): only the engine docs that change how a public
// copy runs are watched. A changed one fails until its diff is read and data/engine-docs-read.json updated. Internal docs
// (status log, coding guides) are listed in ops/engine-needs.md by gev-update instead of blocking every commit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), E = 'g' + 'ev';
const read = JSON.parse(readFileSync(join(root, 'data/engine-docs-read.json'), 'utf8')).files;
export const WATCHED = ['README.md', 'SECURITY.md', 'DATA_SOURCES.md', '.env.example', 'docs/KNOWN-ISSUES.md', 'docs/SHARE-LINK-FORMAT.md'].map((f) => E + '/' + f);
test('the engine docs that affect our public copy are read at their current length', { skip: !existsSync(join(root, E, 'docs')) && 'engine not checked out' }, () => {
  const lines = (p) => readFileSync(join(root, p), 'utf8').split('\n').length;
  assert.deepEqual(WATCHED.filter((p) => existsSync(join(root, p)) && read[p] !== lines(p)), [], 'changed engine docs: read their diff, then update data/engine-docs-read.json');
});
