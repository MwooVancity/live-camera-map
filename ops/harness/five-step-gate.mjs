// 5-step gate on the REAL diff (ChatGPT 2026-12-06-enforce-five-step.md, step 2 "delete"): a commit that ADDS a new page,
// component, importer or workflow must also delete something (lines removed anywhere in the commit), or carry a line
//   NOTHING-TO-DELETE: <existing repo path> | <why nothing there can go, 30+ chars>
// naming a file that exists and is not one of the new files. A keyword alone, a missing path or a short reason is refused.
// Never blocks fixes: edits to existing files and new harness/deploy/test files pass untouched.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const FEATURE = /^(site\/src\/(pages|components)|ops\/importers|\.github\/workflows)\/./;

// staged: [{ status: 'A'|'M'|'D'|..., path, removed }]; msg: commit message; exists: path -> bool
export function fiveStepVerdict(staged, msg, exists = existsSync) {
  const added = staged.filter((f) => f.status === 'A' && FEATURE.test(f.path)).map((f) => f.path);
  if (!added.length) return null;
  if (staged.some((f) => f.status === 'D' || f.removed > 0)) return null;
  const m = /^NOTHING-TO-DELETE:\s*(\S+)\s*\|\s*(.+)$/m.exec(msg);
  if (m && exists(m[1]) && !added.includes(m[1]) && m[2].trim().length >= 30) return null;
  return `5-step "delete": this commit adds ${added.join(', ')} and deletes nothing. Delete what it replaces in the same commit, or add a line ` +
    '"NOTHING-TO-DELETE: <existing file you checked> | <why nothing there can go>".';
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === resolve(process.argv[1]).toLowerCase()) {
  const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
  const removed = new Map(git('diff', '--cached', '--numstat').trim().split('\n').filter(Boolean).map((l) => { const [, d, p] = l.split('\t'); return [p, Number(d) || 0]; }));
  const staged = git('diff', '--cached', '--name-status').trim().split('\n').filter(Boolean).map((l) => { const [status, ...p] = l.split('\t'); const path = p.at(-1); return { status: status[0], path, removed: removed.get(path) || 0 }; });
  const v = fiveStepVerdict(staged, readFileSync(process.argv[2], 'utf8'));
  if (v) { console.error(`COMMIT BLOCKED (${v})`); process.exit(1); }
}
