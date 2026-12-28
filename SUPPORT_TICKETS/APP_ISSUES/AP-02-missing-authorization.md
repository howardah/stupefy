# AP-02: Require Authorization and Stop Leaking Room Passwords

**Priority:** Critical | **Source:** Audit, 2026-12-28

## Files affected

| File                                            | Problem                                                                 |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| `server/routes/database/wait/active.post.ts`    | Returns the full room, including the plain password, without any check  |
| `server/routes/database/wait/ready.post.ts`     | Also returns the full room                                              |
| `server/routes/database/players/update.post.ts` | Accepts any state from any caller                                       |
| `server/routes/database/**`                     | All routes allow any origin; create and join send passwords in GET URLs |
| `utils/encrypt.ts`                              | Reversible letter shift, not encryption                                 |
| `pages/play.vue`                                | Identity is just the `id` in the URL                                    |

Anyone with a room name can read its password or overwrite its game.

---

## Current situation

- Tested on an isolated copy: an anonymous request to `wait/active` returned `"password": "hunter2"` for a locked room.
- An anonymous update with a made-up player ID changed the game's turn to 777.
- Changing `id` in the URL lets you play as someone else.
- Passwords are stored in plain text and can end up in server logs and browser history.

## Proposed fix

- Issue a random per-player session token on create and join, in an HTTP-only cookie, and check it on every room and game route.
- Hash passwords with `Bun.password`, compare on the server, and never return them.
- Change create and join to POST, and remove the wildcard origin header.
- Return a public room shape from every waiting-room route.

---

## Acceptance criteria

- [x] No response contains a password or an encoded version of one.
- [x] Requests without a valid token for that room are rejected.
- [x] A player cannot act as another by changing the URL.
- [x] No password appears in a URL.

## Issue Status

Closed
