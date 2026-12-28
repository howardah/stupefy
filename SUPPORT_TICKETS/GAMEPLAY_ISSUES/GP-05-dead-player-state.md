# GP-05: Handle Dead Players Correctly in Turns and Healing

**Priority:** Critical | **Source:** Audit, 2026-12-28

## Files affected

| File                                    | Problem                                                                 |
| --------------------------------------- | ----------------------------------------------------------------------- |
| `utils/gameplay/turn-cycle.ts`          | `incrementTurn` loops forever when every player is dead (lines 204-207) |
| `utils/gameplay/rules/table-effects.ts` | Three Broomsticks heals dead players (lines 89-94)                      |
| `utils/gameplay/rules/death.ts`         | Does not end the turn when the active player dies                       |

If everyone dies the browser hangs; dead players also keep their turn and can be healed.

---

## Current situation

- `incrementTurn` with all players dead never returned and had to be killed. `useTurnCycle` calls it while rendering, so every open board would lock up. Garroting Gas can cause this because it also hits the caster.
- Losing your own Wizard's Duel leaves you dead but still the active player, able to draw and play.
- Three Broomsticks took a dead player from 0 to 1 health. They stay in `deadPlayers`, but range checks and targeting use health, so they count as alive.

## Proposed fix

- Stop the loop after one full pass and return the current turn.
- Skip `deadPlayers` when healing, and use one shared `isAlive` helper for range and targeting.
- Pass the turn when the active player dies and all prompts are resolved.

---

## Acceptance criteria

- [x] `incrementTurn` returns when all players are dead.
- [x] Three Broomsticks never changes a dead player.
- [x] The turn moves on when the active player dies.
- [x] Tests cover all three.

## Issue Status

Closed
