# AP-10: Let the Deployer Choose the Database

**Priority:** Medium | **Source:** Requested, 2026-12-28

Do [AP-08](./AP-08-database-access.md) first. It reduces the database code to one connection and one place per kind of room, which is most of the groundwork.

## Files affected

| File                                                                           | Problem                                                      |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `utils/stupefyDB.ts`, `utils/new-room.ts`                                      | Game rules and MongoDB calls are mixed in the same functions |
| `utils/waiting-room/repository.ts`, `queries.ts`, `commands.ts`                | A MongoDB client is passed through every function            |
| `utils/mongo-client.ts`                                                        | The only connection setting is for MongoDB                   |
| `fixtures/fake-mongo.ts`                                                       | Tests imitate MongoDB instead of a storage interface         |
| `docker-config.yaml`, `demo-app.yaml`, `README.md`, `.github/workflows/ci.yml` | Setup, docs and CI assume MongoDB                            |

The app only runs on MongoDB, so even a small self-hosted game needs a separate database server.

---

## Current situation

Each room is one document that is read and saved whole. There are no joins or reports, so any database that can do these few things will work:

- read a room
- create a room only if it does not exist
- save a room only if nobody else has saved since it was read
- record that a player checked in, without counting as a move
- list open rooms
- delete expired rooms

## Proposed fix

1. Define a small storage interface with those operations, and move the MongoDB code behind it with no change in behaviour.
2. Write one set of tests that every database must pass, and run it against MongoDB.
3. Add SQLite and PostgreSQL through `Bun.SQL`, which covers both. Use one table for games and one for waiting rooms: room key, version, status, update and expiry times, and the room as JSON. Keep check-ins in their own table, so they never touch the version.
4. Choose the database from `DATABASE_URL` (`mongodb://`, `postgres://` or `sqlite://`). Keep the existing `MONGO_*` settings working.
5. Turso moved to its own ticket, [AP-11](./AP-11-turso-support.md).

Existing rooms do not need moving between databases. They expire after a few days.

## Concurrency

SQLite allows one write at a time per database file, but each save here takes well under a millisecond. Measured on a development Mac with a full seven-player game (9.7 KB), write-ahead logging on and a 5 second busy timeout:

| Test                                  | Saves per second | Errors | Slowest save |
| ------------------------------------- | ---------------- | ------ | ------------ |
| 1 process, 200 rooms                  | about 6,000      | 0      | 33 ms        |
| 4 processes, 200 rooms                | about 6,000      | 0      | 232 ms       |
| 4 processes, all saving the same room | about 4,800      | 0      | 62 ms        |

No accepted save was lost. Stale saves were refused, and the app already retries those. For scale, 100 connected players cause about 10 check-in saves a second, plus their moves.

- **SQLite** suits one server with a persistent disk. It does not suit several servers, network drives, or hosts that wipe the disk on restart.
- **Turso** removes the single-server limit because the database is remote. Each call then crosses the network. Its concurrent-write feature was still a preview when checked, and this app does not need it.
- **PostgreSQL or MongoDB** suit several servers.

## Watch out for

- `Bun.SQL` needs the Bun runtime. The Docker image has it, but `demo-app.yaml` uses Node.js, and `nuxt dev` may also run on Node.js. Check both before building on it.
- Keep the version check inside the save statement itself. Reading first and then writing would bring back lost moves.
- SQLite in Docker needs a volume, or every game is lost on redeploy.

---

## Acceptance criteria

- [x] No file outside the storage folder imports a database driver.
- [x] The same storage tests pass on MongoDB, PostgreSQL and SQLite, and CI runs all three.
- [x] Those tests cover simultaneous saves, two players starting the same game, and saves from separate processes.
- [x] `DATABASE_URL` selects the database, and existing `MONGO_*` setups work unchanged.
- [x] A missing or unsupported setting stops startup with a clear message.
- [x] Tables are created automatically on first start.
- [x] SQLite games survive a container restart.
- [x] A two-player game can be played from start to rematch on each database.
- [x] The README explains which database suits which deployment.

## Result

The storage code is in `utils/storage/`. `Dockerfile.coolify` runs the app on Bun 1.5.0 with SQLite, and `.env.example` lists every setting. SQLite and PostgreSQL need the server to run on Bun, so the Node.js setup in `demo-app.yaml` still needs MongoDB.

## Issue Status

Closed
