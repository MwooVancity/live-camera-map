# Correction to commit 3b5eff2 (2026-12-17)

The commit message line "FAIL-FIRST-AT: bcd97eb" is false. The guard it tests (an all-failed layers run writes nothing) has existed since commit 1516cf7; the new test passes at bcd97eb and a6c4ea5.
The test is a regression guard, not a fail-first test. Verifier (fresh agent) proved it catches the bug by removing `if (!fetched) return { written: false }`: the test then fails.
The plan.md STATIC-MAP line in that commit is unrelated to the test (housekeeping).
