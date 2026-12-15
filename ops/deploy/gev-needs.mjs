// What a newer engine (GEV) commit needs from us, written for plan.md (owner 12-15: "all the new stuff that requires me ... automatically added").
// Usage: node ops/deploy/gev-needs.mjs <old gev dir> <new gev dir> [out.md]. Reads files only; runs no engine code.
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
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

export function toMarkdown(n, from, to) {
  return [`# Engine changes waiting on us (auto, ops/deploy/gev-needs.mjs)`, `From ${from} to ${to}. Rewritten by gev-update on every pin move; plan.md links here.`, '',
    `## Owner (${n.owner.length})`, ...(n.owner.length ? n.owner.map((x) => `- ${x}`) : ['- nothing']), '',
    `## Claude (${n.claude.length})`, ...(n.claude.length ? n.claude.map((x) => `- ${x}`) : ['- nothing']), '',
    `## Engine change notes (${n.changes.length})`, ...n.changes.slice(0, 300).map((x) => `- ${x}`), ...(n.changes.length > 300 ? [`- ...and ${n.changes.length - 300} more`] : []), ''].join('\n');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [, , a, b, out] = process.argv;
  const md = toMarkdown(needs(a, b), process.env.FROM || 'old pin', process.env.TO || 'candidate');
  if (out) { mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, md); } else console.log(md);
}
