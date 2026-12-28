# GP-01: Stop Required Prompts from Being Dismissed

**Priority:** Critical | **Source:** Audit, 2026-12-28

## Files affected

| File                                                           | Problem                                                                             |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `utils/gameplay/events.ts`                                     | `getPopupState` always sets `canDismiss: true` for the target (lines 20-25)         |
| `composables/gameplay/board-controller/useBoardTurnActions.ts` | `clearResolutionAction` removes any event, not just resolutions (lines 56-64)       |
| `components/gameplay/GameplayAction.vue`                       | Shows a close button, and a Continue button when there are no options (lines 37-65) |

Closing an attack or Azkaban prompt cancels it and freezes the game for everyone.

---

## Current situation

- Confirmed in the running app: pressing X on "Harry has fired a Stupefy at you!" avoided the hit. The event was gone but the phase stayed `attack`, so nobody could act.
- Confirmed: pressing Continue on "You're in Azkaban!" froze the game. The draw pile and End turn were both disabled.
- From the code, Diagon Alley and the start-of-turn choices (Ron, Peeves, Pettigrew) use the same path.

## Proposed fix

- Allow dismissal only when `cardType` is `resolution`.
- Guard `clearResolutionAction` the same way, so state is safe whatever the UI does.
- For prompts answered on the board, hide Continue and say what to click.

---

## Acceptance criteria

- [x] Attack, duel, death, Azkaban, Diagon Alley and start-of-turn prompts have no dismiss control.
- [x] `clearResolutionAction` leaves a non-resolution event in place, covered by a test.
- [x] Resolution messages can still be dismissed.

## Issue Status

Closed
