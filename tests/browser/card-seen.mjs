// A8 (12-12): the engine paints cards on its 2D overlay canvas (gev/src/overlays/worldOverlay.js:1288), with no DOM
// node and no global, so the probe counts painted overlay pixels near the click. A card is a jump in painted pixels
// well above what the same spot changed with no click (moving planes, labels fading).
// ponytail: fixed thresholds; tune MIN_JUMP if a tiny card is missed.
export const MIN_JUMP = 1500; // a card is at least ~40x40 px of new paint
export function cardSeen(before, idle, after) {
  const noise = Math.abs(idle - before);
  return after - before >= Math.max(MIN_JUMP, 3 * noise);
}
// runs in the page: painted (alpha > 0) pixels on every 2D canvas in a box around x,y
export const paintedNear = ([x, y, r]) => {
  let n = 0;
  for (const c of document.querySelectorAll('canvas')) {
    const g = c.getContext('2d'); if (!g) continue;
    const k = c.width / (c.clientWidth || c.width), bx = Math.max(0, Math.round((x - r) * k)), by = Math.max(0, Math.round((y - r) * k));
    const w = Math.min(c.width - bx, Math.round(2 * r * k)), h = Math.min(c.height - by, Math.round(2 * r * k));
    if (w <= 0 || h <= 0) continue;
    const d = g.getImageData(bx, by, w, h).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
  }
  return n;
};
