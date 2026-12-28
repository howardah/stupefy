# GP-09: Prevent Freezes When a Card Has No Valid Target

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                                    | Problem                                                                                                           |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `utils/gameplay/rules/table-effects.ts` | `startMassEvent` accepts an empty target list (lines 16-55)                                                       |
| `utils/gameplay/rules/table-handler.ts` | Resurrection Stone enters the pick phase with no cards; Ron spends a draw on an empty pile (lines 71-83, 177-194) |
| `utils/gameplay/turn-cycle.ts`          | Offers Ron's power without checking the discard pile (line 141)                                                   |
| `utils/gameplay/targeting.ts`           | Offers the draw pile while stuck in Azkaban (lines 84-88)                                                         |

Dementors or the Resurrection Stone can start an effect nobody can finish.

---

## Current situation

- Dementors when every opponent has Expecto Patronum: the event has no targets and the phase stays `attack`.
- Resurrection Stone with an empty discard pile: the only target is the table, which is empty.
- Ron with an empty discard pile, as on turn one: he loses a draw and gets nothing.
- Stuck in Azkaban: the draw pile looks clickable but only shows a "legacy rule handlers" message.

## Proposed fix

- Resolve Dementors immediately with a "nobody was affected" message when there are no targets.
- Block the stone, and skip Ron's prompt, when the discard pile is empty.
- Do not offer the draw pile in `stuck-in-azkaban`.

---

## Acceptance criteria

- [x] Each case above ends in a playable phase.
- [x] Ron never loses a draw to an empty pile.
- [x] Tests cover all four.

## Issue Status

Closed
