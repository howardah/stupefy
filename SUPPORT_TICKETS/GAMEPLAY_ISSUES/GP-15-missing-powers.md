# GP-15: Finish Missing Card and Character Powers

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                                                            | Problem                                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `utils/gameplay/powers.ts`                                      | `canSeeRoleDetails` for Mad-Eye is never called (line 87)                                        |
| `utils/game-data/main-deck-catalog.ts`                          | `yew-immunity` is never read (line 18)                                                           |
| `utils/gameplay/rules/death.ts`                                 | Promises a House Ghost ability that does not exist (line 50)                                     |
| `utils/gameplay/rules/shared.ts`                                | Lockhart's draw is triggered only from reactions and Molly's gift                                |
| `composables/gameplay/board-controller/useBoardPowerActions.ts` | Neville is limited to his turn; Molly's button reads the active player's selection (lines 61-89) |

Mad-Eye, Holly Wand and House Ghosts do nothing, and several powers are limited.

---

## Current situation

- Lockhart should draw whenever his hand empties, but playing his last card on his own turn does not trigger it.
- Molly and Neville should act "at any point". Out of turn, Neville has no option, and Molly's button acts on another player's selected card.
- `docs/character-card-status.md` marks Lockhart, Molly and Neville as fully working.

## Proposed fix

- Implement Mad-Eye after AP-01, since roles are public today.
- Implement the ghost ability or remove the promise.
- Check Lockhart after every hand change.
- Give out-of-turn powers their own selection state.
- Split this into one change per power.

---

## Acceptance criteria

- [x] Each power matches its printed card and has a test.
- [x] No message promises a missing feature.
- [x] The status docs match the code.

## Issue Status

Closed
