# Ticket Priorities

All open support tickets in suggested working order. Last reviewed 2026-12-28.

Priority shows how serious a problem is. Rank also considers dependencies, effort and which tickets touch the same files, so a lower-priority ticket can sometimes come first.

When a ticket is finished, remove its row here, set its status to Closed and tick it in its category index.

## 1. Reported visuals and reliable play

The five reported UI issues, plus the problems most likely to spoil a real session.

| Rank | Ticket                                                                                                       | Priority | Why here                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------- |
| 1    | [AP-06: Make CI Run on the Default Branch](./APP_ISSUES/AP-06-ci-branch.md)                                  | High     | Very small, and it checks every change that follows.                                         |
| 2    | [UI-01: Show the Card Back on the Draw Pile](./UI_ISSUES/UI-01-draw-pile-card-back.md)                       | High     | Reported. Quick win; the art already exists.                                                 |
| 3    | [UI-03: Remove the Black Label Fade from Cards](./UI_ISSUES/UI-03-card-label-overlay.md)                     | High     | Reported. Do before UI-02 and UI-05, which share the overlay.                                |
| 4    | [UI-02: Redesign Empty Card Slots](./UI_ISSUES/UI-02-empty-slot-design.md)                                   | High     | Reported. Builds on UI-01 and UI-03.                                                         |
| 5    | [UI-05: Enlarge and Tighten the Character Selection Dialog](./UI_ISSUES/UI-05-character-selection-dialog.md) | High     | Reported. Needs the overlay removed by UI-03.                                                |
| 6    | [UI-04: Reduce Corner Rounding and Define a Radius Scale](./UI_ISSUES/UI-04-corner-radius-scale.md)          | Medium   | Reported. Medium priority, but it touches the same files, so do it in the same pass.         |
| 7    | [AP-04: Fix Lost Moves and Sync Conflicts](./APP_ISSUES/AP-04-sync-conflicts.md)                             | High     | Mostly fixed by server-side moves. Two quick draws still give one card.                      |
| 8    | [AP-05: Remove Absent Players and Fix Player IDs](./APP_ISSUES/AP-05-waiting-room-players.md)                | High     | One absent player stops a game from starting. Build the full fix on the new player sessions. |
| 9    | [AP-03: Fix Passwords That Lock Creators Out of Their Rooms](./APP_ISSUES/AP-03-room-password-encoding.md)   | High     | The faulty encoding is gone. Only the remaining test cases are left to add.                  |

## 2. Correct rules and a real ending

Games run, but the results are wrong or the pace suffers.

| Rank | Ticket                                                                                                    | Priority | Why here                                                  |
| ---- | --------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| 10   | [GP-08: Fix Biased Shuffles for Roles and Decks](./GAMEPLAY_ISSUES/GP-08-biased-shuffles.md)              | High     | Small fix. Two-player roles are fixed today.              |
| 11   | [GP-06: Make Felix Felicis Deal Damage](./GAMEPLAY_ISSUES/GP-06-felix-no-damage.md)                       | High     | Felix has no effect.                                      |
| 12   | [GP-07: Stop Harry Potter from Being Unkillable](./GAMEPLAY_ISSUES/GP-07-harry-immortal.md)               | High     | Harry cannot die, which also blocks GP-11.                |
| 13   | [GP-10: Stop Cards from Vanishing or Duplicating](./GAMEPLAY_ISSUES/GP-10-card-conservation.md)           | High     | Cards vanish or duplicate.                                |
| 14   | [GP-09: Prevent Freezes When a Card Has No Valid Target](./GAMEPLAY_ISSUES/GP-09-no-target-soft-locks.md) | High     | The remaining known freezes.                              |
| 15   | [GP-12: Stop Minor Messages from Blocking the Whole Table](./GAMEPLAY_ISSUES/GP-12-waiting-overlay.md)    | High     | Minor messages stall the table.                           |
| 16   | [UI-06: Fix Squashed, Unclosable Board Notices](./UI_ISSUES/UI-06-board-notices.md)                       | High     | Small fix. Helpful before GP-12 moves messages to toasts. |
| 17   | [GP-11: Detect the End of the Game](./GAMEPLAY_ISSUES/GP-11-win-conditions.md)                            | High     | Do after GP-07, so deaths are reliable.                   |

## 3. Clarity and completeness

Worth doing once the core game is sound.

| Rank | Ticket                                                                                                 | Priority | Why here                                                      |
| ---- | ------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------- |
| 18   | [GP-13: Enforce Player Count Limits](./GAMEPLAY_ISSUES/GP-13-player-count-limits.md)                   | Medium   | Small fix for games with too few or too many players.         |
| 19   | [UI-08: Show When Players Are Still Choosing Characters](./UI_ISSUES/UI-08-pending-character-state.md) | Medium   | Stops the board showing characters nobody chose.              |
| 20   | [UI-07: Replace Debug Text with Player-Facing Status](./UI_ISSUES/UI-07-debug-copy.md)                 | Medium   | Replaces debug text with useful status.                       |
| 21   | [UI-11: Make the Board Usable by Keyboard and Screen Reader](./UI_ISSUES/UI-11-board-accessibility.md) | Medium   | Card names for screen readers should ship with UI-03.         |
| 22   | [UI-09: Rework the Board Layout So Your Hand Stays in View](./UI_ISSUES/UI-09-board-layout.md)         | Medium   | Largest UI change. Do after UI-02, UI-03 and UI-07.           |
| 23   | [AP-07: Validate Input on Server Routes](./APP_ISSUES/AP-07-route-validation.md)                       | Medium   | Partly done. Name collisions, length limits and tests remain. |
| 24   | [GP-15: Finish Missing Card and Character Powers](./GAMEPLAY_ISSUES/GP-15-missing-powers.md)           | Medium   | Can be split by power.                                        |

## 4. Tidy-up

No urgency.

| Rank | Ticket                                                                                                          | Priority | Why here                        |
| ---- | --------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------- |
| 25   | [GP-14: Clear Reaction State Between Attacks](./GAMEPLAY_ISSUES/GP-14-reaction-state-cleanup.md)                | Low      | Mostly cosmetic in normal play. |
| 26   | [UI-10: Fix Lobby Form Behaviour and Layout](./UI_ISSUES/UI-10-lobby-forms.md)                                  | Low      | Lobby form polish.              |
| 27   | [AP-08: Reuse the Database Connection and Store Rooms in One Collection](./APP_ISSUES/AP-08-database-access.md) | Low      | Measure against Atlas first.    |
| 28   | [AP-09: Remove Unused Code and Dependencies](./APP_ISSUES/AP-09-unused-code.md)                                 | Low      | Safe to do at any time.         |
