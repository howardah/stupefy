# GP-14: Clear Reaction State Between Attacks

**Priority:** Low | **Source:** Audit, 2026-12-28

## Files affected

| File                                | Problem                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `utils/gameplay/turn-cycle.ts`      | `cycleCleanse` keeps the per-player `id<n>` entries (lines 172-189)                       |
| `utils/gameplay/rules/reactions.ts` | `takeHit` leaves selected cards in place (lines 63-69)                                    |
| `utils/gameplay/rules/shared.ts`    | The last target takes the single-target branch, so the summary is skipped (lines 232-251) |

Selected defence cards carry over, and mass-attack summaries never appear.

---

## Current situation

- Selecting Protego and then taking the hit keeps Protego selected for the next attack that turn.
- After Garroting Gas in a two-player test, no "The gas is cleared" message appeared.

## Proposed fix

- Clear per-player reaction entries when an attack finishes.
- Check that reaction cards are still in the player's hand.
- Track whether an event began with several targets.

---

## Acceptance criteria

- [x] Each attack starts with no cards selected.
- [x] A card no longer in hand cannot be used to block. (Done with GP-15.)
- [x] Mass attacks end with a summary of who was hit.

## Issue Status

Closed
