// A rebranded asset must get a new name, or Cloudflare keeps serving the old copy for a year (12-13 ships credit).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rebrandDist } from '../../ops/deploy/rebrand-dist.mjs';

test('changed assets and every file pointing at them get new names; untouched files keep theirs', () => {
  const d = mkdtempSync(join(tmpdir(), 'rb-'));
  try {
    mkdirSync(join(d, 'assets'));
    writeFileSync(join(d, 'index.html'), '<script src="/assets/main-AAA.js"></script><link href="/assets/plain-CCC.css">');
    writeFileSync(join(d, 'assets/main-AAA.js'), 'import("./chunk-BBB.js")');
    writeFileSync(join(d, 'assets/chunk-BBB.js'), "x='God's Eye View'");
    writeFileSync(join(d, 'assets/plain-CCC.css'), 'a{}');
    const r = rebrandDist(d);
    const files = readdirSync(join(d, 'assets'));
    assert.equal(r.renamed, 2);
    assert.ok(files.includes('plain-CCC.css'));
    const chunk = files.find((f) => f.startsWith('chunk-BBB-ga')), main = files.find((f) => f.startsWith('main-AAA-ga'));
    assert.ok(chunk && main, files.join(','));
    assert.match(readFileSync(join(d, 'assets', chunk), 'utf8'), /God's Atlas/);
    assert.ok(readFileSync(join(d, 'assets', main), 'utf8').includes(chunk));
    assert.ok(readFileSync(join(d, 'index.html'), 'utf8').includes('/assets/' + main));
    assert.equal(rebrandDist(d).renamed, 0, 'a second run changes nothing');
  } finally { rmSync(d, { recursive: true, force: true }); }
});
