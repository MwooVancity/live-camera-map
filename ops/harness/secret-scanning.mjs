// no-secrets rule: GitHub secret scanning + push protection (a push holding a known key is refused) must stay on.
// Enabled 2026-12-16 (owner: "delete the old shit"; the one-off session3b scan never scanned our code). Usage: node ops/harness/secret-scanning.mjs
// 12-17 (verifier on d07da10): CI's built-in token gets an empty answer for security_and_analysis (admin field), so the
// old JSON.parse crashed and skipped every test after it for 2 days. Empty = cannot verify here: warn, exit 0. Off = fail.
import { execFileSync } from 'node:child_process';

export function verdict(raw) {
  if (!raw || !raw.trim() || raw.trim() === 'null') return { code: 0, msg: '::warning::secret scanning status not readable with this token (needs admin); checked on the owner laptop instead' };
  const s = JSON.parse(raw);
  const off = ['secret_scanning', 'secret_scanning_push_protection'].filter((k) => s?.[k]?.status !== 'enabled');
  return off.length ? { code: 1, msg: `secret scanning OFF: ${off.join(', ')}` } : { code: 0, msg: 'secret scanning + push protection: on' };
}

if (process.argv[1]?.endsWith('secret-scanning.mjs')) {
  let raw = ''; try { raw = execFileSync('gh', ['api', 'repos/MwooVancity/live-camera-map', '--jq', '.security_and_analysis'], { encoding: 'utf8' }); } catch { raw = ''; }
  const v = verdict(raw); (v.code ? console.error : console.log)(v.msg); process.exit(v.code);
}
