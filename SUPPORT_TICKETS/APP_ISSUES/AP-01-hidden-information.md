# AP-01: Keep Hands and Roles Secret

**Priority:** Critical | **Source:** Audit, 2026-12-28

## Files affected

| File                                          | Problem                                                     |
| --------------------------------------------- | ----------------------------------------------------------- |
| `utils/gameplay/bootstrap.ts`                 | `showCards` defaults to `true` (line 139)                   |
| `components/gameplay/GameplayPlayer.vue`      | Shows every player's role (line 67)                         |
| `components/gameplay/GameplaySidebar.vue`     | Shows roles, and a button to reveal hands (lines 57, 80-87) |
| `server/routes/database/players/index.get.ts` | Returns the whole game to anyone who knows the room name    |

Every player can see all hands and roles, and the server sends the full deck order.

---

## Current situation

- A new game shows opponents' hands and secret roles straight away.
- Hiding them in the UI is not enough: the API response includes every hand, role and the next cards in the deck.

## Proposed fix

- Step 1, quick: default `showCards` to `false`, limit the reveal button to development, and show only your own role, the Minister's and dead players'.
- Step 2: filter the state per player on the server. This needs AP-02, and it stops clients from writing the whole state back, so plan it with AP-04.

---

## Acceptance criteria

- [x] By default, players see only their own hand and permitted roles.
- [x] Production has no reveal control.
- [x] The API never returns other players' hands, hidden roles or deck order.

## Issue Status

Closed
