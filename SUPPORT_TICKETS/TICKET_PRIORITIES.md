# Ticket Priorities

All open support tickets in suggested working order. Last reviewed 2026-12-28.

Priority shows how serious a problem is. Rank also considers dependencies, effort and which tickets touch the same files, so a lower-priority ticket can sometimes come first.

When a ticket is finished, remove its row here, set its status to Closed and tick it in its category index.

## 1. Stop freezes and leaks

Games cannot be finished reliably, or kept fair and private, until these are done.

| Rank | Ticket                                                                                                             | Priority | Why here                                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------- |
| 1    | [GP-01: Stop Required Prompts from Being Dismissed](./GAMEPLAY_ISSUES/GP-01-dismissable-prompts.md)                | Critical | Any player can trigger this freeze with one click.                                                   |
| 2    | [GP-02: Let Players Respond to Fenrir's and Dobby's Stupefy](./GAMEPLAY_ISSUES/GP-02-power-stupefy-response.md)    | Critical | Small fix. Unblocks two characters.                                                                  |
| 3    | [GP-03: Handle Discard Pile Clicks in Every Discard Phase](./GAMEPLAY_ISSUES/GP-03-discard-pile-phases.md)         | Critical | Unblocks Fred & George and replacing a wand.                                                         |
| 4    | [GP-05: Handle Dead Players Correctly in Turns and Healing](./GAMEPLAY_ISSUES/GP-05-dead-player-state.md)          | Critical | Can lock up every player's browser.                                                                  |
| 5    | [GP-04: Finish the Original Attack After a Death Interruption](./GAMEPLAY_ISSUES/GP-04-death-interruption-flow.md) | Critical | Larger change to how attacks finish. Easier after GP-01.                                             |
| 6    | [AP-01: Keep Hands and Roles Secret](./APP_ISSUES/AP-01-hidden-information.md)                                     | Critical | Do step 1 (hide hands and roles in the UI) now. Step 2 needs AP-02 and should be planned with AP-04. |
| 7    | [AP-02: Require Authorization and Stop Leaking Room Passwords](./APP_ISSUES/AP-02-missing-authorization.md)        | Critical | Move to first place if this code is, or is about to be, publicly deployed.                           |

## 2. Reported visuals and reliable play

The five reported UI issues, plus the problems most likely to spoil a real session.

| Rank | Ticket                                                                                                       | Priority | Why here                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------ |
| 8    | [AP-06: Make CI Run on the Default Branch](./APP_ISSUES/AP-06-ci-branch.md)                                  | High     | Very small, and it checks every change that follows.                                 |
| 9    | [UI-01: Show the Card Back on the Draw Pile](./UI_ISSUES/UI-01-draw-pile-card-back.md)                       | High     | Reported. Quick win; the art already exists.                                         |
| 10   | [UI-03: Remove the Black Label Fade from Cards](./UI_ISSUES/UI-03-card-label-overlay.md)                     | High     | Reported. Do before UI-02 and UI-05, which share the overlay.                        |
| 11   | [UI-02: Redesign Empty Card Slots](./UI_ISSUES/UI-02-empty-slot-design.md)                                   | High     | Reported. Builds on UI-01 and UI-03.                                                 |
| 12   | [UI-05: Enlarge and Tighten the Character Selection Dialog](./UI_ISSUES/UI-05-character-selection-dialog.md) | High     | Reported. Needs the overlay removed by UI-03.                                        |
| 13   | [UI-04: Reduce Corner Rounding and Define a Radius Scale](./UI_ISSUES/UI-04-corner-radius-scale.md)          | Medium   | Reported. Medium priority, but it touches the same files, so do it in the same pass. |
| 14   | [AP-04: Fix Lost Moves and Sync Conflicts](./APP_ISSUES/AP-04-sync-conflicts.md)                             | High     | Quick clicks lose moves today. The two "Now" fixes can ship alone.                   |
| 15   | [AP-05: Remove Absent Players and Fix Player IDs](./APP_ISSUES/AP-05-waiting-room-players.md)                | High     | One absent player stops a game from starting. The full fix uses AP-02's token.       |
| 16   | [AP-03: Fix Passwords That Lock Creators Out of Their Rooms](./APP_ISSUES/AP-03-room-password-encoding.md)   | High     | Skip if AP-02 has already removed the password encoding.                             |

## 3. Correct rules and a real ending

Games run, but the results are wrong or the pace suffers.

| Rank | Ticket                                                                                                    | Priority | Why here                                                  |
| ---- | --------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| 17   | [GP-08: Fix Biased Shuffles for Roles and Decks](./GAMEPLAY_ISSUES/GP-08-biased-shuffles.md)              | High     | Small fix. Two-player roles are fixed today.              |
| 18   | [GP-06: Make Felix Felicis Deal Damage](./GAMEPLAY_ISSUES/GP-06-felix-no-damage.md)                       | High     | Felix has no effect.                                      |
| 19   | [GP-07: Stop Harry Potter from Being Unkillable](./GAMEPLAY_ISSUES/GP-07-harry-immortal.md)               | High     | Harry cannot die, which also blocks GP-11.                |
| 20   | [GP-10: Stop Cards from Vanishing or Duplicating](./GAMEPLAY_ISSUES/GP-10-card-conservation.md)           | High     | Cards vanish or duplicate.                                |
| 21   | [GP-09: Prevent Freezes When a Card Has No Valid Target](./GAMEPLAY_ISSUES/GP-09-no-target-soft-locks.md) | High     | Rarer freezes than stage 1.                               |
| 22   | [GP-12: Stop Minor Messages from Blocking the Whole Table](./GAMEPLAY_ISSUES/GP-12-waiting-overlay.md)    | High     | Minor messages stall the table. Build on GP-01.           |
| 23   | [UI-06: Fix Squashed, Unclosable Board Notices](./UI_ISSUES/UI-06-board-notices.md)                       | High     | Small fix. Helpful before GP-12 moves messages to toasts. |
| 24   | [GP-11: Detect the End of the Game](./GAMEPLAY_ISSUES/GP-11-win-conditions.md)                            | High     | Do after GP-04, GP-05 and GP-07, so deaths are reliable.  |

## 4. Clarity and completeness

Worth doing once the core game is sound.

| Rank | Ticket                                                                                                 | Priority | Why here                                                |
| ---- | ------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------- |
| 25   | [GP-13: Enforce Player Count Limits](./GAMEPLAY_ISSUES/GP-13-player-count-limits.md)                   | Medium   | Small fix for games with too few or too many players.   |
| 26   | [UI-08: Show When Players Are Still Choosing Characters](./UI_ISSUES/UI-08-pending-character-state.md) | Medium   | Stops the board showing characters nobody chose.        |
| 27   | [UI-07: Replace Debug Text with Player-Facing Status](./UI_ISSUES/UI-07-debug-copy.md)                 | Medium   | Replaces debug text with useful status.                 |
| 28   | [UI-11: Make the Board Usable by Keyboard and Screen Reader](./UI_ISSUES/UI-11-board-accessibility.md) | Medium   | Card names for screen readers should ship with UI-03.   |
| 29   | [UI-09: Rework the Board Layout So Your Hand Stays in View](./UI_ISSUES/UI-09-board-layout.md)         | Medium   | Largest UI change. Do after UI-02, UI-03 and UI-07.     |
| 30   | [AP-07: Validate Input on Server Routes](./APP_ISSUES/AP-07-route-validation.md)                       | Medium   | Do with AP-02 if possible; both change the same routes. |
| 31   | [GP-15: Finish Missing Card and Character Powers](./GAMEPLAY_ISSUES/GP-15-missing-powers.md)           | Medium   | Can be split by power. Mad-Eye needs AP-01 first.       |

## 5. Tidy-up

No urgency.

| Rank | Ticket                                                                                                          | Priority | Why here                        |
| ---- | --------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------- |
| 32   | [GP-14: Clear Reaction State Between Attacks](./GAMEPLAY_ISSUES/GP-14-reaction-state-cleanup.md)                | Low      | Mostly cosmetic in normal play. |
| 33   | [UI-10: Fix Lobby Form Behaviour and Layout](./UI_ISSUES/UI-10-lobby-forms.md)                                  | Low      | Lobby form polish.              |
| 34   | [AP-08: Reuse the Database Connection and Store Rooms in One Collection](./APP_ISSUES/AP-08-database-access.md) | Low      | Measure against Atlas first.    |
| 35   | [AP-09: Remove Unused Code and Dependencies](./APP_ISSUES/AP-09-unused-code.md)                                 | Low      | Safe to do at any time.         |
