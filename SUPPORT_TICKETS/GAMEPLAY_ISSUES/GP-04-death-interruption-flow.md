# GP-04: Finish the Original Attack After a Death Interruption

**Priority:** Critical | **Source:** Audit, 2026-12-28

## Files affected

| File                                    | Problem                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `utils/gameplay/rules/popup-handler.ts` | Returns early in the death phase without finishing the attack (lines 354-357, 368-371, 113-116)              |
| `utils/gameplay/rules/death.ts`         | `resolveDeathChoice` never closes the interrupted event; `molly-skip` returns early (lines 110-115, 185-248) |

Lily's and Molly's powers leave the old attack open, so victims are hit twice or the dead must respond.

---

## Current situation

- Lily saves the victim: the original Stupefy prompt is still queued, so the victim must answer the same attack again at 1 health.
- Lily declines: the attack prompt remains, aimed at a player who is now dead.
- Molly dies: same leftover prompt, and her tableau stays in play because `applyAdvancedDeaths` stops once she is marked dead.

## Proposed fix

- Finish the attack event for the current target before queuing the death prompts, or store enough to finish it when they resolve.
- Cover multi-target attacks (Dementors, Garroting Gas) and duels, where only the current target should be finished.
- Discard Molly's tableau once her hand is settled.

---

## Acceptance criteria

- [x] Each attack is answered once per target, whatever Lily or Molly choose.
- [x] No event targets a dead player, except Molly's own choice.
- [x] A dead Molly has no cards in hand or tableau.
- [x] Tests cover saved, declined and Molly cases for single, mass and duel attacks.

## Issue Status

Closed
