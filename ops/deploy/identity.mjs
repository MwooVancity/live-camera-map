// Deploy identity record (12-21, ChatGPT review R6: "you cannot say which engine you are checking"). After every deploy, write down
// which site commit went out, which engine commit is pinned (ops/upstream-base.txt) and which engine bundle the live page really serves,
// so "what is live" can be answered from the deploy run. Records only: it never fails a deploy and never touches the server.
// Usage: node ops/deploy/identity.mjs https://live.godsatlas.com   (writes to $GITHUB_STEP_SUMMARY when set)
import { readFileSync, appendFileSync } from 'node:fs';

// first engine script bundle the page loads (Vite writes it as /assets/<name>-<hash>.js; the name changes with every build)
export const bundleOf = (html) => /\/assets\/[A-Za-z0-9_.-]+\.js/.exec(String(html))?.[0] || null;
export const pinOf = (text) => /^[0-9a-f]{40}/.exec(String(text).trim())?.[0] || null;
export const line = ({ sha, pin, bundle }) => `site=${(sha || 'unknown').slice(0, 8)} pinned-engine=${(pin || 'unknown').slice(0, 8)} served-bundle=${bundle || 'NOT FOUND'}`;

async function main() {
  const base = (process.argv[2] || 'https://live.godsatlas.com').replace(/\/$/, '');
  let html = '';
  try { const r = await fetch(`${base}/`, { signal: AbortSignal.timeout(30000) }); html = await r.text(); } catch (e) { console.log('identity: page not read:', String(e).slice(0, 80)); }
  const pin = pinOf(readFileSync(new URL('../upstream-base.txt', import.meta.url), 'utf8'));
  const out = line({ sha: process.env.GITHUB_SHA, pin, bundle: bundleOf(html) });
  console.log('identity:', out);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Deploy identity\n- ${out.split(' ').join('\n- ')}\n`);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) main().catch((e) => console.log('identity: failed', String(e).slice(0, 80)));
