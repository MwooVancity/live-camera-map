// Our address on screen for the whole film (owner 2026-11-30: "Make sure our vid shows godseyeview.ca our url. All vids").
// Run: node ops/video/url.mjs <ffmpeg> add <in> <out> [spot]   |   node ops/video/url.mjs <ffmpeg> check <film...>
import { spawnSync } from 'node:child_process';
import { resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

// a solid badge, so the check can compare pixels. Vertical spots lie inside what phone apps leave uncovered; pick the one that hides no words (a person looks).
export const spots = (w, h) => (h > w ? [[284, 1168], [284, 296]] : [[40, 995]]).map(([x, y]) => ({ x, y, w: 440, h: 76, size: 50 }));
const FONTS = 'C:/Windows/Fonts', text = (b, x, y) => `drawbox=x=${x}:y=${y}:w=${b.w}:h=${b.h}:color=0x05070c:t=fill,drawtext=fontfile=arialbd.ttf:text=godseyeview.ca:fontcolor=0x00d4ff:fontsize=${b.size}:x=${x}+(${b.w}-text_w)/2:y=${y}+(${b.h}-text_h)/2`;
const run = (ff, args) => { const r = spawnSync(ff, ['-hide_banner', ...args], { cwd: FONTS, encoding: 'utf8', maxBuffer: 1e8 }); return { status: r.status, text: `${r.stdout || ''}${r.stderr || ''}` }; };
// pure: ffmpeg ssim lines -> how many frames were compared and the worst one
export function readUrl(t, status = 0) { const s = [...t.matchAll(/All:([\d.]+)/g)].map((m) => +m[1]); return status !== 0 || s.length < 1 ? null : { frames: s.length, worst: Math.min(...s) }; }
// seconds: two frames a second must have been compared, or part of the film was not looked at
export function urlErrors(u, seconds) { if (!u || !Number.isFinite(u.worst) || !Number.isFinite(u.frames)) return ['address on screen: not measured']; if (u.frames < seconds * 2 - 2) return ['address on screen: not the whole film']; return u.worst < 0.9 ? [`address on screen: godseyeview.ca missing or covered (${u.worst})`] : []; }
export function size(ff, f) { const m = /Video:.*? (\d{3,5})x(\d{3,5})/.exec(run(ff, ['-i', f]).text); return m && [+m[1], +m[2]]; }
export function add(ff, i, o, spot = 0) { const b = spots(...size(ff, i))[spot]; if (!b) throw new Error('no such spot'); const r = run(ff, ['-y', '-loglevel', 'error', '-i', i, '-vf', text(b, b.x, b.y), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-map_metadata', '-1', '-movflags', '+faststart', o]); if (r.status) throw new Error(r.text); }
export function measure(ff, f) { const s = size(ff, f); if (!s) return null; return spots(...s).map((b) => at(ff, f, b)).filter(Boolean).sort((a, b) => b.worst - a.worst)[0] ?? null; }
function at(ff, f, b) { const r = run(ff, ['-i', f, '-f', 'lavfi', '-i', `color=0x05070c:s=${b.w}x${b.h}:r=2`, '-filter_complex', `[0:v]fps=2,crop=${b.w}:${b.h}:${b.x}:${b.y},format=gray[a];[1:v]${text(b, 0, 0)},format=gray[b];[a][b]ssim=stats_file=-:shortest=1`, '-loglevel', 'error', '-an', '-f', 'null', '-']); return readUrl(r.text, r.status); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ff0, mode, ...f] = process.argv.slice(2), ff = resolve(ff0), films = f.map((x) => resolve(x)); let bad = 0;
  if (mode === 'add') add(ff, films[0], films[1], +(f[2] || 0));
  else for (const x of films) { const m = measure(ff, x), d = /Duration: (\d+):(\d+):([\d.]+)/.exec(run(ff, ['-i', x]).text), e = urlErrors(m, d ? d[1] * 3600 + d[2] * 60 + +d[3] : NaN); console.log(e.length ? 'REFUSED' : 'PASS', basename(x), JSON.stringify(m), e.join('; ')); if (e.length) bad++; }
  process.exit(bad ? 1 : 0);
}
