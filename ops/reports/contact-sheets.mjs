// Owner 12-13: put the browser run's screenshots in front of ChatGPT. Groups a folder of PNGs into contact sheets: one
// sheet per layer (every step of its visitor journey, desktop row + phone row, each tile labelled), so a reviewer sees a
// layer's whole story in one image. Usage: node ops/reports/contact-sheets.mjs <shots folder> <out folder>
import { readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from '../../site/node_modules/sharp/lib/index.js';

const [src, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const STEPS = ['', 'card', 'panel', 'zoom', 'hover', 'zoomcard', 'drag', 'search', 'globe']; // globe: layer page -> its 3D globe link
const files = readdirSync(src).filter((f) => f.endsWith('.png'));
const ids = [...new Set(files.map((f) => f.replace(/-(desktop|phone)(-[a-z]+)?\.png$/, '')).filter((x) => !x.endsWith('.png')))];
const label = (text, w) => Buffer.from(`<svg width="${w}" height="28"><rect width="100%" height="100%" fill="#000"/><text x="6" y="20" font-family="Arial" font-size="18" fill="#fff">${text.replace(/[<&]/g, '')}</text></svg>`);
for (const id of ids) {
  const rows = [];
  for (const [view, w, h] of [['desktop', 480, 270], ['phone', 160, 346]]) {
    const tiles = [];
    for (const s of STEPS) {
      const f = `${id}-${view}${s ? '-' + s : ''}.png`;
      if (!files.includes(f)) continue;
      const img = await sharp(join(src, f)).resize(w, h, { fit: 'contain', background: '#222' }).png().toBuffer();
      tiles.push(await sharp({ create: { width: w, height: h + 28, channels: 3, background: '#000' } }).composite([{ input: label(`${view} ${s || 'open'}`, w), top: 0, left: 0 }, { input: img, top: 28, left: 0 }]).png().toBuffer());
    }
    if (tiles.length) rows.push({ tiles, w, h: h + 28 });
  }
  if (!rows.length) continue;
  const W = Math.max(...rows.map((r) => r.tiles.length * (r.w + 4))), H = rows.reduce((a, r) => a + r.h + 4, 34);
  const comp = [{ input: label(id, W), top: 0, left: 0 }];
  let y = 34;
  for (const r of rows) { r.tiles.forEach((t, i) => comp.push({ input: t, top: y, left: i * (r.w + 4) })); y += r.h + 4; }
  await sharp({ create: { width: W, height: H, channels: 3, background: '#111' } }).composite(comp).jpeg({ quality: 70 }).toFile(join(out, `${id}.jpg`));
}
console.log(`contact sheets: ${ids.length} layers -> ${out}`);
