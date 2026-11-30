// Is it a moving clip or stills in a row? Run: node ops/video/motion.mjs <ffmpeg> <film...>
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// pure: ffmpeg text -> numbers. A cut between stills is one busy frame, so it does not hide the stillness around it.
export function readMotion(text, status = 0) {
  if (status !== 0) return null;
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(text); if (!d) return null;
  const seconds = d[1] * 3600 + d[2] * 60 + +d[3], starts = [...text.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]), ends = [...text.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => +m[1]);
  const still = starts.map((s, i) => [s, ends[i] ?? seconds]).map(([a, b]) => [a, +(b - a).toFixed(1)]);
  const total = still.reduce((n, x) => n + x[1], 0);
  return { seconds: +seconds.toFixed(1), longestStill: Math.max(0, ...still.map((x) => x[1])), stillShare: +(total / seconds).toFixed(2), still };
}
// whole film, end card included: no stretch over 2 s, at most a quarter of the time still
export function motionErrors(m) { const e = []; if (!m || !Number.isFinite(m.longestStill) || !Number.isFinite(m.stillShare) || !Array.isArray(m.still)) return ['motion: not measured']; const open = m.still.reduce((n, [a, d]) => n + Math.max(0, Math.min(3, a + d) - a), 0); if (open > 1.2) e.push(`motion: ${open.toFixed(1)} of the first 3 s stand still`); if (m.longestStill > 2) e.push(`motion: ${m.longestStill} s without movement`); if (m.stillShare > 0.25) e.push(`motion: ${Math.round(m.stillShare * 100)}% of the film is still`); return e; }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ff, ...films] = process.argv.slice(2); let bad = 0;
  for (const f of films) { const r = spawnSync(ff, ['-hide_banner', '-i', f, '-vf', 'crop=iw:ih*0.5:0:ih*0.34,fps=10,scale=200:-2,freezedetect=n=0.006:d=0.5', '-an', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 5e7 }); const m = readMotion(r.stderr || '', r.status), e = motionErrors(m); console.log(`${e.length ? 'REFUSED' : 'PASS'} ${f.split(/[\\/]/).pop()} ${m ? `${m.seconds}s longest still ${m.longestStill}s, still ${Math.round(m.stillShare * 100)}%` : ''} ${e.join('; ')}`); if (e.length) bad++; }
  process.exit(bad ? 1 : 0);
}
