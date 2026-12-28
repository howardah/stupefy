# AP-03: Fix Passwords That Lock Creators Out of Their Rooms

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File               | Problem                                                   |
| ------------------ | --------------------------------------------------------- |
| `utils/encrypt.ts` | Characters outside its fixed list are encoded wrongly     |
| `utils/room.ts`    | `roomPasswordKey` replaces only the first space (line 12) |

Spaces, hyphens, accents, or a room name of three or more words break the password.

---

## Current situation

- Creating "Order of the Phoenix", the form's own example, with password `alohomora` returns "password incorrect" to its creator.
- The passwords `my pass`, `a-b#1` and `élan` also fail to decode.

## Proposed fix

- Prefer AP-02, which removes this encoding completely.
- If AP-02 has to wait, use `encodeURIComponent` or base64url for the URL value. It gives no secrecy, but neither does the current code.

---

## Acceptance criteria

- [x] Any non-empty password works with any valid room name.
- [x] Tests cover spaces, punctuation, accents, emoji and longer room names.

## Issue Status

Closed
