// Follow the README's terminal steps on this machine and write down what happened. No keys, no account, upstream untouched.
import { execSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import os from 'node:os';

const OUT = resolve('gevtest-out'), DIR = resolve(os.homedir(), 'gev-test'), r = { label: process.env.LABEL, date: new Date().toISOString(), os: `${os.type()} ${os.release()} ${os.arch()}`, cpus: os.cpus().length, ramGB: Math.round(os.totalmem() / 1e9), node: process.version, steps: [] };
mkdirSync(OUT, { recursive: true });
const save = () => writeFileSync(join(OUT, 'result.json'), JSON.stringify(r, null, 1));
const size = (d) => { let n = 0; for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isSymbolicLink()) continue; n += e.isDirectory() ? size(p) : statSync(p).size; } return n; };
const step = (name, cmd, cwd) => {
  const t = Date.now(); let ok = true, out = '';
  try { out = execSync(cmd, { cwd, encoding: 'utf8', stdio: 'pipe', timeout: 600000, maxBuffer: 1 << 26 }); } catch (e) { ok = false; out = `${e.stdout || ''}\n${e.stderr || ''}`; }
  r.steps.push({ name, cmd, ok, seconds: Math.round((Date.now() - t) / 100) / 10, tail: out.trim().slice(-2500) }); save(); console.log(name, ok, r.steps.at(-1).seconds + 's'); return ok;
};
step('clone', `git clone https://github.com/bilawalsidhu/gods-eye-view.git "${DIR}"`);
r.commit = execSync('git log -1 --format=%h,%cI', { cwd: DIR, encoding: 'utf8' }).trim(); r.version = JSON.parse(readFileSync(join(DIR, 'package.json'), 'utf8')).version;
r.cloneMB = Math.round(size(DIR) / 1e6);
step('npm ci', 'npm ci', DIR);
if (existsSync(join(DIR, 'node_modules'))) r.nodeModulesMB = Math.round(size(join(DIR, 'node_modules')) / 1e6);
{ const lock = JSON.parse(readFileSync(join(DIR, 'package-lock.json'), 'utf8')).packages; r.packages = Object.keys(lock).length - 1; r.installScripts = Object.entries(lock).filter(([, v]) => v.hasInstallScript).map(([k]) => k.replace(/^.*node_modules\//, '')); }
step('audit', 'npm audit --omit=dev --json', DIR); try { r.audit = JSON.parse(r.steps.at(-1).tail.slice(r.steps.at(-1).tail.indexOf('{'))).metadata?.vulnerabilities; } catch { r.audit = null; }
step('doctor', 'npm run doctor', DIR);
const t0 = Date.now(), dev = spawn('npm', ['run', 'dev'], { cwd: DIR, shell: true }); let log = '';
dev.stdout.on('data', (d) => (log += d)); dev.stderr.on('data', (d) => (log += d));
let up = false;
while (!up && Date.now() - t0 < 180000) { await new Promise((s) => setTimeout(s, 500)); for (const h of ['localhost', '127.0.0.1']) { try { const x = await fetch(`http://${h}:4173/`, { signal: AbortSignal.timeout(4000) }); if (x.ok) { up = h; break; } } catch { /* not yet */ } } }
r.devSeconds = up ? Math.round((Date.now() - t0) / 100) / 10 : null; r.url = up || null; r.devLog = log.slice(-2500); save();
if (up) {
  try {
    execSync('npm init -y && npm i playwright@1.49.1 --no-save && npx playwright install chromium', { cwd: OUT, stdio: 'pipe', timeout: 420000, shell: true });
    const { chromium } = await import('file://' + join(OUT, 'node_modules/playwright/index.mjs').replaceAll('\\', '/'));
    const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    for (const [n, o] of [['desktop', { viewport: { width: 1366, height: 800 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
      const p = await (await b.newContext(o)).newPage(), hosts = {}, errs = [];
      p.on('request', (q) => { try { const u = new URL(q.url()); if (u.protocol.startsWith('http') && !/^(localhost|127\.)/.test(u.hostname)) hosts[u.hostname] = (hosts[u.hostname] || 0) + 1; } catch { /* data: */ } });
      p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
      const s = Date.now(); await p.goto(`http://${up}:4173/`, { timeout: 120000, waitUntil: 'domcontentloaded' }); await p.waitForTimeout(45000);
      r[n] = { hostsWithoutAnyClick: hosts, errors: errs.slice(0, 5), ms: Date.now() - s, text: (await p.evaluate(() => document.body.innerText)).slice(0, 700) }; save();
      await p.screenshot({ path: join(OUT, `${n}.png`) });
    }
    await b.close();
  } catch (e) { r.browser = e.message.slice(0, 600); }
}
save(); console.log(JSON.stringify({ up, dev: r.devSeconds, hosts: r.desktop?.hostsWithoutAnyClick }));
// only evidence is kept
try { execSync(process.platform === 'win32' ? `rmdir /s /q "${join(OUT, 'node_modules')}"` : `rm -rf "${join(OUT, 'node_modules')}"`, { shell: true }); } catch { /* size only */ }
process.exit(0);
