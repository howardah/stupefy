# AP-05: Remove Absent Players and Fix Player IDs

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                                                           | Problem                                                                            |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `utils/waiting-room/commands.ts`                               | Rejoining adds a second player; there is no leave or remove (lines 19-58, 140-164) |
| `utils/db-tools.ts`                                            | Can generate ID 0 (lines 5-24)                                                     |
| `middleware/play-query.ts`, `middleware/waiting-room-query.ts` | Reject IDs of 0 or less                                                            |

One person leaving or rejoining stops the game from ever starting.

---

## Current situation

- Leaving removes the session but not the player, so "everyone ready" can never be true.
- Joining twice as Bob gave a room with Ann, Bob and Bob.
- About 1% of generated IDs are 0 (1,030 in 100,000), and those players are sent back to the lobby.
- IDs come from 0-99 only, so they are easy to guess.

## Proposed fix

- Let a returning player reclaim their inactive entry. Tie this to the AP-02 token, so a name alone is not enough.
- Add a Leave button, and let the host remove players marked Away.
- Start IDs at 1, and avoid 100, which chat uses for system messages.

---

## Acceptance criteria

- [x] Rejoining does not create a duplicate.
- [x] A room can start after an absent player is removed.
- [x] Generated IDs are never 0 or 100.
- [x] Tests cover ID generation and rejoining.

## Issue Status

Closed
