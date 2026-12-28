# AP-08: Reuse the Database Connection and Store Rooms in One Collection

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                                                                          | Problem                                                               |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `utils/stupefyDB.ts`, `utils/new-room.ts`, `utils/waiting-room/repository.ts` | Three copies of `withClient`, each connecting and closing per request |
| `utils/waiting-room/queries.ts`                                               | Reads each room separately and writes during a GET (lines 67-100)     |

Each request opens a new connection, and listing rooms scans every one ever made.

---

## Current situation

- Each open board polls every 3 seconds and each waiting room every 4, with two requests, so connections add up.
- Each room is its own collection, so expired rooms are never removed.
- Local requests took about 9 ms. The cost against Atlas was not measured. Raised to Medium because [AP-10](./AP-10-database-choice.md) builds on this.

## Proposed fix

- Share one client per process.
- Move rooms into one collection each for waiting and game rooms, keyed by room.
- Add an expiry index so MongoDB removes old rooms.
- Plan a migration, or let existing rooms expire.

---

## Acceptance criteria

- [x] Requests reuse one connection pool.
- [x] The open-room list uses one query and does not write.
- [x] Expired rooms are deleted automatically.

## Result

Done together with [AP-10](./AP-10-database-choice.md). An hourly cleanup deletes expired rooms the same way on every database, instead of a MongoDB expiry index.

Rooms saved before this change are not carried over. Their old MongoDB collections, one per room, stay until someone deletes them.

## Issue Status

Closed
