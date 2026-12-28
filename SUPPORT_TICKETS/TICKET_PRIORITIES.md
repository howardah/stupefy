# Ticket Priorities

All open support tickets in suggested working order. Last reviewed 2026-12-28.

Priority shows how serious a problem is. Rank also considers dependencies, effort and which tickets touch the same files, so a lower-priority ticket can sometimes come first.

When a ticket is finished, remove its row here, set its status to Closed and tick it in its category index.

## 1. Finish CI

The workflow is fixed. What is left happens on GitHub.

| Rank | Ticket                                                                      | Priority | Why here                                                           |
| ---- | --------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------ |
| 1    | [AP-06: Make CI Run on the Default Branch](./APP_ISSUES/AP-06-ci-branch.md) | High     | Needs one passing pull request, then a required check on `master`. |

## 2. Correct rules and a real ending

Games run, but the results are wrong or the pace suffers.

| Rank | Ticket                                                                                                    | Priority | Why here                                                  |
| ---- | --------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| 2    | [GP-08: Fix Biased Shuffles for Roles and Decks](./GAMEPLAY_ISSUES/GP-08-biased-shuffles.md)              | High     | Small fix. Two-player roles are fixed today.              |
| 3    | [GP-06: Make Felix Felicis Deal Damage](./GAMEPLAY_ISSUES/GP-06-felix-no-damage.md)                       | High     | Felix has no effect.                                      |
| 4    | [GP-07: Stop Harry Potter from Being Unkillable](./GAMEPLAY_ISSUES/GP-07-harry-immortal.md)               | High     | Harry cannot die, which also blocks GP-11.                |
| 5    | [GP-10: Stop Cards from Vanishing or Duplicating](./GAMEPLAY_ISSUES/GP-10-card-conservation.md)           | High     | Cards vanish or duplicate.                                |
| 6    | [GP-09: Prevent Freezes When a Card Has No Valid Target](./GAMEPLAY_ISSUES/GP-09-no-target-soft-locks.md) | High     | The remaining known freezes.                              |
| 7    | [GP-12: Stop Minor Messages from Blocking the Whole Table](./GAMEPLAY_ISSUES/GP-12-waiting-overlay.md)    | High     | Minor messages stall the table.                           |
| 8    | [UI-06: Fix Squashed, Unclosable Board Notices](./UI_ISSUES/UI-06-board-notices.md)                       | High     | Small fix. Helpful before GP-12 moves messages to toasts. |
| 9    | [GP-11: Detect the End of the Game](./GAMEPLAY_ISSUES/GP-11-win-conditions.md)                            | High     | Do after GP-07, so deaths are reliable.                   |

## 3. Clarity and completeness

Worth doing once the core game is sound.

| Rank | Ticket                                                                                                 | Priority | Why here                                                      |
| ---- | ------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------- |
| 10   | [GP-13: Enforce Player Count Limits](./GAMEPLAY_ISSUES/GP-13-player-count-limits.md)                   | Medium   | Small fix for games with too few or too many players.         |
| 11   | [UI-08: Show When Players Are Still Choosing Characters](./UI_ISSUES/UI-08-pending-character-state.md) | Medium   | Stops the board showing characters nobody chose.              |
| 12   | [UI-07: Replace Debug Text with Player-Facing Status](./UI_ISSUES/UI-07-debug-copy.md)                 | Medium   | Replaces debug text with useful status.                       |
| 13   | [UI-11: Make the Board Usable by Keyboard and Screen Reader](./UI_ISSUES/UI-11-board-accessibility.md) | Medium   | Partly done. Cards now have names for screen readers.         |
| 14   | [UI-09: Rework the Board Layout So Your Hand Stays in View](./UI_ISSUES/UI-09-board-layout.md)         | Medium   | Largest UI change. Do after UI-07.                            |
| 15   | [AP-07: Validate Input on Server Routes](./APP_ISSUES/AP-07-route-validation.md)                       | Medium   | Partly done. Name collisions, length limits and tests remain. |
| 16   | [GP-15: Finish Missing Card and Character Powers](./GAMEPLAY_ISSUES/GP-15-missing-powers.md)           | Medium   | Can be split by power.                                        |

## 4. Tidy-up

No urgency.

| Rank | Ticket                                                                                                          | Priority | Why here                        |
| ---- | --------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------- |
| 17   | [GP-14: Clear Reaction State Between Attacks](./GAMEPLAY_ISSUES/GP-14-reaction-state-cleanup.md)                | Low      | Mostly cosmetic in normal play. |
| 18   | [UI-10: Fix Lobby Form Behaviour and Layout](./UI_ISSUES/UI-10-lobby-forms.md)                                  | Low      | Lobby form polish.              |
| 19   | [AP-08: Reuse the Database Connection and Store Rooms in One Collection](./APP_ISSUES/AP-08-database-access.md) | Low      | Measure against Atlas first.    |
| 20   | [AP-09: Remove Unused Code and Dependencies](./APP_ISSUES/AP-09-unused-code.md)                                 | Low      | Safe to do at any time.         |
