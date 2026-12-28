# AP-11: Add Turso as a Database Option

**Priority:** Low | **Source:** Split from [AP-10](./AP-10-database-choice.md), 2026-12-28

Backlog. Not needed for now.

## Files affected

| File                            | Problem                                                   |
| ------------------------------- | --------------------------------------------------------- |
| `utils/storage/config.ts`       | `DATABASE_URL` does not accept `libsql://`                |
| `utils/storage/sql-database.ts` | Queries run through `Bun.SQL`, which has no Turso support |
| `.env.example`, `README.md`     | Turso is not listed                                       |

SQLite needs one server with a disk that survives restarts. Turso is hosted SQLite, so it would also suit hosts without a disk, or several servers.

---

## Proposed fix

- Accept `libsql://` in `DATABASE_URL`, with the token in its own setting so it stays out of the address.
- Connect through `@libsql/client`, loaded only when it is used.
- Reuse the SQLite tables and queries. They are written for `Bun.SQL`, so they need a small adapter or a second copy.
- Measure the delay. Every call crosses the network, and each open board checks for updates every 3 seconds.

Turso's concurrent-write feature is not needed.

---

## Acceptance criteria

- [ ] `utils/storage/contract.test.ts` passes against Turso or a local libSQL server, in CI too.
- [ ] A two-player game can be played from start to rematch.
- [ ] The token never appears in logs or errors.
- [ ] `.env.example` and the README cover the setup.

## Issue Status

Open
