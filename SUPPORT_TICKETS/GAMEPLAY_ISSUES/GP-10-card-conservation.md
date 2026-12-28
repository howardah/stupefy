# GP-10: Stop Cards from Vanishing or Duplicating

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                                        | Problem                                                               |
| ------------------------------------------- | --------------------------------------------------------------------- |
| `utils/gameplay/rules/character-handler.ts` | Removes Butterbeer from the hand before checking health (lines 58-69) |
| `utils/gameplay/rules/reactions.ts`         | Passes `event.instigator`, a copy, as the attacker (lines 63-69)      |
| `utils/gameplay/rules/damage.ts`            | Draco takes the card from that copy (lines 45-62)                     |
| `utils/gameplay/rules/actions.ts`           | `resolveAccio` also discards before validating (lines 226-240)        |

Butterbeer at full health destroys the card, and Draco's power duplicates one.

---

## Current situation

- Butterbeer at full health: the hand went from 1 to 0 and the discard pile stayed empty.
- Draco hit by Stupefy: the same card ID ended up in both players' hands.

## Proposed fix

- Validate before moving any card.
- Look the attacker up in `state.players` by ID, as the duel handler does.
- Use the existing `countAllCards` helper in tests to check that no card is lost or duplicated.

---

## Acceptance criteria

- [x] Butterbeer at full health leaves the hand unchanged.
- [x] Draco's stolen card leaves the attacker's hand.
- [x] Tests check the total card count and unique IDs after each card effect.

## Issue Status

Closed
