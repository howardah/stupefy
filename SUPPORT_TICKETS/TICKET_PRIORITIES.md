# Ticket Priorities

All open support tickets in suggested working order. Last reviewed 2026-12-28.

Priority shows how serious a problem is. Rank also considers dependencies, effort and which tickets touch the same files, so a lower-priority ticket can sometimes come first.

When a ticket is finished, remove its row here, set its status to Closed and tick it in its category index.

## 1. Database choice

Lets someone host the game without running a separate database server. Do these in order.

| Rank | Ticket                                                                                                          | Priority | Why here                                         |
| ---- | --------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------ |
| 1    | [AP-08: Reuse the Database Connection and Store Rooms in One Collection](./APP_ISSUES/AP-08-database-access.md) | Medium   | Groundwork for AP-10.                            |
| 2    | [AP-10: Let the Deployer Choose the Database](./APP_ISSUES/AP-10-database-choice.md)                            | Medium   | Adds SQLite and PostgreSQL, with Turso optional. |

## 2. Clarity and completeness

The core game now plays from start to finish. These make it clearer and more complete.

| Rank | Ticket                                                                                                 | Priority | Why here                                                      |
| ---- | ------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------- |
| 3    | [GP-13: Enforce Player Count Limits](./GAMEPLAY_ISSUES/GP-13-player-count-limits.md)                   | Medium   | Small fix for games with too few or too many players.         |
| 4    | [UI-08: Show When Players Are Still Choosing Characters](./UI_ISSUES/UI-08-pending-character-state.md) | Medium   | Stops the board showing characters nobody chose.              |
| 5    | [UI-07: Replace Debug Text with Player-Facing Status](./UI_ISSUES/UI-07-debug-copy.md)                 | Medium   | Replaces debug text with useful status.                       |
| 6    | [UI-11: Make the Board Usable by Keyboard and Screen Reader](./UI_ISSUES/UI-11-board-accessibility.md) | Medium   | Partly done. Cards now have names for screen readers.         |
| 7    | [UI-09: Rework the Board Layout So Your Hand Stays in View](./UI_ISSUES/UI-09-board-layout.md)         | Medium   | Largest UI change. Do after UI-07.                            |
| 8    | [AP-07: Validate Input on Server Routes](./APP_ISSUES/AP-07-route-validation.md)                       | Medium   | Partly done. Name collisions, length limits and tests remain. |
| 9    | [GP-15: Finish Missing Card and Character Powers](./GAMEPLAY_ISSUES/GP-15-missing-powers.md)           | Medium   | Can be split by power.                                        |

## 3. Tidy-up

No urgency.

| Rank | Ticket                                                                                           | Priority | Why here                        |
| ---- | ------------------------------------------------------------------------------------------------ | -------- | ------------------------------- |
| 10   | [GP-14: Clear Reaction State Between Attacks](./GAMEPLAY_ISSUES/GP-14-reaction-state-cleanup.md) | Low      | Mostly cosmetic in normal play. |
| 11   | [UI-10: Fix Lobby Form Behaviour and Layout](./UI_ISSUES/UI-10-lobby-forms.md)                   | Low      | Lobby form polish.              |
| 12   | [AP-09: Remove Unused Code and Dependencies](./APP_ISSUES/AP-09-unused-code.md)                  | Low      | Safe to do at any time.         |
