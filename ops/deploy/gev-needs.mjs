// What a newer engine (GEV) commit needs from us, written for plan.md (owner 12-15: "all the new stuff that requires me ... automatically added").
// Usage: node ops/deploy/gev-needs.mjs <old gev dir> <new gev dir> [out.md]. Reads files only; runs no engine code.
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { licences } from './gev-update-gate.mjs';

const read = (d, f) => (existsSync(join(d, f)) ? readFileSync(join(d, f), 'utf8').replaceAll('\r\n', '\n') : '');
const envKeys = (d) => new Set([...read(d, '.env.example').matchAll(/^#?\s*([A-Z][A-Z0-9_]{3,})=/gm)].map((m) => m[1]));
const notes = (d) => (existsSync(join(d, 'changelog.d')) ? readdirSync(join(d, 'changelog.d')).filter((f) => f.endsWith('.md')) : []);
// A key, token or secret means an account somewhere: only the owner can sign up (passwords, terms).
const SIGNUP = /KEY|TOKEN|SECRET|PASSWORD|CLIENT_ID|USERNAME/;

export function needs(oldDir, newDir) {
  const ek = envKeys(oldDir), nk = [...envKeys(newDir)].filter((k) => !ek.has(k)).sort();
  const ol = licences(read(oldDir, 'DATA_SOURCES.md')), sources = [...licences(read(newDir, 'DATA_SOURCES.md')).keys()].filter((n) => !ol.has(n));
  const on = new Set(notes(oldDir)), changes = notes(newDir).filter((f) => !on.has(f)).sort()
    .map((f) => `${f.replace(/\.md$/, '')}: ${read(newDir, join('changelog.d', f)).replace(/^[-*\s]+/, '').split('\n')[0].slice(0, 160)}`);
  return {
    owner: nk.filter((k) => SIGNUP.test(k)).map((k) => `OWNER sign-up: new engine key ${k} (see engine .env.example); read data/accounts.json + gh secret list + Gmail first`),
    claude: [...nk.filter((k) => !SIGNUP.test(k)).map((k) => `Claude: new engine setting ${k}: decide value in ops/deploy/docker-compose.yml`),
      ...sources.map((s) => `Claude: new engine source ${s.replace(/\*/g, '')}: licence row in data/source-permissions.json, then show it`)],
    changes,
  };
}

// 12-17: the list used to hold only the latest update's items, so an undone job vanished at the next pin move (15 sat undone).
// Now earlier open items carry over, and an item leaves only when our own files show it handled.
const ITEM = /^- ((?:OWNER|Claude)[^\n]*)$/gm;
export const carried = (md) => [...(md || '').matchAll(ITEM)].map((m) => m[1]);
export function stillOpen(item, ours) {
  const key = item.match(/(?:setting|key) ([A-Z][A-Z0-9_]{3,})/)?.[1];
  // 12-21 bug hunt P5-2: the key must be SET on a live line (not commented out, not the tail of another key's name). An empty value counts: gev-exclusion.env forces keys empty on purpose, that is how we say "handled".
  if (key) return !ours.config.split('\n').some((l) => !/^\s*#/.test(l) && new RegExp(`(^|[^A-Za-z0-9_])${key}\\s*[:=]`).test(l));
  const src = item.match(/new engine source (.+?)(?: \(|, |: licence)/)?.[1];
  // 12-17: match by the source's web hosts, not its name (names differ: 'Open-Meteo Air Quality API, CAMS global model' vs row 'Open-Meteo').
  // The exact host (www. dropped) must appear in one licence row; parent domains are too loose (wikidata.org would match a different Wikidata row). No host = stays open.
  // a host never follows a '/' (classfd.zip in a path is a file, verifier 03f4c53)
  // hosts from the part before ': licence row' (so data/source-permissions.json is not read as a host); two-part hosts count (verifier 0364456)
  if (src) { const hosts = [...item.split(/: licence row/)[0].matchAll(/(?<![\/\w.-])([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})/gi)].map((m) => m[1].toLowerCase().replace(/^www\./, ''));
    // the host must start at a boundary (or after www.): 'wikidata.org' must not match inside 'query.wikidata.org'
    return !hosts.length || !hosts.every((h) => { const re = new RegExp(`(^|[^a-z0-9.-]|www\\.)${h.replace(/[.]/g, '\\.')}(?![a-z0-9.-])`); return ours.rows.some((r) => re.test(r)); }); }
  return true;
}
export function merge(n, prevMd, ours) {
  const keep = (list, prefix) => [...new Set([...carried(prevMd).filter((x) => x.startsWith(prefix)), ...list])].filter((x) => stillOpen(x, ours));
  return { ...n, owner: keep(n.owner, 'OWNER'), claude: keep(n.claude, 'Claude') };
}

export function toMarkdown(n, from, to) {
  return [`# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)`, `From ${from} to ${to}. Rewritten by gev-update on every pin move; open items carry over until our files show them done; plan.md links here.`, '',
    `## Owner (${n.owner.length})`, ...(n.owner.length ? n.owner.map((x) => `- ${x}`) : ['- nothing']), '',
    `## Claude (${n.claude.length})`, ...(n.claude.length ? n.claude.map((x) => `- ${x}`) : ['- nothing']), '',
    `## Engine change notes (${n.changes.length})`, ...n.changes.slice(0, 300).map((x) => `- ${x}`), ...(n.changes.length > 300 ? [`- ...and ${n.changes.length - 300} more`] : []), ''].join('\n');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [, , a, b, out] = process.argv;
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const cat = (fs) => fs.map((f) => read(root, f)).join('\n');
  const ours = { config: cat(['ops/deploy/docker-compose.yml', 'ops/deploy/docker-compose.preview.yml', 'ops/deploy/gev-exclusion.env', 'ops/deploy/server-setup.sh']), rows: JSON.parse(read(root, 'data/source-permissions.json') || '{"sources":[]}').sources.map((r) => JSON.stringify(r).toLowerCase()) };
  const md = toMarkdown(merge(needs(a, b), read(root, 'ops/engine-needs.md'), ours), process.env.FROM || 'old pin', process.env.TO || 'candidate');
  if (out) { mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, md); } else console.log(md);
}
