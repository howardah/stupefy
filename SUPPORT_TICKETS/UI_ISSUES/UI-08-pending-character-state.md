# UI-08: Show When Players Are Still Choosing Characters

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                                     | Problem                                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| `utils/gameplay/core.ts`                 | `getPrimaryCharacter` returns the first option while the choice is pending (lines 35-41) |
| `components/gameplay/GameplayPlayer.vue` | Renders that option as the player's character                                            |

Players who have not chosen yet are shown as their first option, with health and all.

---

## Current situation

- In a three-player test, Bob appeared as Fenrir Greyback with 4/4 health before choosing anyone.
- After choosing, a player sees `Phase: unset` with no sign that others are still deciding.

## Proposed fix

- Return `null` from `getPrimaryCharacter` for a pending array, then check its callers.
- Show a face-down character with "Choosing..." and a "Waiting for Bob and Cat" status.

---

## Acceptance criteria

- [x] No pending option is shown to other players.
- [x] The board names who is still choosing.
- [x] A test covers `getPrimaryCharacter` with a pending choice.

## Issue Status

Closed
