// One continuous take of the live site. Captions and voice are laid over it at the moment things happen.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = '../live/ff/node_modules/ffmpeg-static/ffmpeg.exe', T = '../tts/out/', O = 'rev/take/'; rmSync(O, { recursive: true, force: true }); mkdirSync(O + 'f', { recursive: true });
const { D } = JSON.parse(readFileSync(T + 'durd.json', 'utf8'));
const W = 360, K = 3, TOP = 30, BAR = 52, CAP = 118, H = 440;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: K, isMobile: true, hasTouch: true }), p = await ctx.newPage(), still = await (await b.newContext({ viewport: { width: W, height: CAP }, deviceScaleFactor: K })).newPage();
const refused = []; await ctx.route(/dot\.ca\.gov/, (r) => { refused.push(r.request().url()); r.abort(); });
const png = async (f, h, html) => { await still.setViewportSize({ width: W, height: h }); await still.setContent(html); await still.screenshot({ path: f }); };
const barPng = (f, u) => png(f, BAR, `<body style="margin:0;background:#dfe3ea;height:${BAR}px;display:flex;align-items:center;padding:0 12px;box-sizing:border-box"><div style="flex:1;background:#fff;border-radius:22px;height:34px;display:flex;align-items:center;padding:0 16px;font:18px 'Segoe UI';white-space:nowrap;overflow:hidden">${u}</div></body>`);
const capPng = (f, t) => png(f, CAP, `<body style="margin:0;background:#05070c;color:#fff;font:800 27px/1.14 'Segoe UI';height:${CAP}px;display:grid;place-items:center;text-align:center;padding:0 12px;box-sizing:border-box"><div>${t}</div></body>`);
await p.goto('https://godseyeview.ca/'); await p.waitForTimeout(4500);
// the globe is the first thing on screen
const gb = await p.evaluate(() => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth - a.clientWidth)[0], r = c?.getBoundingClientRect(); return r ? { top: r.top + scrollY, h: r.height, w: r.width } : null; }); console.log('globe', gb);
await p.evaluate(() => { const s = document.querySelector('.kicker, .hero'); scrollTo({ top: 250, behavior: 'instant' }); }); await p.waitForTimeout(800);
const c = await ctx.newCDPSession(p), TS = []; let n = 0, t0 = 0; const now = () => (Date.now() - t0) / 1000, caps = [], bars = [], vo = [];
const say = (id, text) => { const t = now(); caps.push([t, text]); vo.push([t + 0.1, id]); return t; }, until = async (t) => { const w = t - now(); if (w > 0) await p.waitForTimeout(w * 1000); };
const glide = (px, ms) => p.evaluate(([px, ms]) => new Promise((r) => { const y0 = scrollY, s = performance.now(); const f = (t) => { const k = Math.min(1, (t - s) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo({ top: y0 + px * e, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [px, ms]);
const glideTo = async (re, off, ms) => { const px = await p.evaluate(([re, off]) => { const h = [...document.querySelectorAll('h2,h3')].find((x) => new RegExp(re, 'i').test(x.innerText)); return h.getBoundingClientRect().top - off; }, [re, off]); await glide(px, ms); };
c.on('Page.screencastFrame', (f) => { writeFileSync(`${O}f/${String(n++).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')); TS.push(f.metadata.timestamp); c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
await c.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W * K, maxHeight: H * K, everyNthFrame: 1 }); t0 = Date.now();
bars.push([0, 'godseyeview.ca']);
say('d1', 'Driving over<br><span style="color:#00d4ff">DONNER PASS?</span>');
const touch = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await touch('touchStart', 290, 190); for (let i = 1; i <= 46; i++) { await touch('touchMove', 290 - i * 4.6, 190); await p.waitForTimeout(34); } await touch('touchEnd');
await until(D.d1 + 0.3);
// search, for real
const x = p.locator('input[type=search]:visible').first(); const y = await x.evaluate((e) => e.getBoundingClientRect().top - 60); await glide(y, 450); say('d2', 'Search the road<br>or the place'); await x.click(); await p.keyboard.type('Donner Pass', { delay: 75 }); const o = p.locator('[role=option]:visible').filter({ hasText: 'Donner Pass' }).first(); await o.waitFor(); await p.waitForTimeout(250); await o.click(); await p.waitForURL(/donner-pass/); bars.push([now(), 'godseyeview.ca/passes/donner-pass']); await p.waitForLoadState('domcontentloaded');
say('d3', 'Official road report<br>comes first'); await p.waitForTimeout(150); await glide(130, Math.max(900, D.d3 * 900));
say('d4', '14 cameras,<br>west to east'); const s4 = now(); await glideTo('west to east', 12, 900); await glide(760, Math.max(1500, (D.d4 + 0.2) * 1000 - 900)); await until(s4 + D.d4 + 0.25);
say('d5', 'And where<br><span style="color:#ffb454">no camera looks</span>'); const s5 = now(); await glideTo('where you cannot see', 20, 1000); await glide(110, Math.max(1200, (D.d5 + 0.2) * 1000 - 1000)); await until(s5 + D.d5 + 0.2);
say('d6', 'Each one opens<br>at the road agency'); const s6 = now(); await glideTo('west to east', 10, 900);
const a = p.locator('main ol a[href*="dot.ca.gov"]:visible').first(), host = new URL(await a.getAttribute('href')).hostname; await a.evaluate((e) => { e.style.transition = 'background .5s'; e.style.background = 'rgba(0,212,255,.35)'; }); await p.evaluate((h) => { const d = document.createElement('div'); d.textContent = 'Opens at ' + h; d.style.cssText = "position:fixed;z-index:99999;left:16px;top:250px;background:#00d4ff;color:#001018;font:700 19px 'Segoe UI';padding:9px 14px;border-radius:9px;transform:translateX(-400px);transition:transform .5s ease"; document.body.append(d); requestAnimationFrame(() => { d.style.transform = 'none'; }); }, host); await glide(60, 1500); await until(s6 + D.d6 + 0.2);
say('d7', 'Send this to whoever<br>is driving'); const s7 = now(); await p.evaluate(() => { const d = document.createElement('div'); d.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(5,7,12,.95);color:#fff;font-family:'Segoe UI';display:grid;place-items:center;text-align:center;opacity:0;transition:opacity .6s;"; d.innerHTML = '<div style="animation:zz 5s linear both"><div style="font:800 38px \'Segoe UI\';color:#00d4ff">godseyeview.ca</div><p style="font:700 21px \'Segoe UI\'">Independent directory.<br>Not while driving.</p><p style="font:17px \'Segoe UI\';color:#b6c6d0">It never says a pass is open or safe.<br>Not the official God\'s Eye View project.<br>AI computer voice (Kokoro).<br>Globe: NASA EOSDIS GIBS.</p></div><style>@keyframes zz{from{transform:scale(.92)}to{transform:scale(1.06)}}</style>'; document.body.append(d); requestAnimationFrame(() => { d.style.opacity = 1; }); }); await until(s7 + D.d7 + 0.5);
const len = now(); await c.send('Page.stopScreencast'); await b.contexts()[1].pages()[0];
writeFileSync(O + 'f/list.txt', TS.map((x, i) => `file '${String(i).padStart(5, '0')}.jpg'\nduration ${Math.max(0.008, (TS[i + 1] ?? TS[i] + 0.1) - x).toFixed(4)}`).join('\n') + `\nfile '${String(TS.length - 1).padStart(5, '0')}.jpg'\n`);
const inp = ['-f', 'concat', '-safe', '0', '-i', O + 'f/list.txt'], lay = []; let k = 0;
for (const [i, [t, u]] of bars.entries()) { const f = `${O}b${i}.png`; await barPng(f, u); lay.push([t, bars[i + 1]?.[0] ?? 999, TOP, f]); }
for (const [i, [t, x]] of caps.entries()) { const f = `${O}c${i}.png`; await capPng(f, x); lay.push([t, caps[i + 1]?.[0] ?? 999, TOP + BAR, f]); }
for (const l of lay) inp.push('-loop', '1', '-i', l[3]); for (const [, id] of vo) inp.push('-i', `${T}${id}.wav`);
let fc = `[0:v]fps=30,scale=${W * K}:${H * K}:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop_duration=2,pad=1080:1920:0:${(TOP + BAR + CAP) * K}:color=0x05070c[v0]`;
lay.forEach(([a, z, yy], i) => { fc += `;[v${i}][${i + 1}:v]overlay=0:${yy * K}:enable='between(t,${a.toFixed(2)},${z === 999 ? 999 : (z - 0.001).toFixed(3)})'[v${i + 1}]`; });
vo.forEach(([t], i) => { fc += `;[${lay.length + 1 + i}:a]adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)}[a${i}]`; }); fc += `;${vo.map((_, i) => `[a${i}]`).join('')}amix=inputs=${vo.length}:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=8[ao]`;
execFileSync(FF, ['-y', '-loglevel', 'error', ...inp, '-filter_complex', fc, '-map', `[v${lay.length}]`, '-map', '[ao]', '-t', len.toFixed(2), '-r', '30', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-map_metadata', '-1', '-movflags', '+faststart', O + 'donner.mp4']);
execFileSync(FF, ['-y', '-loglevel', 'error', '-i', O + 'donner.mp4', '-vf', 'fps=1/2,scale=300:-1,tile=7x2', '-frames:v', '1', O + 'sheet.jpg']);
console.log('seconds', len.toFixed(1), 'frames', TS.length, 'fps', (TS.length / len).toFixed(0), 'agency requests blocked', refused.length); await b.close();
