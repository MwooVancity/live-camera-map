// Code review 2026-11-25 batch C: site findings C1, C2, C3, C7, C8. Built-page tests need `npm run build` first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPages } from './helpers.mjs';

const pages = readPages();





test('C8: the /map/ footer does not claim no third-party fonts; other pages keep the claim', () => {
  const foot = (h) => (h.match(/<footer[\s\S]*<\/footer>/) || [''])[0];
  assert.ok(!/no third-party scripts or fonts/.test(foot(pages.get('/map/'))));
  assert.ok(/fonts/.test(foot(pages.get('/map/'))));
  assert.ok(/no other third-party scripts or fonts/.test(foot(pages.get('/about/'))));
  assert.ok(!/Camera data: Caltrans \(California Department of Transportation\) for California and DriveBC/.test(foot(pages.get('/'))));
});


// C9 (proposal only, behaviour NOT changed): the launch switch fails OPEN. This pins today's behaviour so a change is a deliberate edit.
test('C9: NOINDEX_ALL is true only for PUBLIC_NOINDEX=1; unset builds are indexable (documented risk)', async () => {
  const { execFileSync } = await import('node:child_process');
  const run = (v) => execFileSync(process.execPath, ['-e', "import('./src/config.mjs').then((m) => console.log(m.NOINDEX_ALL))"], { env: v === undefined ? Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'PUBLIC_NOINDEX')) : { ...process.env, PUBLIC_NOINDEX: v } }).toString().trim();
  assert.equal(run('1'), 'true');
  assert.equal(run('0'), 'false');
  assert.equal(run(undefined), 'false');
});

// Owner 2026-11-29, fresh review: on a phone the first camera came after 157 road buttons (Atlanta) or a wall of source text (Georgia).

// 12-20: Cloudflare Web Analytics is added to every page by the host, so the footer must not read as "no third-party script at all".
test('the footer names the visit counting (Privacy: Cloudflare Web Analytics on every page)', () => {
  const f = (pages.get('/about/').match(/<footer[\s\S]*<\/footer>/) || [''])[0];
  assert.ok(/only cookie-free Cloudflare visit counting and no other third-party scripts or fonts/.test(f));
});
