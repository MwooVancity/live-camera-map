// no-secrets rule: GitHub secret scanning + push protection (a push holding a known key is refused) must stay on.
// Enabled 2026-12-16 (owner: "delete the old shit"; the one-off session3b scan never scanned our code). Usage: node ops/harness/secret-scanning.mjs
import { execFileSync } from 'node:child_process';

const s = JSON.parse(execFileSync('gh', ['api', 'repos/MwooVancity/live-camera-map', '--jq', '.security_and_analysis'], { encoding: 'utf8' }));
const off = ['secret_scanning', 'secret_scanning_push_protection'].filter((k) => s?.[k]?.status !== 'enabled');
if (off.length) { console.error(`secret scanning OFF: ${off.join(', ')}`); process.exit(1); }
console.log('secret scanning + push protection: on');
