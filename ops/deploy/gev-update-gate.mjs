// Decides whether a newer GEV commit may become our pin (gev-update.yml). Usage: node ops/deploy/gev-update-gate.mjs <old gev dir> <new gev dir>
// Holds the update, with the reason, when a licence changed: a machine must not accept new terms.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { STUBS } from './gev-static.vite.config.mjs';

const read = (d, f) => (existsSync(join(d, f)) ? readFileSync(join(d, f), 'utf8').replaceAll('\r\n', '\n') : '');
const dirs = (d, f) => (existsSync(join(d, f)) ? readdirSync(join(d, f), { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name) : []);
// name -> licence cell, from every table row of DATA_SOURCES.md
export const licences = (md) => new Map(md.split('\n').filter((l) => l.startsWith('| **')).map((l) => l.split('|').map((c) => c.trim())).map((c) => [c[1], c[3] || '']));

export function holdReasons(oldDir, newDir, inventoried) {
  const out = [], mit = (d) => read(d, 'LICENSE').split('\n---')[0].trim();
  if (!mit(newDir) || mit(newDir) !== mit(oldDir)) out.push('the code licence changed');
  const a = licences(read(oldDir, 'DATA_SOURCES.md')), b = licences(read(newDir, 'DATA_SOURCES.md'));
  if (!b.size) out.push('DATA_SOURCES.md is missing or unreadable');
  // owner 12-15 "we are the engine": wording changes pass; hold only when a source turns non-commercial, closes or forbids.
  const ACCEPTED = existsSync('ops/deploy/gev-licence-accepted.json') ? JSON.parse(readFileSync('ops/deploy/gev-licence-accepted.json', 'utf8')).accepted.map((x) => x.name) : [];
  const RED = /non-?commercial|\bNC\b|BY-NC|closed|ends \d|discontinu|prohibit|not permitted|no longer/i;
  for (const [n, l] of b) if (a.has(n) && a.get(n) !== l && RED.test(l) && !RED.test(a.get(n)) && !ACCEPTED.includes(n)) out.push(`licence turned restrictive: ${n}`);
  for (const f of ['src/data/local_data', 'public/events']) for (const d of dirs(newDir, f)) if (!dirs(oldDir, f).includes(d) && !inventoried.some((x) => x.includes(d))) out.push(`new bundled data with no licence row: ${d}`);
  for (const f of Object.keys(STUBS)) if (!existsSync(join(newDir, f))) out.push(`restricted file moved: ${f}`);
  const scripts = JSON.parse(read(newDir, 'package.json') || '{}').scripts || {};
  for (const s of ['preinstall', 'install', 'postinstall', 'prepare']) if (scripts[s]) out.push(`install script added: ${s}`);
  return out;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const rows = JSON.parse(readFileSync('data/source-permissions.json', 'utf8')).sources.map((s) => s.folder || '');
  const why = holdReasons(process.argv[2], process.argv[3], rows);
  for (const w of why) console.log(`HOLD ${w}`);
  process.exit(why.length ? 1 : 0);
}
