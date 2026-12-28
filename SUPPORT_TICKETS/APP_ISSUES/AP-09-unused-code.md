# AP-09: Remove Unused Code and Dependencies

**Priority:** Low | **Source:** Audit, 2026-12-28

## Files affected

| File                                                                                   | Problem                                                                                            |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `composables/gameplay/useBoardActions.ts`, `useCardResolution.ts`, `useCardTargets.ts` | Not called anywhere                                                                                |
| `package.json`                                                                         | `socket.io`, `socket.io-client`, `dotenv` and `nodemon` are not imported in TypeScript or Vue code |
| `composables/gameplay/useRoomState.ts`                                                 | Builds a sample game that ships with the play page                                                 |
| `README.md`                                                                            | Links to `.recovered-react/`, which is not in the repo, and says the app uses Socket.IO            |

Old composables, packages and references remain from the migration.

---

## Current situation

- The app syncs by polling, so the README and dependencies are misleading.

## Proposed fix

- Delete the unused composables and packages after a final search.
- Remove the fixture from `useRoomState`, and keep it for tests.
- Correct the README. Keep `canSeeRoleDetails` for GP-15.

---

## Acceptance criteria

- [ ] The listed files and packages are gone, and the build, type check and tests pass.
- [ ] The README matches how the app works.

## Issue Status

Open
