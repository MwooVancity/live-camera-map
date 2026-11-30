import { writeFileSync, copyFileSync, mkdirSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const S = process.argv[1].replaceAll('\\', '/').replace('hfmk.mjs', ''), P = S + 'hf/donner/', FF = S + 'live/ff/node_modules/ffmpeg-static/ffmpeg.exe'; mkdirSync(P + 'assets', { recursive: true });
for (const f of readdirSync(P + 'assets')) rmSync(P + 'assets/' + f, { recursive: true });
const U = S + 'pw/rev/uses/', cut = (n, ss) => execFileSync(FF, ['-y', '-loglevel', 'error', '-ss', String(ss), '-i', U + n + '.mp4', '-c:v', 'libx264', '-crf', '14', '-g', '15', '-pix_fmt', 'yuv420p', '-an', P + 'assets/' + n + '.mp4']);
cut('globe', 0); execFileSync(FF, ['-y','-loglevel','error','-i',U+'globe.mp4','-vf','setpts=1.15*PTS,fps=30','-c:v','libx264','-crf','14','-g','15','-pix_fmt','yuv420p','-an',P+'assets/globe2.mp4']); cut('pass', 0); cut('road', 0); cut('city', 0); cut('north', 0);
const { D } = JSON.parse(readFileSync(S + 'tts/out/duru.json', 'utf8'));
for (let i = 1; i <= 6; i++) copyFileSync(S + `tts/out/u${i}.wav`, P + `assets/u${i}.wav`);
copyFileSync(S + 'hf/node_modules/gsap/dist/gsap.min.js', P + 'assets/gsap.min.js');
const seg = [], caps = ['The blue dots are<br><b>public cameras</b>', 'Crossing<br><b>Donner Pass?</b>', '<b>Road trip?</b><br>I-5, three states', 'Heading into<br><b>Los Angeles?</b>', 'Or wander up<br><b>to Norway</b>'], bars = ['', '/passes/donner-pass', '/roads/i-5', '/cameras/.../los-angeles', '/cameras/norway'], names = ['globe', 'pass', 'road', 'city', 'north'];
let t = 0; for (let i = 0; i < 5; i++) { const d = +(Math.max(2.5, D['u' + (i + 1)] + 0.25)).toFixed(2); seg.push({ n: names[i], s: +t.toFixed(2), d }); t += d; }
const END = +t.toFixed(2), LEN = +(END + D.u6 + 0.5).toFixed(2); console.log(seg, END, LEN);
const s4 = seg.slice(1);
writeFileSync(P + 'index.html', `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920"><script src="assets/gsap.min.js"></script><style>
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#05070c;font-family:Inter,sans-serif;color:#fff}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#05070c}
.cap{position:absolute;left:120px;top:300px;width:768px;height:190px;z-index:7}.in{font:900 70px/1.1 Inter;letter-spacing:-2px;text-shadow:0 4px 30px #000}.x{text-shadow:0 2px 24px #000,0 0 8px #000}.cap b{color:#00d4ff}
#gw{position:absolute;left:-1176px;top:330px;width:2400px;height:1350px;transform-origin:70% 52%;z-index:1}.gl{position:absolute;left:-1176px;top:330px;width:2400px;height:1350px;-webkit-mask-image:radial-gradient(circle 640px at 1680px 702px,#000 90%,transparent 100%)}.gl video{width:2400px;height:1350px;display:block}#gw video{-webkit-mask-image:radial-gradient(circle 640px at 1680px 702px,#000 90%,transparent 100%);width:2400px;height:1350px;display:block}
.card{position:absolute;left:120px;top:520px;width:768px;height:1180px;border-radius:34px;overflow:hidden;z-index:3}
.bar{position:absolute;left:0;top:0;width:768px;height:76px;background:#dfe3ea;color:#111;font:700 34px/76px Inter;padding-left:30px;z-index:2}
.v{position:absolute;left:0;top:76px;width:768px;height:1194px}.v video{width:768px;height:1194px;display:block;}.v{transform-origin:50% 30%}
#end{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:9}#e0{position:absolute;left:0;top:0;width:1080px;height:1920px;background:#05070c}.x{position:absolute;left:120px;width:768px}
</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="${LEN}" data-width="1080" data-height="1920">
<div id="gw"><video id="vglobe" class="clip" src="assets/globe.mp4" muted playsinline data-start="0" data-duration="${seg[0].d}" data-track-index="0"></video></div>
${s4.map((x, i) => `<div class="card" id="c${x.n}"><div id="k${x.n}" style="position:absolute;left:0;top:0;width:768px;height:1180px;background:#0a0e14;opacity:0"><div class="bar">godseyeview.ca${bars[i + 1]}</div><div class="v" id="z${x.n}"><video id="v${x.n}" class="clip" src="assets/${x.n}.mp4" muted playsinline data-start="${x.s}" data-duration="${x.d}" data-track-index="2"></video></div></div></div>`).join('\n')}
${seg.map((x, i) => `<div class="cap clip" id="p${x.n}" data-start="${x.s}" data-duration="${x.d}" data-track-index="3"><div class="in" id="i${x.n}">${caps[i]}</div></div>`).join('\n')}
<div id="end"><div id="e0" style="opacity:0"><div class="gl" id="g2" style="opacity:.5"><video id="vg2" class="clip" src="assets/globe2.mp4" muted playsinline data-start="${END}" data-duration="${+(LEN - END).toFixed(2)}" data-track-index="6"></video></div><div class="x" id="e1" style="top:400px;font:900 92px/1 Inter;letter-spacing:-4px;color:#00d4ff">godseyeview.ca</div><div class="x" id="e2" style="top:540px;font:900 64px/1.12 Inter">Free. No account.<br>Not while driving.</div><div class="x" id="e3" style="top:740px;font:700 36px/1.42 Inter;color:#d5e0e8">Independent directory. Links only.<br>Not the official God's Eye View project.<br>AI computer voice (Kokoro).<br>Globe: NASA EOSDIS GIBS.<br>Data: Caltrans, WSDOT, ODOT, Statens<br>vegvesen (NLOD 2.0); others on the site.</div></div></div>
${[...seg.map((x) => x.s), END].map((s, i) => `<audio id="a${i + 1}" src="assets/u${i + 1}.wav" data-start="${(s + 0.08).toFixed(2)}" data-duration="${D['u' + (i + 1)]}" data-track-index="${8 + (i % 2)}"></audio>`).join('\n')}
</div><script>const tl=gsap.timeline({paused:true});
tl.fromTo('#gw',{scale:1.25},{scale:1,duration:${seg[0].d},ease:'power2.out'},0);
${s4.map((x, i) => `tl.set('#k${x.n}',{opacity:1},${x.s});tl.fromTo('#k${x.n}',{${['y:1000,scale:1.1', 'x:800', 'x:-800', 'y:-1000'][i]},filter:'blur(16px)'},{x:0,y:0,scale:1,filter:'blur(0px)',duration:.45,ease:'expo.out',immediateRender:false},${x.s});tl.fromTo('#i${x.n}',{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)',duration:.18},${x.s});`).join('\n')}
${s4.map((x)=>`tl.fromTo('#z${x.n}',{scale:1.12},{scale:1.3,duration:${x.d},ease:'none'},${x.s});`).join('')}
tl.set('#e0',{opacity:1},${END});tl.fromTo('#e0',{clipPath:'circle(0px at 504px 1000px)'},{clipPath:'circle(2200px at 504px 1000px)',duration:.5,ease:'power2.inOut',immediateRender:false},${END});tl.fromTo('#g2',{y:420},{y:420,duration:.1},0);
tl.fromTo('#e1',{x:-140,opacity:0},{x:0,opacity:1,duration:.5,ease:'expo.out'},${(END + .2).toFixed(2)});tl.fromTo('#e2',{y:70,opacity:0},{y:0,opacity:1,duration:.5,ease:'expo.out'},${(END + 1).toFixed(2)});tl.fromTo('#e3',{opacity:0,y:40},{opacity:1,y:0,duration:.6,ease:'expo.out'},${(END + 1.7).toFixed(2)});
window.__timelines=window.__timelines||{};window.__timelines['main']=tl;tl.seek(0);</script></body></html>`);
