// Owner 2026-12-07: "all links, external links, are do not follow. I don't want to send any power to anybody else."
// Every <a href="http(s)://other-host"> gets rel="nofollow noopener" (existing rel words kept). Our own hosts stay followed.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const OWN = /^(?:[a-z0-9-]+\.)*godsatlas\.com$|^nearbycams\.example$|^localhost$|^127\.0\.0\.1$/i;
export const isExternal = (href) => { const m = /^(?:https?:)?\/\/([^/?#:]+)/i.exec(href || ''); return Boolean(m) && !OWN.test(m[1]); };

export function nofollowHtml(html) {
  return html.replace(/<a\b([^>]*?)\bhref=(["'])([^"']*)\2([^>]*)>/gi, (tag, pre, q, href, post) => {
    if (!isExternal(href)) return tag;
    const attrs = pre + post, m = /\brel=(["'])([^"']*)\1/i.exec(attrs);
    const words = new Set((m ? m[2] : '').split(/\s+/).filter(Boolean)); words.add('nofollow'); words.add('noopener');
    const rel = `rel="${[...words].join(' ')}"`;
    return m ? tag.replace(m[0], rel) : tag.replace(/>$/, ` ${rel}>`);
  });
}

const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
export function nofollowDir(dir) {
  let changed = 0;
  for (const f of walk(dir)) {
    if (!f.endsWith('.html')) continue;
    const t = readFileSync(f, 'utf8'), u = nofollowHtml(t);
    if (u !== t) { writeFileSync(f, u); changed++; }
  }
  return changed;
}
