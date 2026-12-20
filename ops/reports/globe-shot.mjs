// Retakes the home page picture from OUR live globe: the engine's own satellites over NASA Black Marble, and no other map or layer.
// No planes: OpenSky is approved for the live globe only (data/owner-approvals.json), not for a saved picture.
//   node ops/reports/globe-shot.mjs --live <candidate.png> [lat lon altMetres]    then LOOK at it
//   node ops/reports/globe-shot.mjs --accept <candidate.png>                      writes site/public/globe-shots/home-<date>.webp and home-<date>-800.webp, deletes older ones
// Licence: Esri stills are restricted, so Esri and OpenStreetMap are blocked while the picture is taken; NASA GIBS pictures are public domain
// (data/source-permissions.json nasa-gibs-...). Latitude stays at or under 25: above it the pole shows, where NASA has no picture.
import { mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const req = createRequire(new URL('../../site/package.json', import.meta.url));
const out = new URL('../../site/public/globe-shots/', import.meta.url), [mode, png, ...view] = process.argv.slice(2);
if (!png || !['--live', '--accept'].includes(mode)) throw new Error('usage: --live <candidate.png> [lat lon alt] | --accept <candidate.png>');

if (mode === '--live') {
  const [lat = 23, lon = -74, alt = 9500000] = view.map(Number);
  const { chromium } = req('playwright'), b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu'] }), p = await b.newPage({ viewport: { width: 1600, height: 1600 } });
  await p.route(/arcgisonline\.com|arcgis\.com|openstreetmap\.org/, (r) => r.abort());
  await p.goto(`https://live.godsatlas.com/?embed=1&welcome=0#v=2&lat=${lat}&lon=${lon}&alt=${alt}&heading=360&pitch=-90&roll=0&style=normal&l=s&sc=0&map=osm&lib=03`, { waitUntil: 'load', timeout: 90000 });
  const wait = (f) => p.waitForFunction(f, null, { timeout: 90000, polling: 500 });
  await wait(() => window.__godsEyeView?.dataManager?.isEnabled('satellites') && window.__godsEyeView.viewer.imageryLayers.length > 1);
  const kept = await p.evaluate(() => {
    const { viewer: v } = window.__godsEyeView, L = v.imageryLayers; let n = 0;
    for (let i = 0; i < L.length; i++) { const l = L.get(i), nasa = /gibs\.earthdata\.nasa\.gov/.test(String(l.imageryProvider?.url)); l.show = nasa; if (nasa) { l.alpha = 1; n++; } }
    return n;
  });
  if (kept !== 1) throw new Error('expected one NASA layer, found ' + kept);
  await wait(() => { const g = window.__godsEyeView; return g.dataManager.getAll().find((r) => r.id === 'satellites')?.stats?.lastUpdate && g.viewer.scene.globe.tilesLoaded; });
  await p.waitForTimeout(6000); // satellites fade in after their data; nothing on the page marks the end of that
  const on = await p.evaluate(() => { const d = window.__godsEyeView.dataManager; return [...d.layers.keys()].filter((id) => d.isEnabled(id)); });
  console.log('layers on: ' + on.join(', ')); if (!on.includes('satellites') || on.some((id) => !['satellites', 'lib-nasa-black-marble'].includes(id))) throw new Error('wrong layers in the picture');
  await p.screenshot({ path: png }); await b.close(); console.log('look at it, then: --accept ' + png);
} else {
  const sharp = req('sharp'), day = statSync(png).mtime.toISOString().slice(0, 10), names = [`home-${day}.webp`, `home-${day}-800.webp`];
  mkdirSync(out, { recursive: true });
  // 1480 of 1600: leaves out the globe's own small "Data attribution" link, whose credits the page writes out
  for (const [i, size] of [1480, 800].entries()) await sharp(png).extract({ left: 60, top: 60, width: 1480, height: 1480 }).resize(size, size).webp({ quality: 80 }).toFile(fileURLToPath(new URL(names[i], out)));
  for (const f of readdirSync(out)) if (/^home-\d{4}-\d{2}-\d{2}(-800)?\.webp$/.test(f) && !names.includes(f)) rmSync(new URL(f, out));
  console.log('wrote ' + names.join(', '));
}
