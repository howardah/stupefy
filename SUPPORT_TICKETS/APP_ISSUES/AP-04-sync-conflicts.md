# AP-04: Fix Lost Moves and Sync Conflicts

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                                      | Problem                                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `composables/gameplay/usePlayRoomSync.ts` | Reads `data.room`, but the server sends `data.data.room` (lines 37-40); saves are not queued (lines 144-154) |
| `utils/stupefyDB.ts`                      | Compares versions, then replaces the document as a separate step (lines 45-96)                               |
| `utils/gameplay/sync.ts`                  | Card selection counts as a change, so each click saves the whole game                                        |

Quick clicks and simultaneous moves are lost, with a misleading error.

---

## Current situation

- Clicking the draw pile twice quickly gave one card and "Unable to sync game state".
- The friendlier "Room updated by another player" path never runs, because the conflict room is read from the wrong place.
- Two players choosing characters at the same time are likely to hit this, and one choice is lost.
- The version check and write are separate, so two requests can both pass the check.

## Proposed fix

- Now: read the nested conflict room, and queue saves so each uses the latest version.
- Now: put the expected `last_updated` in the write filter so check and write are one step.
- Next: keep card selection local until a move is made.
- Later: send small actions and apply rules on the server, as `ROADMAP.md` proposes. AP-01 needs this too.

---

## Acceptance criteria

- [x] Two quick draws give two cards.
- [x] Two players can choose characters at once without losing either choice.
- [x] A real conflict shows the correct message and the latest state.
- [x] A test covers two writers using the same version.

## Issue Status

Closed
