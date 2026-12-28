# GP-07: Stop Harry Potter from Being Unkillable

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                            | Problem                                                                  |
| ------------------------------- | ------------------------------------------------------------------------ |
| `utils/parsers.ts`              | `asPlayerCharacter` drops the `end` field (lines 146-154)                |
| `utils/gameplay/rules/death.ts` | Stores the marker in `character.end` through a type cast (lines 153-169) |
| `utils/types.ts`                | `CharacterCard` does not include the field                               |

Harry's "already saved" marker is lost on every save, so his power triggers forever.

---

## Current situation

- Every server update passes through the parser. In a test, Harry survived four lethal hits in a row; without the parser he died on the second.
- The documented rule is once per round, but nothing resets the marker, so a naive fix would make it once per game.

## Proposed fix

- Add a typed field for the marker and keep it in the parser.
- Reset it at the round boundary. Agree what a round means and record it in `docs/character-card-status.md`.

---

## Acceptance criteria

- [x] Harry survives the first lethal hit in a round and dies to the second, after a save and reload.
- [x] The power is available again next round.
- [x] Tests include a parser round trip.

## Result

The rules agreed for this ticket are in [`docs/game-rules.md`](../../docs/game-rules.md).

## Issue Status

Closed
