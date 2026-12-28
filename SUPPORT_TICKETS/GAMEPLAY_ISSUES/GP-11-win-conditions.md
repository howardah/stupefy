# GP-11: Detect the End of the Game

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                            | Problem                                      |
| ------------------------------- | -------------------------------------------- |
| `utils/gameplay/rules/death.ts` | Natural place to trigger the check           |
| `utils/types.ts`                | Game status has only `active` and `archived` |
| `pages/play.vue`                | Has no finished state                        |

Games never end: there is no win check, role reveal or summary.

---

## Current situation

- Already listed as missing in `README.md` and Phase 10 of `ROADMAP.md`.
- Players must notice the result themselves, and the room name stays in use until it expires.

## Proposed fix

- Write the exact win rule for each role first. The role text in `GameplayChooseCharacter.vue` is only a summary.
- Add a pure `getGameOutcome(state)` in `utils/gameplay/`, checked after deaths resolve.
- Add a finished status, a summary with revealed roles, and a way to start again in the same room.

---

## Acceptance criteria

- [x] Every role's win condition has tests, including simultaneous deaths.
- [x] All clients see the same result and no further moves are accepted.
- [x] The room can be reused straight away.

## Result

The rules agreed for this ticket are in [`docs/game-rules.md`](../../docs/game-rules.md).

## Issue Status

Closed
