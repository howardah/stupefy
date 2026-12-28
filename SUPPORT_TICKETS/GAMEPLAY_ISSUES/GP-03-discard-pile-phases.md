# GP-03: Handle Discard Pile Clicks in Every Discard Phase

**Priority:** Critical | **Source:** Audit, 2026-12-28

## Files affected

| File                                                            | Problem                                                                       |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `composables/gameplay/board-controller/useBoardInteractions.ts` | `handleDeckClick` handles discards only for the Azkaban phase (lines 219-274) |
| `utils/gameplay/rules/deck-handler.ts`                          | Handles the discard pile only in the `selected` phase (line 20)               |
| `utils/gameplay/targeting.ts`                                   | Marks the discard pile as clickable in both broken phases (lines 110-118)     |

Fred & George get stuck every turn, and tableau cards can never be discarded.

---

## Current situation

- `fred-george-discard`: after drawing three cards, the player must discard but the pile click is unhandled. The table path that would work is not clickable, and End turn needs the `initial` phase, so the turn cannot finish.
- `selected-tableau`: the pile looks clickable but shows "still needs the legacy rule handlers". Confirmed in the app with a Yew Wand.
- As a result, "Discard your current wand first" is impossible to follow.

## Proposed fix

- Send discard clicks in both phases to `discardSelectedCards`.
- Record `fred_and_george` in `used` after the forced discard, as `handleTableClick` does.

---

## Acceptance criteria

- [x] Fred & George can draw three, discard one and continue their turn.
- [x] A player can discard a wand and then play another.
- [x] Tests cover both phases.

## Issue Status

Closed
