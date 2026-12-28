# GP-06: Make Felix Felicis Deal Damage

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                                    | Problem                                                                                        |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `utils/gameplay/rules/popup-handler.ts` | `handleFelixChoice` damages the entries in `turnCycle.felix`, which are copies (lines 207-217) |
| `utils/gameplay/bootstrap.ts`           | `cloneTurnCycle` copies those players separately (lines 70-84)                                 |
| `utils/gameplay/rules/damage.ts`        | Has no floor at zero (line 30)                                                                 |
| `utils/gameplay/events.ts`              | `deathCheck` looks for health of exactly 0 (line 98)                                           |

Felix announces a hit but nobody loses health.

---

## Current situation

- Reproduced: the message said the target "was shot by Felix-fortified Stupefy" while health stayed at 4.
- Once fixed, a double hit on a player with 1 health would reach -1, which `deathCheck` would miss. Fix both together.
- The Felix card is removed from the game rather than discarded. This may be intentional; confirm the rule.

## Proposed fix

- Store player IDs in `turnCycle.felix` and look players up in `state.players` when resolving. This also shrinks the saved state.
- Clamp health at 0 and treat 0 or less as dying.

---

## Acceptance criteria

- [x] One target loses 2 health; two targets lose 1 each.
- [x] A double hit on a player with 1 health kills them.
- [x] Tests clone the board between choosing and firing, as the app does.
- [x] The intended destination of the Felix card is documented and tested.

## Result

The rules agreed for this ticket are in [`docs/game-rules.md`](../../docs/game-rules.md).

## Issue Status

Closed
