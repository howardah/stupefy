# GP-08: Fix Biased Shuffles for Roles and Decks

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File             | Problem                                                       |
| ---------------- | ------------------------------------------------------------- |
| `utils/roles.ts` | Uses `random() * i` instead of `random() * (i + 1)` (line 67) |
| `utils/deck.ts`  | Same mistake (line 36)                                        |

In two-player games the person who joins is always the Minister.

---

## Current situation

- With two players, all 20,000 trials gave Death Eater then Minister. Three swaps always produce the same result.
- With three players, only 3 of the 6 orders ever appear.
- The deck has the same bias, though it matters less with 82 cards.

## Proposed fix

- Create one shared, unbiased shuffle and use it in both places.
- Accept a random source so tests are repeatable, and shuffle once.

---

## Acceptance criteria

- [x] All role orders are possible and roughly equally likely for 2 and 3 players.
- [x] Only one shuffle implementation remains.
- [x] The repeated shuffle calls are gone.

## Issue Status

Closed
