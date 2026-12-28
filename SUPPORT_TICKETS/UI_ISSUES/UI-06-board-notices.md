# UI-06: Fix Squashed, Unclosable Board Notices

**Priority:** High | **Source:** Audit, 2026-12-28

## Files affected

| File                                                      | Problem                                                                         |
| --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `components/gameplay/GameplayBoard.vue`                   | Alert wrapper has no width and sets `pointer-events-none` (line 71)             |
| `components/gameplay/GameplayAlert.vue`                   | `w-full` resolves against the zero-width wrapper; offset assumes 82px per alert |
| `composables/gameplay/board-controller/useBoardAlerts.ts` | `pushAlert` adds both an alert and a toast (lines 7-22)                         |

Board notices render as a 30px-wide strip, cannot be closed, and duplicate the toast.

---

## Current situation

- Notices appear as a narrow vertical strip at the right edge, one or two letters per line.
- The close button inherits `pointer-events: none`, so clicks pass through it.
- The same message also appears as a toast.

## Proposed fix

- Keep the toast and delete the board alert stack, including its state and props.

---

## Acceptance criteria

- [x] Each board message appears once.
- [x] Messages are readable and can be closed at desktop and phone widths.

## Issue Status

Closed
