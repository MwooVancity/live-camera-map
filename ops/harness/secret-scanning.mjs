// no-secrets rule: GitHub secret scanning + push protection (a push holding a known key is refused) must stay on.
// Usage: node ops/harness/secret-scanning.mjs [--record]
// CI's built-in token gets an empty answer for security_and_analysis (admin field). Empty used to pass (fake check, 12-17).
// Now: empty passes ONLY if the owner's laptop (gh admin login, pre-commit hook with --record) wrote "on" to
// data/secret-scanning-check.json in the last 7 days. Off, unreadable with no fresh record, or a stale record = fail.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

export const RECORD = new URL('../../data/secret-scanning-check.json', import.meta.url);
const DAY = 864e5;

export function verdict(raw, record = null, now = Date.now()) {
  if (!raw || !raw.trim() || raw.trim() === 'null') {
    const age = record ? (now - Date.parse(record.date)) / DAY : Infinity;
    if (record?.result === 'on' && age >= 0 && age <= 7) return { code: 0, msg: `secret scanning not readable with this token; laptop check said on ${record.date}` };
    return { code: 1, msg: `secret scanning UNVERIFIED: token cannot read it and no laptop "on" record in 7 days (${record ? JSON.stringify(record) : 'no record'}); commit once on the owner laptop` };
  }
  const s = JSON.parse(raw);
  const off = ['secret_scanning', 'secret_scanning_push_protection'].filter((k) => s?.[k]?.status !== 'enabled');
  return off.length ? { code: 1, msg: `secret scanning OFF: ${off.join(', ')}`, result: 'off' } : { code: 0, msg: 'secret scanning + push protection: on', result: 'on' };
}

if (process.argv[1]?.endsWith('secret-scanning.mjs')) {
  let raw = ''; try { raw = execFileSync('gh', ['api', 'repos/MwooVancity/live-camera-map', '--jq', '.security_and_analysis'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { raw = ''; }
  let rec = null; try { rec = JSON.parse(readFileSync(RECORD, 'utf8')); } catch { /* none yet */ }
  const v = verdict(raw, rec);
  // --record (laptop pre-commit): store a real readable answer, at most once a day so commits do not churn the file.
  if (process.argv.includes('--record')) {
    if (v.result && (v.result !== rec?.result || Date.now() - Date.parse(rec?.date) > DAY)) writeFileSync(RECORD, JSON.stringify({ date: new Date().toISOString(), result: v.result }) + '\n');
    console.log(v.msg); process.exit(v.result === 'off' ? 1 : 0); // offline laptop: do not block the commit; CI judges the record
  }
  (v.code ? console.error : console.log)(v.msg); process.exit(v.code);
}
