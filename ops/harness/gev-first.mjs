// GEV first (owner 2026-11-29: "Figure out thr proper harness so we always check gev").
// 1) Before any edit of a page, layout, component, stylesheet or page script: in the last 2 hours of THIS session GEV's own interface code was read
//    OR GEV was seen on screen (a screenshot taken on the running map). Scripts run from the shell are opened and checked too.
// 2) A commit that touches those files needs a line  GEV: <file under gev/> | <exact text in that file that is followed>
// Used by hook-pretool.mjs (edits) and .githooks/commit-msg (commits). Cannot see: whether the result really looks like GEV; a person judges that.
import { readFileSync, existsSync, openSync, readSync, closeSync, fstatSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const WINDOW_MS = 2 * 3600000;
const UI = /site[\\/]+(?:src[\\/]+(?:(?:pages|layouts|components|styles|scripts)[\\/]+[^\s'"`]*\.(?:astro|css|ts|js|mjs)|[^\s'"`]*\.css)|public[\\/]+[^\s'"`]*\.css)/i;
export const isUi = (p) => typeof p === 'string' && UI.test(p.replaceAll('\\', '/'));

// Text that reads GEV's interface code or its docs (not just any file of gev/).
const GEV_CODE = /gev[\\/]+(?:src[\\/]+(?:ui|styles|hud|layers|layerPanel)|docs[\\/]+|index\.html)|(?:^|[\s"'])src[\\/]+ui[\\/]+/i;
const GEV_LIVE = /worldtrafficcameras-map\.pages\.dev|(?:127\.0\.0\.1|localhost):5173|godseyeview\.ca\/map|godsatlas\.com\/map/i;
const READERS = new Set(['Read', 'Grep', 'Bash', 'PowerShell']);

// lines = transcript JSONL lines. Returns [] when one look was made, else both words.
export function missingLook(lines, now = Date.now()) {
  const pending = new Map();
  let code = false, screen = false;
  for (const l of lines) {
    let j; try { j = JSON.parse(l); } catch { continue; }
    if (!j || typeof j !== "object") continue;
    const t = Date.parse(j.timestamp);
    if (Number.isNaN(t) || now - t > WINDOW_MS || t - now > 300000 || !Array.isArray(j.message?.content)) continue;
    for (const c of j.message.content) {
      if (c.type === 'tool_use') pending.set(c.id, c);
      if (c.type !== 'tool_result' || c.is_error === true) continue; // a refused or failed call is not a look
      const u = pending.get(c.tool_use_id);
      if (!u) continue;
      const out = JSON.stringify(c.content ?? '');
      if (READERS.has(u.name) && GEV_CODE.test(JSON.stringify(u.input)) && out.length > 400) code = true;
      if (/claude-in-chrome|Claude_Browser/.test(u.name) && /"type":"image"/.test(out) && GEV_LIVE.test(out)) screen = true;
    }
  }
  return code || screen ? [] : ['code', 'screen']; // owner 2026-11-29: "Either repo or terminal"
}

// Last 40 MB of the transcript (it can be 200 MB; two hours fit).
export function tailLines(file, max = 40 * 1024 * 1024) {
  const fd = openSync(file, 'r');
  try {
    const size = fstatSync(fd).size, n = Math.min(size, max), b = Buffer.alloc(n);
    readSync(fd, b, 0, n, size - n);
    return b.toString('utf8').split('\n');
  } finally { closeSync(fd); }
}

const WRITES = /\b(?:rm|mv|cp|tee|patch|truncate|perl)\b|sed\s+(?:-\w+\s+)*-i|sed\s+-\w*i|>>?|git\s+(?:apply|checkout|restore)|Add-Content|Set-Content|Out-File|Remove-Item|Move-Item|Copy-Item|writeFile|appendFile|createWriteStream|\.replace\(/;
// Does this tool call change a UI file? Looks inside script files that the command runs.
export function touchesUi(tool, input, read = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '')) {
  if (['Edit', 'Write', 'NotebookEdit'].includes(tool)) return isUi(input.file_path || input.notebook_path);
  if (!['Bash', 'PowerShell'].includes(tool) || typeof input.command !== 'string') return false;
  const c = input.command;
  if (/^\s*git\s+commit\b/.test(c)) return false; // the commit has its own check
  const vars = Object.fromEntries([...c.matchAll(/\b([A-Za-z_]\w*)=["']?([^"'\s;&]+)/g)].map((m) => [m[1], m[2]]));
  const texts = [c];
  for (const m of c.matchAll(/(?:node|python3?|bash|sh)\s+(?:-\S+\s+)*["']?([^\s"';&|]+\.(?:mjs|cjs|js|py|sh|ps1))/g)) {
    const f = m[1].replace(/\$\{?(\w+)\}?/g, (_, v) => vars[v] ?? '').replace(/^\/([a-z])\//i, '$1:/');
    if (/(?:^|[\\/])ops[\\/]|\.test\.mjs$/.test(f) && !/scratchpad/.test(f)) continue; // the project's own tools and tests
    const s = read(f) || read(resolve(ROOT, f));
    if (s && isUi(s) && /writeFile|appendFile|createWriteStream|open\(.*['"][wa]|sed\s+-i/.test(s)) return true;
  }
  // cd into the interface folder, then a write to a bare file name
  if (/\bcd\s+["']?\S*site[\\/]src[\\/](?:pages|layouts|components|styles|scripts)/i.test(c) && c.split(/&&|;|\n/).some((p) => /\.(?:astro|css|ts|js|mjs)\b/.test(p) && WRITES.test(p.replace(/2?>\s*\/dev\/null|2>&1/g, '')))) return true;
  return texts.some((t) => t.split(/&&|;|\n/).some((part) => isUi(part) && WRITES.test(part.replace(/2?>\s*\/dev\/null|2>&1/g, ''))));
}

export function editVerdict(j) {
  if (!touchesUi(j.tool_name, j.tool_input || {})) return null;
  let miss;
  try { miss = missingLook(tailLines(j.transcript_path)); } catch { return 'GEV first: the session record could not be read, so a look at GEV cannot be confirmed. Interface edit refused.'; }
  if (!miss.length) return null;
  return `GEV first: before changing a page, ${miss.map((m) => (m === 'code' ? 'READ how GEV does it (gev/src/ui, gev/src/ui/styles or gev/docs)' : 'LOOK at it: open the live GEV map in Chrome and take a screenshot')).join(' or ')} in this session (last 2 hours).`;
}

// Commit message check. read(path) returns file text or null.
export function commitErrors(message, staged, read = (f) => (existsSync(resolve(ROOT, f)) ? readFileSync(resolve(ROOT, f), 'utf8') : null)) {
  if (!staged.some(isUi)) return [];
  const rows = [...message.matchAll(/^GEV:\s*(\S+)\s*\|\s*(.+?)\s*$/gm)];
  if (!rows.length) return ['interface files are staged: add a line  GEV: gev/src/ui/... | <exact text in that file you follow>'];
  const out = [];
  for (const [, f, text] of rows) {
    const p = f.replaceAll('\\', '/');
    if (!/^gev\/(?:src|docs|index\.html)/.test(p) || p.includes('..')) { out.push(`${f} is not a GEV source or docs file`); continue; }
    const s = read(p);
    if (s === null) out.push(`${f} does not exist`);
    else if (text.length < 5 || !s.includes(text)) out.push(`"${text}" is not in ${f}`);
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv[2] === 'commit') {
  const staged = execFileSync('git', ['diff', '--cached', '--name-only'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const errs = commitErrors(readFileSync(process.argv[3], 'utf8'), staged);
  if (errs.length) { console.error('COMMIT BLOCKED (GEV first):\n' + errs.join('\n')); process.exit(1); }
}
