// Layer history as plain JSON files, no database (CLAUDE.md hard rule, owner 2026-12-06: "I don't want to keep layer
// history as like infinite bloat. We need to automatically delete every once in a while as a hard rule").
// Every write prunes: files older than KEEP_DAYS in that layer's folder are deleted in the same call, so history can
// never grow past one week whatever runs it. File name = <ISO time with ':' as '-'>.json, so names sort by time.
import { mkdirSync, writeFileSync, readdirSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const KEEP_DAYS = 7;
const NAME = /^(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}(?:\.\d{3})?Z)\.json$/;
const timeOf = (f) => { const m = NAME.exec(f); return m ? Date.parse(m[1].replace(/T(\d{2})-(\d{2})-(\d{2})/, 'T$1:$2:$3')) : NaN; };

// Writes one snapshot for `layer` under `root`, then deletes every snapshot of that layer older than keepDays.
// Returns { file, deleted }. A layer id must be a plain slug (no path tricks).
export function writeSnapshot(root, layer, data, { now = new Date(), keepDays = KEEP_DAYS } = {}) {
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(layer)) throw new Error(`bad layer id: ${layer}`);
  if (!(keepDays > 0)) throw new Error('keepDays must be > 0');
  const dir = join(root, layer);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${now.toISOString().replace(/:/g, '-')}.json`);
  writeFileSync(file, JSON.stringify(data));
  return { file, deleted: prune(dir, { now, keepDays }) };
}

// Deletes snapshot files older than keepDays; leaves any other file alone. Returns the deleted names.
export function prune(dir, { now = new Date(), keepDays = KEEP_DAYS } = {}) {
  const cutoff = now.getTime() - keepDays * 86400000, gone = [];
  for (const f of readdirSync(dir)) {
    const t = timeOf(f);
    if (Number.isFinite(t) && t < cutoff) { rmSync(join(dir, f), { force: true }); gone.push(f); }
  }
  return gone;
}

// Snapshots of one layer between `from` and `to` (Date), oldest first, for a 1 h - 7 day time filter.
export function readRange(root, layer, from, to) {
  const dir = join(root, layer);
  let names = [];
  try { names = readdirSync(dir); } catch { return []; }
  return names.filter((f) => { const t = timeOf(f); return t >= from.getTime() && t <= to.getTime(); }).sort()
    .map((f) => ({ at: new Date(timeOf(f)).toISOString(), data: JSON.parse(readFileSync(join(dir, f), 'utf8')) }));
}
