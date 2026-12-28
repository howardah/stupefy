# GP-12: Stop Minor Messages from Blocking the Whole Table

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                                     | Problem                                                               |
| ---------------------------------------- | --------------------------------------------------------------------- |
| `components/gameplay/GameplayAction.vue` | Bystanders get a full-screen layer that captures clicks (lines 17-21) |
| `utils/gameplay/events.ts`               | Every bystander popup is non-dismissable (lines 27-41)                |
| `utils/gameplay/rules/*.ts`              | Each resolution waits for the affected player to press Continue       |

One absent player can freeze everyone, and even Leave table is covered.

---

## Current situation

- Messages such as "Harry drank butterbeer" lock everyone else until that player presses Continue.
- Confirmed: Leave table and Refresh are covered by the layer.
- If the player closes their tab, the game cannot continue.

## Proposed fix

- Move resolutions to a toast or game log that needs no acknowledgement.
- Keep blocking prompts for real decisions, and leave navigation usable.
- Agree on a rule for absent players, such as a timeout or a vote to skip.

---

## Acceptance criteria

- [x] Resolution messages never block another player.
- [x] Leave table and Refresh always work.
- [x] A disconnected player cannot stall the game indefinitely.

## Result

The rules agreed for this ticket are in [`docs/game-rules.md`](../../docs/game-rules.md).

## Issue Status

Closed
