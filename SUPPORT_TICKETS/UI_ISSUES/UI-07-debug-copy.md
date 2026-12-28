# UI-07: Replace Debug Text with Player-Facing Status

**Priority:** Medium | **Source:** Audit, 2026-12-28

## Files affected

| File                                                            | Problem                                                                             |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `composables/gameplay/usePlayStatusItems.ts`                    | Shows `You: 60`, `Phase: unset`, `Targets: my-hand, my-tableau`                     |
| `components/gameplay/GameplaySidebar.vue`                       | `Next:` shows a numeric player ID; repeats phase and action (lines 32, 66-67)       |
| `composables/gameplay/board-controller/useBoardInteractions.ts` | Messages mention "legacy rule handlers" and "not fully ported yet" (lines 214, 270) |
| `utils/gameplay/rules/table-handler.ts`                         | "pending a later rule port" (line 196)                                              |
| `utils/gameplay/rules/shared.ts`                                | Misspells "Griffindor" and "Slytherine" (lines 271-274)                             |
| `utils/gameplay/events.ts`                                      | Wand and duplicate-card warning is missing punctuation (line 120)                   |

Remove internal IDs, phases and migration messages, and tell players what to do next.

---

## Current situation

- Players see IDs and phase names but no instruction such as "Draw 2 cards".
- Nothing shows how many draws or shots are left.
- The browser logs a hydration mismatch when `/play` loads. The likely cause is this status text differing between server and client; confirm before fixing.

## Proposed fix

- Replace the strip and the phase box with one status line derived from the board state, including draws and shots left.
- Show the next player's name.
- Rewrite fallback messages in plain language and log the technical detail to the console.
- Correct the spellings and punctuation.

---

## Acceptance criteria

- [x] No player ID, phase ID or target ID is visible.
- [x] On your turn, the UI states what you can do and how many draws remain.
- [x] No message mentions porting, legacy code or migration.
- [x] `/play` loads without a hydration warning.

## Issue Status

Closed
