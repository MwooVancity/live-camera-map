// CI: merge browser-report-*/report.json from the shard jobs into browser-report/ (report.json + every screenshot).
// Usage: node tests/browser/merge-shards.mjs <shard count>
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { merge } from './shard.mjs';
const n = Number(process.argv[2]);
const dirs = readdirSync('.').filter((d) => /^browser-report-\d+$/.test(d));
const reports = dirs.map((d) => (existsSync(`${d}/report.json`) ? JSON.parse(readFileSync(`${d}/report.json`, 'utf8')) : null));
const all = merge(reports, n);
mkdirSync('browser-report', { recursive: true });
for (const d of dirs) cpSync(d, 'browser-report', { recursive: true });
writeFileSync('browser-report/report.json', JSON.stringify(all, null, 1));
console.log(`merged ${n} shards: ${all.results.length} results, ${all.results.filter((r) => r.status !== 'ok').length} not ok`);
