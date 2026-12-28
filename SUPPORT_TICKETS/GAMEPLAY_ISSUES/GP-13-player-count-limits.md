# GP-13: Enforce Player Count Limits

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                              | Problem                                                  |
| --------------------------------- | -------------------------------------------------------- |
| `utils/roles.ts`                  | Defines roles for 2-9 players only (lines 7-61)          |
| `utils/waiting-room/lifecycle.ts` | `areAllPlayersReady` needs just one player (lines 43-50) |
| `utils/waiting-room/commands.ts`  | `joinWaitRoom` has no upper limit                        |

Games can start with 1 or 10+ players, who then get no roles.

---

## Current situation

- A lone player pressing Ready started a game with no role and `turn: 0`, so nobody can act.
- Ten players also receive no roles.

## Proposed fix

- Share minimum and maximum constants between the server and the UI.
- Refuse to start below the minimum, refuse joins above the maximum, and show both in the waiting room.

---

## Acceptance criteria

- [x] A single player cannot start a game and is told why.
- [x] A tenth player gets a clear "room is full" message.
- [x] Tests cover both limits.

## Issue Status

Closed
