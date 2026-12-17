// Refreshes the home hero still from a browser-layers run (tests/browser/engine-layers.browser.test.mjs screenshots).
// Usage: gh run download <run> -n browser-layers -D <dir>; node ops/reports/globe-shot.mjs <dir>
// Takes <dir>/quakes-desktop.png, center-crops it square, writes site/public/globe-shots/quakes-<capture date>.webp (480x477,
// DESIGN.md home height) and deletes older quakes-*.webp. The home page picks the newest file at build (site/src/lib/home-now.mjs).
// Capture date = report.json checkedAt, else the png's file time. A layer the run did not call ok keeps the old still.
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = process.argv[2];
if (!dir) throw new Error('usage: globe-shot.mjs <browser-layers report dir>');
const png = join(dir, 'quakes-desktop.png');
if (!existsSync(png)) { console.log(`no ${png}: hero still kept as is`); process.exit(0); }
const rep = join(dir, 'report.json');
if (!existsSync(rep)) { console.log(`no ${rep}: cannot prove quakes passed, hero still kept`); process.exit(0); }
const j = existsSync(rep) ? JSON.parse(readFileSync(rep, 'utf8')) : {}, r = [j.results || j].flat().find((x) => x?.id === 'quakes' && x.view === 'desktop');
if (r && r.status !== 'ok') { console.log(`quakes desktop was ${r.status} in that run: hero still kept as is`); process.exit(0); }
const when = new Date(j.checkedAt || statSync(png).mtime);
const sharp = createRequire(new URL('../../site/package.json', import.meta.url))('sharp');
const out = new URL('../../site/public/globe-shots/', import.meta.url), name = `quakes-${when.toISOString().slice(0, 10)}.webp`;
const { width, height } = await sharp(png).metadata(), s = Math.min(width, height);
await sharp(png).extract({ left: Math.floor((width - s) / 2), top: Math.floor((height - s) / 2), width: s, height: s }).resize(480, 477).webp({ quality: 80 }).toFile(fileURLToPath(new URL(name, out)));
for (const f of readdirSync(out)) if (/^quakes-.*\.webp$/.test(f) && f !== name) rmSync(new URL(f, out));
console.log('wrote site/public/globe-shots/' + name);
