// Paste-run in the browser on a locally served /layers/<slug>/ page (with ops/previews/clip-saver.mjs running).
// Records the layer globe for 6 s while a simulated slow drag turns it (works even with "reduce motion" on,
// where the globe does not spin by itself), makes a WebP poster from the first frame, and PUTs both to the saver.
// Usage in the page console: await recordClip('hazards')
window.recordClip = async (slug, { seconds = 6, kbps = 450, speed = 0.045 } = {}) => {
  const box = document.querySelector('.lg-earth');
  box.scrollIntoView({ block: 'center' });
  await new Promise((r) => setTimeout(r, 1500));
  const cv = box.querySelector('canvas'), b0 = box.getBoundingClientRect();
  const x0 = b0.left + b0.width * 0.75, y = b0.top + b0.height * 0.5;
  let x = x0;
  const ev = (t) => box.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 7, bubbles: true, pointerType: 'touch', isPrimary: true }));
  const rec = new MediaRecorder(cv.captureStream(30), { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: kbps * 1000 });
  const ch = [];
  rec.ondataavailable = (e) => ch.push(e.data);
  ev('pointerdown'); rec.start();
  const t0 = performance.now();
  await new Promise((r) => { const f = () => { const t = performance.now() - t0; x = x0 - t * speed; ev('pointermove'); t < seconds * 1000 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  rec.stop(); await new Promise((r) => (rec.onstop = r)); ev('pointercancel');
  const vid = new Blob(ch, { type: 'video/webm' });
  const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(vid);
  await new Promise((r) => (v.onloadeddata = r)); v.currentTime = 0.1; await new Promise((r) => (v.onseeked = r));
  const c2 = document.createElement('canvas'); c2.width = Math.round(v.videoWidth / 2); c2.height = Math.round(v.videoHeight / 2);
  c2.getContext('2d').drawImage(v, 0, 0, c2.width, c2.height);
  const poster = await new Promise((r) => c2.toBlob(r, 'image/webp', 0.6));
  const put = (n, b) => fetch('http://127.0.0.1:4329/' + n, { method: 'PUT', body: b }).then((r) => r.status);
  return { slug, video: vid.size, poster: poster.size, w: v.videoWidth, h: v.videoHeight, saved: [await put(slug + '.webm', vid), await put(slug + '.webp', poster)] };
};
