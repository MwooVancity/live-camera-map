// CLAUDE.md "Only docs": SPEC.md, ARCHITECTURE.md, layers.spec.json, plan.md, CLAUDE.md, docs/deploy/runbook.md, docs/chatgpt-prompts/, docs/archive/.
// Exceptions with a reason: README.md (GitHub front page), site/PAGES.md (read by workflows), data/camera-registry/README.md (registry format),
// ops/engine-needs.md (written by gev-update, plan.md links it), docs/source-audits/ (licence evidence cited by data/source-permissions.json). Any other .md = a stray plan or notes file. docs/verifications/: fresh verifier reports per commit (owner 12-17).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';

const OK = /^(EDGE-CASES\.md|DESIGN\.md|SPEC\.md|ARCHITECTURE\.md|plan\.md|CLAUDE\.md|README\.md|site\/PAGES\.md|data\/camera-registry\/README\.md|docs\/deploy\/runbook\.md|ops\/engine-needs\.md|docs\/(chatgpt-prompts|archive|source-audits|verifications)\/.*|gev\/.*)$/;
test('no Markdown file outside the allowed docs', () => {
  const stray = execSync('git ls-files "*.md"', { encoding: 'utf8' }).split('\n').filter(Boolean).filter((f) => !OK.test(f) && !f.includes('node_modules/'));
  assert.deepEqual(stray, []);
});
