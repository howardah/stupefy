# UI-02: Redesign Empty Card Slots

**Priority:** High | **Source:** Reported

## Files affected

| File                                     | Problem                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------- |
| `components/gameplay/GameplayCard.vue`   | Empty slots reuse the full card markup, including the black label fade (lines 28-29, 66-71) |
| `components/gameplay/GameplayTable.vue`  | Always renders two empty slots when the table is empty, one extra otherwise (lines 14-20)   |
| `components/gameplay/GameplayPlayer.vue` | Always appends one empty slot to every player's tableau (line 34)                           |

Replace the fake "Empty slot" cards with a quiet drop target that only stands out when usable.

---

## Current situation

- Empty slots are full-size dashed cards with a black gradient and "Empty slot" text.
- They are always shown, for every player, even when nothing can be placed there.
- They still matter: `my-tableau-empty`, `tableau-empty` and `table-empty` are click targets, so they cannot simply be removed.

## Proposed fix

- Extract a `GameplayCardSlot.vue` component with no gradient and no label fade.
- Idle: a faint outline, or hidden for opponents. Active target: highlighted, with a short verb such as "Play here".
- Show at most one slot on an empty table.

---

## Acceptance criteria

- [x] No empty slot uses the black fade or "Empty slot" text.
- [x] Slots stand out only when they are a valid target.
- [x] Playing to your tableau, an opponent's tableau and the table still works.

## Issue Status

Closed
