// Every rule of this project. A rule with enforcedBy = a file that really blocks the violation is ENFORCED.
// A rule with enforcedBy = null is a NOTE (PENDING): it blocks nothing. `node ops/harness/selftest.mjs` lists both
// and fails if an ENFORCED rule's file is missing. Add a rule here in the same change that adds its gate.
export const RULES = [
  { id: 'gev-immutable', text: 'Nothing under gev/ is edited, created, deleted or moved.', enforcedBy: ['ops/harness/hook-pretool.mjs', 'tests/immutability/check.mjs', '.github/workflows/immutability.yml'] },
  { id: 'no-secrets', text: 'No secret in git, HTML or logs.', enforcedBy: ['ops/harness/secret-scanning.mjs', '.githooks/pre-commit', '.github/workflows/tests.yml'] },
  { id: 'gev-design-tokens', text: 'Site colours and fonts equal the tokens measured in the running GEV (data/gev-design-tokens.json), fonts are self-hosted, and every text colour pair meets WCAG AA 4.5:1.', enforcedBy: ['site/tests/design.test.mjs'] },
  { id: 'licence-gate', text: 'A source is enabled only if allowed_per_doc (or owner-approved with a date), attributed, reviewed under 180 days ago, and not mustNotShip.', enforcedBy: ['tests/licensing/gate.mjs', 'tests/licensing/licensing.test.mjs'] },
  { id: 'restricted-unreachable', text: 'No restricted or unknown source is reachable by a visitor through the proxy.', enforcedBy: ['tests/exclusion/exclusion.test.mjs', 'tests/exclusion/proxy-proof.mjs'] },
  { id: 'proxy-allowlist', text: 'The proxy allows only listed routes and methods; credential setup is never reachable.', enforcedBy: ['tests/security/methods.mjs', 'tests/security/probe.mjs'] },
  { id: 'deploy-lint', text: 'GEV port is never published, trusted peers none, no secret in compose.', enforcedBy: ['tests/deploy/compose-lint.test.mjs'] },
  { id: 'preflight', text: 'Workflow YAML valid, action tags exist, no add_header inside an nginx if.', enforcedBy: ['ops/lint/preflight.mjs', 'ops/lint/preflight.test.mjs'] },
  { id: 'link-out-only', text: 'A camera picture appears only as an <img> whose host belongs only to sources with sources.json permissions.image_display "allowed" (owner 2026-12-05, data/owner-approvals.json pictureDisplay), loaded by the browser from the agency; every other camera image, thumbnail, video, iframe or CSS picture is refused, and we never proxy, cache or store one.', enforcedBy: ['ops/harness/page-gate.mjs'] },
  { id: 'silo', text: 'Every page is reachable from / within 3 clicks and none is an orphan.', enforcedBy: ['ops/harness/page-gate.mjs'] },
  { id: 'block-proof', text: 'Every data block on a page names its source and as-of time.', enforcedBy: ['ops/harness/page-gate.mjs'] },
  { id: 'commit-gate', text: 'A commit runs preflight, harness selftest and the unit tests.', enforcedBy: ['.githooks/pre-commit'] },
  { id: 'no-near-duplicate', text: 'No two landing pages share more than 60% of their sentences.', enforcedBy: ['ops/harness/page-gate.mjs'] },
  { id: 'revenue-slots', text: 'Ad slots only after each source permits images/data beside ads (plan.md sections 1 and 6). Until then no ad code ships.', enforcedBy: ['site/tests/privacy.test.mjs'] },
  { id: 'block-stale', text: 'A built page block whose data-asof is older than 24 h fails the page gate unless it is registry-based (data-basis="registry").', enforcedBy: ['ops/harness/page-gate.mjs'] },
  { id: 'search', text: 'One search box on every page. It reads one file, only after the box is focused, under 200 KB gzip; every result names its kind and place and opens a built page or the globe at that spot.', enforcedBy: ['site/tests/search.test.mjs', 'ops/harness/page-gate.mjs'] },
  { id: 'review-dates-kept', text: 'Regenerating data/source-permissions.json never re-dates a generated licence row whose content did not change (a row is dated today only when new or changed), so an unread row never looks freshly reviewed and the 180-day expiry cannot slide.', enforcedBy: ['tests/licensing/licensing.test.mjs', 'ops/audit/review-dates.mjs'] },
];
