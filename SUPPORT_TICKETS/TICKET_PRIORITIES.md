# Ticket Priorities

All open support tickets in suggested working order. Last reviewed 2026-12-28.

Priority shows how serious a problem is. Rank also considers dependencies, effort and which tickets touch the same files, so a lower-priority ticket can sometimes come first.

When a ticket is finished, remove its row here, set its status to Closed and tick it in its category index.

## 1. Clarity and completeness

The core game now plays from start to finish. These make it clearer and more complete.

| Rank | Ticket                                                                                                 | Priority | Why here                                                      |
| ---- | ------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------- |
| 1    | [GP-13: Enforce Player Count Limits](./GAMEPLAY_ISSUES/GP-13-player-count-limits.md)                   | Medium   | Small fix for games with too few or too many players.         |
| 2    | [UI-08: Show When Players Are Still Choosing Characters](./UI_ISSUES/UI-08-pending-character-state.md) | Medium   | Stops the board showing characters nobody chose.              |
| 3    | [UI-07: Replace Debug Text with Player-Facing Status](./UI_ISSUES/UI-07-debug-copy.md)                 | Medium   | Replaces debug text with useful status.                       |
| 4    | [UI-11: Make the Board Usable by Keyboard and Screen Reader](./UI_ISSUES/UI-11-board-accessibility.md) | Medium   | Partly done. Cards now have names for screen readers.         |
| 5    | [UI-09: Rework the Board Layout So Your Hand Stays in View](./UI_ISSUES/UI-09-board-layout.md)         | Medium   | Largest UI change. Do after UI-07.                            |
| 6    | [AP-07: Validate Input on Server Routes](./APP_ISSUES/AP-07-route-validation.md)                       | Medium   | Partly done. Name collisions, length limits and tests remain. |
| 7    | [GP-15: Finish Missing Card and Character Powers](./GAMEPLAY_ISSUES/GP-15-missing-powers.md)           | Medium   | Can be split by power.                                        |

## 2. Tidy-up

No urgency.

| Rank | Ticket                                                                                           | Priority | Why here                        |
| ---- | ------------------------------------------------------------------------------------------------ | -------- | ------------------------------- |
| 8    | [GP-14: Clear Reaction State Between Attacks](./GAMEPLAY_ISSUES/GP-14-reaction-state-cleanup.md) | Low      | Mostly cosmetic in normal play. |
| 9    | [UI-10: Fix Lobby Form Behaviour and Layout](./UI_ISSUES/UI-10-lobby-forms.md)                   | Low      | Lobby form polish.              |
| 10   | [AP-09: Remove Unused Code and Dependencies](./APP_ISSUES/AP-09-unused-code.md)                  | Low      | Safe to do at any time.         |

## 3. Backlog

Not needed for now.

| Rank | Ticket                                                                       | Priority | Why here                                            |
| ---- | ---------------------------------------------------------------------------- | -------- | --------------------------------------------------- |
| 11   | [AP-11: Add Turso as a Database Option](./APP_ISSUES/AP-11-turso-support.md) | Low      | SQLite, PostgreSQL and MongoDB cover current needs. |
