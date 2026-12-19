// Refreshes the earthquake still (home hero + layer page) from the ENGINE itself.
// Usage A (live engine, headless, critic 12-16): node ops/reports/globe-shot.mjs --live [lat lon altMetres [mapStack [tag]]]
//   mapStack = engine map= value (gev/src/maps/catalog.js: osm, esri-imagery, ...); omitted = engine default. tag names the candidate file.
//   Opens https://live.godsatlas.com/?embed=1#v=2&...&l=e (engine default basemap: satellite Earth on stars), waits for
//   tiles, screenshots 420x420 at 2x, writes the candidate to site/public/globe-shots/quakes-<date>.candidate.png. It does NOT
//   replace the still: a person looks at the candidate first (dark on stars, magnitudes readable), then runs --accept.
// Usage B (CI browser-layers run): gh run download <run> -n browser-layers -D <dir>; node ops/reports/globe-shot.mjs <dir>
// --accept <png>: crops square, writes site/public/globe-shots/quakes-<date>.webp (960x954, 2x of the 480x477 box) and deletes older quakes-*.webp.
// The pages pick the newest quakes-*.webp at build (STILLS in site/src/pages/layers/[silo]/[layer].astro and site/src/lib/home-now.mjs).
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const req = createRequire(new URL('../../site/package.json', import.meta.url));
const out = new URL('../../site/public/globe-shots/', import.meta.url);
const [mode, ...rest] = process.argv.slice(2);
if (!mode) throw new Error('usage: globe-shot.mjs --live [lat lon alt] | --accept <png> | <browser-layers report dir>');

async function accept(png, when) {
  const sharp = req('sharp'), name = `quakes-${when.toISOString().slice(0, 10)}.webp`;
  const { width, height } = await sharp(png).metadata(), s = Math.min(width, height);
  await sharp(png).extract({ left: Math.floor((width - s) / 2), top: Math.floor((height - s) / 2), width: s, height: s }).resize(960, 954).webp({ quality: 82 }).toFile(fileURLToPath(new URL(name, out))); // 2x of the 480x477 box: sharp on phones
  for (const f of readdirSync(out)) if (/^quakes-.*\.(webp|candidate\.png)$/.test(f) && f !== name) rmSync(new URL(f, out));
  console.log('wrote site/public/globe-shots/' + name);
}

if (mode === '--live') {
  const [lat = 38, lon = -122, alt = 2500000] = rest.slice(0, 3).map(Number), [map, tag, lib] = rest.slice(3); // lib: engine data-library token (ledger.json), e.g. 03 = NASA Black Marble (public domain, 12-19)
  const { chromium } = req('playwright');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 420, height: 420 }, deviceScaleFactor: 2 }); // phone-sized view: engine labels stay the size a phone shows them (critic 12-16 #2)
  await page.goto(`https://live.godsatlas.com/?embed=1&welcome=0#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&l=e&sc=0${map && map !== '-' ? '&map=' + map : ''}${lib ? '&lib=' + lib : ''}`, { waitUntil: 'load', timeout: 90000 });
  // same readiness signal as tests/browser/engine-layers.browser.test.mjs:61
  await page.waitForFunction(() => window.__godsEyeView?.viewer?.scene?.globe?.tilesLoaded === true, null, { timeout: 90000, polling: 1000 }).catch(() => console.log('tiles not reported loaded after 90 s'));
  await page.waitForTimeout(8000);
  const when = new Date(), png = fileURLToPath(new URL(`quakes-${when.toISOString().slice(0, 10)}${tag ? '-' + tag : ''}.candidate.png`, out));
  await page.screenshot({ path: png });
  await browser.close();
  console.log('candidate ' + png + ' (look at it, then: --accept <that png>)');
} else if (mode === '--accept') {
  await accept(rest[0], new Date(statSync(rest[0]).mtime));
} else {
  const png = join(mode, 'quakes-desktop.png');
  if (!existsSync(png)) { console.log(`no ${png}: still kept as is`); process.exit(0); }
  const rep = join(mode, 'report.json');
  if (!existsSync(rep)) { console.log(`no ${rep}: cannot prove quakes passed, still kept`); process.exit(0); }
  const j = existsSync(rep) ? JSON.parse(readFileSync(rep, 'utf8')) : {}, r = [j.results || j].flat().find((x) => x?.id === 'quakes' && x.view === 'desktop');
  if (r && r.status !== 'ok') { console.log(`quakes desktop was ${r.status} in that run: still kept as is`); process.exit(0); }
  await accept(png, new Date(j.checkedAt || statSync(png).mtime));
}
