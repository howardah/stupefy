# AP-06: Make CI Run on the Default Branch

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                       | Problem                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `.github/workflows/ci.yml` | Triggers only on `main` (lines 3-7); also fails the format check |

CI watches `main`, but the branch is `master`, so it has never run.

---

## Current situation

- `gh run list` shows no runs.
- In a clean checkout, lint and all 45 tests pass, but `fmt:check` fails on `ci.yml` itself, so the first run would fail.

## Proposed fix

- Change both triggers to `master`.
- Format `ci.yml`.
- Pin the Bun version instead of using `latest`.
- Consider adding `bun run build`.

---

## Acceptance criteria

- [x] CI runs on pull requests to `master` and passes.
- [x] The check is required before merging.

## Result

The `test` job passed on [pull request 15](https://github.com/howardah/stupefy/pull/15), its first run, and is now a required check on `master`. Repository admins can still bypass it.

## Issue Status

Closed
