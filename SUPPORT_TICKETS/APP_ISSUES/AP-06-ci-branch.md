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

- [ ] CI runs on pull requests to `master` and passes.
- [ ] The check is required before merging.

## Remaining steps

The workflow file is fixed: it targets `master`, pins Bun, passes the format check and also builds the app. Two steps have to happen on GitHub:

- Open a pull request to `master` and confirm the `test` job passes.
- Make `test` a required status check on `master`.

## Issue Status

Open
