// Globe loading screen for /map/. Only real events move it (gev/src/app/embed.js read 12-16: the engine posts exactly one
// readiness message, 'gev:ready', to its framing page; 'gev:view-applied' only answers a 'gev:view' we never send).
// Real events: 'page' (our script runs), 'frame' (iframe load event), 'ready' (gev:ready). No percentage exists, so none is shown.
export const STAGES = [['page', 'Page loaded'], ['frame', 'Map engine downloaded'], ['ready', 'Globe drawn']];
export const TIMEOUT_MS = 45000;

// Returns the cover's state: 'loading' (stages done so far), 'ready' (remove cover) or 'failed' (no ready within 45 s).
export function loadState(seen, ms) {
  if (seen.has('ready')) return { state: 'ready' };
  if (ms >= TIMEOUT_MS) return { state: 'failed' };
  return { state: 'loading', done: STAGES.map(([k]) => seen.has(k)) };
}

// Wires the cover to the frame. win/timers injectable for the unit test.
// fullApp: the full engine (no ?embed=1) never posts gev:ready (gev/src/app/embed.js), so its page load ends our cover and the engine's own loading pill takes over.
export function watchLoading({ frame, cover, origin, fullApp = false, win = globalThis, now = () => Date.now(), every = setInterval, stop = clearInterval }) {
  let seen, t0, timer;
  const list = cover.querySelector('ol');
  const render = () => {
    const s = loadState(seen, now() - t0);
    if (s.state === 'ready') { stop(timer); cover.remove(); return; } // remove, not hidden: .map-loading is display:flex
    if (s.state === 'failed') { stop(timer); cover.dataset.state = 'failed'; return; }
    cover.dataset.state = 'loading';
    const last = s.done.lastIndexOf(true); // critic 12-17 #2: show the last stage the engine really reached, never the next one
    list.querySelectorAll('li').forEach((li, i) => { li.dataset.done = String(s.done[i]); li.dataset.current = String(i === last); });
    cover.style?.setProperty('--done', String((last + 1) / STAGES.length)); // bar: share of real stages reached (12-18 owner: a loading bar)
  };
  const start = () => { seen = new Set(['page']); t0 = now(); stop(timer); timer = every(render, 1000); render(); };
  frame.addEventListener('load', () => { seen.add('frame'); if (fullApp) seen.add('ready'); render(); });
  win.addEventListener('message', (e) => { if (e.source === frame.contentWindow && e.origin === origin && e.data?.type === 'gev:ready') { seen.add('ready'); render(); } });
  // Re-inserting the iframe reloads it fully (setting src to the same URL with a #hash may only move to the hash).
  cover.querySelector('button')?.addEventListener('click', () => { const p = frame.parentNode, n = frame.nextSibling; frame.remove(); start(); p.insertBefore(frame, n); });
  start();
  return render;
}
