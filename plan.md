# Plan: God's Atlas (godsatlas.com)

Host the engine. Check: side-by-side with the local engine (`node ops/reports/side-by-side.mjs`). Rules: CLAUDE.md. History: git.

## Next
1. OWNER before 2026-12-24: turn on GitHub two-factor (github.com/settings/security) or the account is restricted.
2. OWNER say yes or no: a privacy link on the map.
3. OWNER say yes or no: tell Open Waters they may link to godsatlas.com (asked 12-17, unanswered; their mail is in Trash).
4. OWNER paste the "Gods Atlas" Mapillary token into GitHub secret MAPILLARY_CLIENT_TOKEN, or leave street photos on KartaView.
5. OWNER real phone test, then say "go live" (noindex until then).

## Facts to keep
- Last comparison (12-22): desktop 21 match, 10 differ, 8 unclear; phone 23, 7, 9. Ours: satellites (SeeSat off), cameras (licences), street photos.
- Before any ads: switch off the non-commercial sources (data/owner-approvals.json, data/source-permissions.json); Open Waters is ad-free only.
- Guards behind the rules: ops/harness/hard-rules.json.
