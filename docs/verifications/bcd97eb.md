# Verification bcd97eb (2026-12-17) PASS
- 135/135 tests/conditions pass on bcd97eb; new test fails on parent a6c4ea5 (worktree run).
- All 3 returns in one() traced: success and old-data set fetched:1; catch (kept old rows) has no fetched, so not counted; licence-closed returns null.
- All-failed run: fetched=0, file not written, good data kept.
- Gap (not blocker): no test asserting an all-failed run leaves the file untouched.
