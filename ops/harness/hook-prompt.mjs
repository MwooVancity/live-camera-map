// Claude Code UserPromptSubmit hook. 12-12 rules audit (owner yes): the "LINE 0" banner printed 1,345 times and repeated
// CLAUDE.md, so it is gone. The CI line (red runs, slow jobs) prints only when it changed since the last prompt:
// the same warning on every prompt was ignored (SLOW DEPLOY 731 times while the deploy built the site twice).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ciLine } from './ci-state.mjs';
const seen = join(tmpdir(), 'godsatlas-ci-line.txt');
try {
  const l = ciLine() || '';
  let last = '';
  try { last = readFileSync(seen, 'utf8'); } catch { /* first prompt */ }
  if (l && l !== last) console.log(l);
  writeFileSync(seen, l);
} catch { /* never block a prompt */ }
