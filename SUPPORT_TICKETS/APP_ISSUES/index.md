# App Issues

Security, syncing, the lobby backend, CI and maintenance.

Critical: breaks or exposes a game. High: wrong results or a poor core experience. Medium: worth doing soon. Low: tidy-up.

| Done | ID    | Priority | Writeup                                                              | Summary                                                                                 |
| ---- | ----- | -------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [x]  | AP-01 | Critical | [AP-01-hidden-information.md](./AP-01-hidden-information.md)         | Every player can see all hands and roles, and the server sends the full deck order.     |
| [x]  | AP-02 | Critical | [AP-02-missing-authorization.md](./AP-02-missing-authorization.md)   | Anyone with a room name can read its password or overwrite its game.                    |
| [x]  | AP-03 | High     | [AP-03-room-password-encoding.md](./AP-03-room-password-encoding.md) | Spaces, hyphens, accents, or a room name of three or more words break the password.     |
| [x]  | AP-04 | High     | [AP-04-sync-conflicts.md](./AP-04-sync-conflicts.md)                 | Quick clicks and simultaneous moves are lost, with a misleading error.                  |
| [x]  | AP-05 | High     | [AP-05-waiting-room-players.md](./AP-05-waiting-room-players.md)     | One person leaving or rejoining stops the game from ever starting.                      |
| [x]  | AP-06 | High     | [AP-06-ci-branch.md](./AP-06-ci-branch.md)                           | CI watches `main`, but the branch is `master`, so it has never run.                     |
| [x]  | AP-07 | Medium   | [AP-07-route-validation.md](./AP-07-route-validation.md)             | Bad input causes 500 errors, and some routes create rooms by accident.                  |
| [x]  | AP-08 | Medium   | [AP-08-database-access.md](./AP-08-database-access.md)               | Each request opens a new connection, and listing rooms scans every one ever made.       |
| [ ]  | AP-09 | Low      | [AP-09-unused-code.md](./AP-09-unused-code.md)                       | Old composables, packages and references remain from the migration.                     |
| [x]  | AP-10 | Medium   | [AP-10-database-choice.md](./AP-10-database-choice.md)               | The app only runs on MongoDB, so even a small self-hosted game needs a database server. |
| [ ]  | AP-11 | Low      | [AP-11-turso-support.md](./AP-11-turso-support.md)                   | Backlog: hosted SQLite for deployments without a disk, or with several servers.         |
