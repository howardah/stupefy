# AP-07: Validate Input on Server Routes

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                                                | Problem                                                       |
| --------------------------------------------------- | ------------------------------------------------------------- |
| `server/routes/database/wait/create.get.ts`         | No validation                                                 |
| `utils/room.ts`                                     | Names with only symbols become an empty key                   |
| `utils/waiting-room/commands.ts`                    | `updateActive` creates missing rooms (lines 61-79)            |
| `server/routes/database/players/create-room.get.ts` | Creates an empty game from a GET request, and nothing uses it |

Bad input causes 500 errors, and some routes create rooms by accident.

---

## Current situation

- A room called `!!!`, or missing parameters, returns a 500.
- `Room 1` and `room-1` share a key, so one blocks the other.
- Posting presence for an unknown room creates it with no players, and it then counts as existing.

## Proposed fix

- Validate names, lengths and types in each route and return 400 with a clear message.
- Return 404 for presence updates to unknown rooms.
- Delete `create-room.get.ts`.
- Limit chat message length and history.

---

## Acceptance criteria

- [x] Invalid input returns 400 with a message the form can show.
- [x] Presence updates never create a room.
- [x] Tests cover symbol-only and colliding names.

## Issue Status

Closed
